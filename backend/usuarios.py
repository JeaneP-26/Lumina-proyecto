import hashlib
import secrets
from datetime import datetime, timedelta

from fastapi import APIRouter, Header, HTTPException, Request, status
from sqlmodel import select

from actividad import guardar_actividad
from db import SessionDep
from models import (
    Sesiones,
    Usuarios,
    UsuariosClave,
    UsuariosCreate,
    UsuariosLogin,
    UsuariosPublico,
    UsuariosRol,
    UsuariosSesion,
)
from sesion import AdminDep, UsuarioDep, admin_actual, borrar_sesiones, leer_token, usuario_actual

router = APIRouter(prefix="/usuarios")

roles_validos = ["Administrador", "Editor", "Visualizador"]
mensaje_login = "No se pudo iniciar sesión. Revisa tus datos o inténtalo de nuevo en 15 minutos."


def hacer_hash(clave):
    return hashlib.sha256(clave.encode()).hexdigest()


def revisar_clave(clave):
    tiene_letra = False
    tiene_numero = False
    for letra in clave:
        if letra.isalpha():
            tiene_letra = True
        if letra.isdigit():
            tiene_numero = True

    if len(clave) < 8 or not tiene_letra or not tiene_numero:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña debe tener al menos 8 caracteres, con letras y números",
        )


def rechazar_login():
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=mensaje_login)


def buscar_usuario(usuario_id, session):
    usuario_db = session.get(Usuarios, usuario_id)
    if not usuario_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="El usuario no fue encontrado"
        )
    return usuario_db


@router.get("/", response_model=list[UsuariosPublico])
def get_usuarios(admin: AdminDep, session: SessionDep, rol: str = "", buscar: str = ""):
    usuarios = session.exec(select(Usuarios)).all()

    filtrados = []
    for usuario in usuarios:
        if rol != "" and usuario.rol != rol:
            continue
        texto = (usuario.nombre + " " + usuario.correo).lower()
        if buscar.lower() not in texto:
            continue
        filtrados.append(usuario)
    return filtrados


@router.post("/", response_model=UsuariosPublico)
def crear_usuario(
    usuario_data: UsuariosCreate,
    session: SessionDep,
    request: Request,
    authorization: str = Header(""),
):
    usuarios = session.exec(select(Usuarios)).all()

    if len(usuarios) == 0:
        rol = "Administrador"
        quien = usuario_data.nombre
    else:
        usuario = usuario_actual(session, request, authorization)
        admin = admin_actual(usuario, session, request)
        rol = usuario_data.rol
        quien = admin.nombre

    if rol not in roles_validos:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ese rol no existe")

    for usuario in usuarios:
        if usuario.correo == usuario_data.correo.lower():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Ese correo ya tiene una cuenta"
            )

    revisar_clave(usuario_data.clave)

    usuario = Usuarios(
        nombre=usuario_data.nombre,
        correo=usuario_data.correo.lower(),
        clave=hacer_hash(usuario_data.clave),
        rol=rol,
    )
    session.add(usuario)
    session.commit()
    session.refresh(usuario)
    guardar_actividad(session, quien, "Crear usuario", usuario.correo + " como " + rol)
    return usuario


