import uuid
from datetime import date
from io import BytesIO

import boto3
from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status
from PIL import Image, ImageOps
from sqlmodel import select

from actividad import guardar_actividad
from db import SessionDep
from models import Carpetas, Imagenes, ImagenesEditar, ImagenesEstado
from sesion import AdminDep, UsuarioDep

BUCKET = "lumina-imagenes"
REGION = "us-east-2"

s3 = boto3.client("s3", region_name=REGION)

router = APIRouter(prefix="/imagenes")

categorias = ["Académico", "Eventos", "Proyectos", "Vinculación"]
carpetas_s3 = {
    "Académico": "academico",
    "Eventos": "eventos",
    "Proyectos": "proyectos",
    "Vinculación": "vinculacion",
}
estados_admin = ["publicada", "oculta", "papelera"]
tipos_autorizacion = ["application/pdf", "image/jpeg", "image/png"]
peso_maximo = 10 * 1024 * 1024


def buscar_imagen(imagen_id, session):
    imagen_db = session.get(Imagenes, imagen_id)
    if not imagen_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="La imagen no fue encontrada"
        )
    return imagen_db


def revisar_permiso(usuario, imagen, session):
    if usuario.rol == "Administrador":
        return
    if usuario.rol == "Editor" and imagen.usuario_id == usuario.id:
        return
    guardar_actividad(session, usuario.nombre, "Acceso rechazado por permisos", "Editar imagen: " + imagen.titulo)
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN, detail="No tienes permiso para hacer esto"
    )


def puede_ver(usuario, imagen):
    if usuario.rol == "Administrador":
        return True
    if imagen.estado == "publicada":
        return True
    if usuario.rol == "Editor" and imagen.estado == "pendiente" and imagen.usuario_id == usuario.id:
        return True
    return False


def revisar_datos(titulo, categoria, descripcion):
    if titulo.strip() == "" or len(titulo) > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El título es obligatorio y puede tener máximo 100 caracteres",
        )
    if categoria not in categorias:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Elige una categoría")
    if len(descripcion) < 10 or len(descripcion) > 500:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La descripción debe tener entre 10 y 500 caracteres",
        )


def revisar_carpeta(carpeta_id, session):
    if carpeta_id is None:
        return
    if not session.get(Carpetas, carpeta_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Esa carpeta no existe")


def revisar_autorizacion(autorizacion):
    tipo = ""
    if autorizacion.content_type == "application/pdf":
        if autorizacion.file.read(4) == b"%PDF":
            tipo = "application/pdf"
    else:
        try:
            documento = Image.open(autorizacion.file)
            documento.load()
            formato = documento.format
        except Exception:
            formato = ""
        if formato == "JPEG" or formato == "MPO":
            tipo = "image/jpeg"
        if formato == "PNG":
            tipo = "image/png"

    autorizacion.file.seek(0)

    if tipo == "":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El formulario de autorización no es un PDF o una imagen válida",
        )
    return tipo


def borrar_de_s3(imagen):
    s3.delete_object(Bucket=BUCKET, Key=imagen.clave_s3)
    if imagen.autorizacion_clave_s3 != "":
        s3.delete_object(Bucket=BUCKET, Key=imagen.autorizacion_clave_s3)


def limpiar_papelera(session):
    imagenes = session.exec(select(Imagenes)).all()
    for imagen in imagenes:
        if imagen.estado != "papelera" or imagen.fecha_papelera == "":
            continue
        dias = (date.today() - date.fromisoformat(imagen.fecha_papelera)).days
        if dias >= 30:
            titulo = imagen.titulo
            borrar_de_s3(imagen)
            session.delete(imagen)
            session.commit()
            guardar_actividad(session, "Sistema", "Borrada automáticamente de la papelera", titulo)


def armar_imagen(imagen):
    carpeta = ""
    if imagen.carpeta:
        carpeta = imagen.carpeta.nombre

    return {
        "id": imagen.id,
        "titulo": imagen.titulo,
        "descripcion": imagen.descripcion,
        "categoria": imagen.categoria,
        "url": s3.generate_presigned_url(
            "get_object", Params={"Bucket": BUCKET, "Key": imagen.clave_s3}, ExpiresIn=3600
        ),
        "fecha": imagen.fecha,
        "usuario_id": imagen.usuario_id,
        "autor": imagen.usuario.nombre,
        "rol_autor": imagen.usuario.rol,
        "estado": imagen.estado,
        "tiene_personas": imagen.tiene_personas,
        "aprobado_por": imagen.aprobado_por,
        "fecha_aprobacion": imagen.fecha_aprobacion,
        "carpeta_id": imagen.carpeta_id,
        "carpeta": carpeta,
    }


