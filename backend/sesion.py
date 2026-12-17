from datetime import datetime
from typing import Annotated

from fastapi import Depends, Header, HTTPException, Request, status
from sqlmodel import select

from db import SessionDep
from models import Sesiones, Usuarios


def leer_token(authorization):
    partes = authorization.split(" ")
    if len(partes) != 2 or partes[0] != "Bearer":
        return ""
    return partes[1]


def sesion_no_valida(session, request):
    from actividad import guardar_actividad

    guardar_actividad(session, "Desconocido", "Acceso rechazado sin sesión", request.url.path)
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Tu sesión no es válida. Vuelve a iniciar sesión",
    )


def usuario_actual(session: SessionDep, request: Request, authorization: str = Header("")):
    token = leer_token(authorization)
    if token == "":
        sesion_no_valida(session, request)

    sesion = session.exec(select(Sesiones).where(Sesiones.token == token)).first()
    if sesion is None:
        sesion_no_valida(session, request)

    if sesion.expira < datetime.now():
        session.delete(sesion)
        session.commit()
        sesion_no_valida(session, request)

    usuario = session.get(Usuarios, sesion.usuario_id)
    if not usuario or not usuario.activo:
        sesion_no_valida(session, request)
    return usuario


UsuarioDep = Annotated[Usuarios, Depends(usuario_actual)]


def admin_actual(usuario: UsuarioDep, session: SessionDep, request: Request):
    from actividad import guardar_actividad

    if usuario.rol != "Administrador":
        guardar_actividad(session, usuario.nombre, "Acceso rechazado por permisos", request.url.path)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="No tienes permiso para hacer esto"
        )
    return usuario


AdminDep = Annotated[Usuarios, Depends(admin_actual)]


def borrar_sesiones(usuario_id, session):
    sesiones = session.exec(select(Sesiones).where(Sesiones.usuario_id == usuario_id)).all()
    for sesion in sesiones:
        session.delete(sesion)
    session.commit()