@router.post("/login", response_model=UsuariosSesion)
def login(datos: UsuariosLogin, session: SessionDep):
    usuarios = session.exec(select(Usuarios)).all()

    usuario_db = None
    for usuario in usuarios:
        if usuario.correo == datos.correo.lower():
            usuario_db = usuario

    if usuario_db is None:
        guardar_actividad(session, "Desconocido", "Intento fallido de inicio de sesión", datos.correo.lower())
        rechazar_login()

    if usuario_db.bloqueado_hasta is not None and datetime.now() < usuario_db.bloqueado_hasta:
        guardar_actividad(
            session, usuario_db.nombre, "Intento fallido de inicio de sesión", usuario_db.correo + " (cuenta bloqueada)"
        )
        rechazar_login()

    if usuario_db.clave != hacer_hash(datos.clave):
        guardar_actividad(session, usuario_db.nombre, "Intento fallido de inicio de sesión", usuario_db.correo)
        usuario_db.intentos_fallidos = usuario_db.intentos_fallidos + 1
        if usuario_db.intentos_fallidos >= 5:
            usuario_db.bloqueado_hasta = datetime.now() + timedelta(minutes=15)
            usuario_db.intentos_fallidos = 0
            session.add(usuario_db)
            session.commit()
            guardar_actividad(
                session, usuario_db.nombre, "Cuenta bloqueada por intentos fallidos", usuario_db.correo
            )
        else:
            session.add(usuario_db)
            session.commit()
        rechazar_login()

    if not usuario_db.activo:
        guardar_actividad(
            session, usuario_db.nombre, "Intento fallido de inicio de sesión", usuario_db.correo + " (cuenta desactivada)"
        )
        rechazar_login()

    usuario_db.intentos_fallidos = 0
    usuario_db.bloqueado_hasta = None
    session.add(usuario_db)

    token = secrets.token_hex(32)
    sesion = Sesiones(
        token=token,
        usuario_id=usuario_db.id,
        expira=datetime.now() + timedelta(hours=8),
    )
    session.add(sesion)
    session.commit()
    session.refresh(usuario_db)

    return UsuariosSesion(
        id=usuario_db.id,
        nombre=usuario_db.nombre,
        correo=usuario_db.correo,
        rol=usuario_db.rol,
        activo=usuario_db.activo,
        token=token,
    )


@router.post("/logout")
def logout(usuario: UsuarioDep, session: SessionDep, authorization: str = Header("")):
    token = leer_token(authorization)
    sesion = session.exec(select(Sesiones).where(Sesiones.token == token)).first()
    if sesion is not None:
        session.delete(sesion)
        session.commit()
    return {"mensaje": "Sesión cerrada"}


@router.patch("/{usuario_id}/rol", response_model=UsuariosPublico)
def cambiar_rol(usuario_id: int, admin: AdminDep, datos: UsuariosRol, session: SessionDep):
    usuario_db = buscar_usuario(usuario_id, session)

    if datos.rol not in roles_validos:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ese rol no existe")

    usuario_db.rol = datos.rol
    session.add(usuario_db)
    session.commit()
    session.refresh(usuario_db)
    guardar_actividad(session, admin.nombre, "Cambiar rol", usuario_db.correo + " ahora es " + datos.rol)
    return usuario_db


@router.patch("/{usuario_id}/estado", response_model=UsuariosPublico)
def cambiar_estado(usuario_id: int, admin: AdminDep, session: SessionDep):
    usuario_db = buscar_usuario(usuario_id, session)

    if usuario_db.id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="No puedes desactivar tu propia cuenta"
        )

    usuario_db.activo = not usuario_db.activo
    session.add(usuario_db)
    session.commit()
    session.refresh(usuario_db)

    if not usuario_db.activo:
        borrar_sesiones(usuario_db.id, session)

    accion = "Desactivar usuario"
    if usuario_db.activo:
        accion = "Activar usuario"
    guardar_actividad(session, admin.nombre, accion, usuario_db.correo)
    return usuario_db


@router.patch("/{usuario_id}/clave", response_model=UsuariosPublico)
def restablecer_clave(usuario_id: int, admin: AdminDep, datos: UsuariosClave, session: SessionDep):
    usuario_db = buscar_usuario(usuario_id, session)
    revisar_clave(datos.clave)

    usuario_db.clave = hacer_hash(datos.clave)
    usuario_db.intentos_fallidos = 0
    usuario_db.bloqueado_hasta = None
    session.add(usuario_db)
    session.commit()
    session.refresh(usuario_db)
    borrar_sesiones(usuario_db.id, session)
    guardar_actividad(session, admin.nombre, "Restablecer contraseña", usuario_db.correo)
    return usuario_db


@router.delete("/{usuario_id}")
def eliminar_usuario(usuario_id: int, admin: AdminDep, session: SessionDep):
    usuario_db = buscar_usuario(usuario_id, session)

    if usuario_db.id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="No puedes eliminar tu propia cuenta"
        )

    if len(usuario_db.imagenes) > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este usuario tiene imágenes subidas. Mejor desactívalo.",
        )

    correo = usuario_db.correo
    borrar_sesiones(usuario_db.id, session)
    session.delete(usuario_db)
    session.commit()
    guardar_actividad(session, admin.nombre, "Eliminar usuario", correo)
    return {"mensaje": "Usuario eliminado"}