@router.get("/")
def get_imagenes(
    usuario: UsuarioDep,
    session: SessionDep,
    categoria: str = "",
    buscar: str = "",
    estado: str = "publicada",
    carpeta_id: int = 0,
):
    limpiar_papelera(session)
    imagenes = session.exec(select(Imagenes)).all()

    resultado = []
    for imagen in imagenes:
        if usuario.rol == "Administrador":
            if imagen.estado != estado:
                continue
        elif not puede_ver(usuario, imagen):
            continue
        if categoria != "" and imagen.categoria != categoria:
            continue
        if carpeta_id != 0 and imagen.carpeta_id != carpeta_id:
            continue
        texto = (imagen.titulo + " " + imagen.descripcion).lower()
        if buscar.lower() not in texto:
            continue
        resultado.append(armar_imagen(imagen))

    resultado.reverse()
    return resultado


@router.get("/{imagen_id}")
def get_imagen_by_id(imagen_id: int, usuario: UsuarioDep, session: SessionDep):
    imagen_db = buscar_imagen(imagen_id, session)
    if not puede_ver(usuario, imagen_db):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="La imagen no fue encontrada"
        )
    return armar_imagen(imagen_db)


@router.post("/")
def create_imagen(
    usuario: UsuarioDep,
    session: SessionDep,
    titulo: str = Form(),
    categoria: str = Form(),
    descripcion: str = Form(),
    archivo: UploadFile = File(),
    tiene_personas: bool = Form(False),
    carpeta_id: int | None = Form(None),
    autorizacion: UploadFile | None = File(None),
):
    if usuario.rol == "Visualizador":
        guardar_actividad(session, usuario.nombre, "Acceso rechazado por permisos", "Subir imagen")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Los visualizadores no pueden subir imágenes"
        )
    revisar_datos(titulo, categoria, descripcion)
    revisar_carpeta(carpeta_id, session)

    if archivo.size > peso_maximo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="La imagen pesa más de 10 MB"
        )

    try:
        foto = Image.open(archivo.file)
        foto.load()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="El archivo no es una imagen de verdad"
        )

    formato = foto.format
    if formato == "MPO":
        formato = "JPEG"

    if formato != "JPEG" and formato != "PNG":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Solo se permiten imágenes JPG o PNG"
        )

    tipo_autorizacion = ""
    if tiene_personas:
        if autorizacion is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Adjunta el formulario de autorización firmado",
            )
        if autorizacion.content_type not in tipos_autorizacion:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La autorización debe ser PDF, JPG o PNG",
            )
        if autorizacion.size > peso_maximo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="La autorización pesa más de 10 MB"
            )
        tipo_autorizacion = revisar_autorizacion(autorizacion)

    extension = ".jpg"
    tipo = "image/jpeg"
    if formato == "PNG":
        extension = ".png"
        tipo = "image/png"

    foto = ImageOps.exif_transpose(foto)
    limpia = BytesIO()
    foto.save(limpia, format=formato)
    limpia.seek(0)

    carpeta = carpetas_s3[categoria]
    clave = "imagenes/" + carpeta + "/" + str(uuid.uuid4()) + extension
    s3.upload_fileobj(limpia, BUCKET, clave, ExtraArgs={"ContentType": tipo})

    clave_autorizacion = ""
    if tiene_personas:
        extension_autorizacion = ".pdf"
        if tipo_autorizacion == "image/jpeg":
            extension_autorizacion = ".jpg"
        if tipo_autorizacion == "image/png":
            extension_autorizacion = ".png"
        clave_autorizacion = "autorizaciones/" + str(uuid.uuid4()) + extension_autorizacion
        s3.upload_fileobj(
            autorizacion.file,
            BUCKET,
            clave_autorizacion,
            ExtraArgs={"ContentType": tipo_autorizacion},
        )

    imagen = Imagenes(
        titulo=titulo,
        descripcion=descripcion,
        categoria=categoria,
        clave_s3=clave,
        fecha=str(date.today()),
        tiene_personas=tiene_personas,
        autorizacion_clave_s3=clave_autorizacion,
        usuario_id=usuario.id,
        carpeta_id=carpeta_id,
    )

    if usuario.rol == "Administrador":
        imagen.estado = "publicada"
        imagen.aprobado_por = usuario.nombre
        imagen.fecha_aprobacion = str(date.today())
    else:
        imagen.estado = "pendiente"

    session.add(imagen)
    session.commit()
    session.refresh(imagen)
    guardar_actividad(session, usuario.nombre, "Subir imagen", imagen.titulo + " (" + imagen.estado + ")")
    return armar_imagen(imagen)


@router.put("/{imagen_id}")
def editar_imagen(imagen_id: int, usuario: UsuarioDep, datos: ImagenesEditar, session: SessionDep):
    imagen_db = buscar_imagen(imagen_id, session)
    revisar_permiso(usuario, imagen_db, session)
    revisar_datos(datos.titulo, datos.categoria, datos.descripcion)
    revisar_carpeta(datos.carpeta_id, session)

    imagen_db.titulo = datos.titulo
    imagen_db.descripcion = datos.descripcion
    imagen_db.categoria = datos.categoria
    imagen_db.carpeta_id = datos.carpeta_id
    session.add(imagen_db)
    session.commit()
    session.refresh(imagen_db)
    guardar_actividad(session, usuario.nombre, "Editar imagen", imagen_db.titulo)
    return armar_imagen(imagen_db)


@router.patch("/{imagen_id}/estado")
def cambiar_estado(imagen_id: int, admin: AdminDep, datos: ImagenesEstado, session: SessionDep):
    imagen_db = buscar_imagen(imagen_id, session)

    if datos.estado not in estados_admin:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ese estado no existe")

    if datos.estado == "publicada" and imagen_db.aprobado_por == "":
        imagen_db.aprobado_por = admin.nombre
        imagen_db.fecha_aprobacion = str(date.today())

    if datos.estado == "papelera":
        imagen_db.fecha_papelera = str(date.today())
    else:
        imagen_db.fecha_papelera = ""

    anterior = imagen_db.estado
    imagen_db.estado = datos.estado
    session.add(imagen_db)
    session.commit()
    session.refresh(imagen_db)

    detalle = imagen_db.titulo + ": de " + anterior + " a " + datos.estado
    if datos.motivo != "":
        detalle = detalle + ". Motivo: " + datos.motivo
    guardar_actividad(session, admin.nombre, "Cambiar estado de imagen", detalle)
    return armar_imagen(imagen_db)


@router.delete("/{imagen_id}")
def eliminar_imagen(imagen_id: int, admin: AdminDep, session: SessionDep):
    imagen_db = buscar_imagen(imagen_id, session)

    if imagen_db.estado != "papelera":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Primero envía la imagen a la papelera"
        )

    titulo = imagen_db.titulo
    borrar_de_s3(imagen_db)
    session.delete(imagen_db)
    session.commit()
    guardar_actividad(session, admin.nombre, "Borrar imagen definitivamente", titulo)
    return {"mensaje": "Imagen eliminada"}


@router.get("/{imagen_id}/descargar")
def descargar_imagen(imagen_id: int, usuario: UsuarioDep, session: SessionDep):
    imagen_db = buscar_imagen(imagen_id, session)
    if not puede_ver(usuario, imagen_db):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="La imagen no fue encontrada"
        )

    extension = imagen_db.clave_s3[-4:]
    url = s3.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": BUCKET,
            "Key": imagen_db.clave_s3,
            "ResponseContentDisposition": 'attachment; filename="lumina' + extension + '"',
        },
        ExpiresIn=300,
    )
    return {"url": url}


@router.get("/{imagen_id}/autorizacion")
def ver_autorizacion(imagen_id: int, admin: AdminDep, session: SessionDep):
    imagen_db = buscar_imagen(imagen_id, session)

    if imagen_db.autorizacion_clave_s3 == "":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Esta imagen no tiene autorización"
        )

    url = s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": BUCKET, "Key": imagen_db.autorizacion_clave_s3},
        ExpiresIn=300,
    )
    return {"url": url}
