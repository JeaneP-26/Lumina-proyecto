from datetime import datetime

from fastapi import APIRouter
from sqlmodel import select

from db import SessionDep
from models import Actividad
from sesion import AdminDep

router = APIRouter(prefix="/actividad")


def guardar_actividad(session, usuario, accion, detalle):
    fila = Actividad(
        usuario=usuario,
        accion=accion,
        detalle=detalle,
        fecha=datetime.now().strftime("%Y-%m-%d %H:%M"),
    )
    session.add(fila)
    session.commit()


@router.get("/")
def get_actividad(admin: AdminDep, session: SessionDep):
    filas = session.exec(select(Actividad)).all()

    resultado = []
    for fila in filas:
        resultado.append(fila)
    resultado.reverse()
    return resultado


@router.post("/respaldo")
def hacer_respaldo(admin: AdminDep, session: SessionDep):
    from imagenes import BUCKET, s3

    nombre = "respaldos/db-" + datetime.now().strftime("%Y-%m-%d-%H-%M") + ".sqlite3"
    s3.upload_file("db.sqlite3", BUCKET, nombre)
    guardar_actividad(session, admin.nombre, "Respaldo de base de datos", nombre)
    return {"mensaje": "Respaldo guardado", "nombre": nombre}


@router.get("/respaldos")
def get_respaldos(admin: AdminDep, session: SessionDep):
    from imagenes import BUCKET, s3

    respuesta = s3.list_objects_v2(Bucket=BUCKET, Prefix="respaldos/")

    respaldos = []
    if "Contents" in respuesta:
        for objeto in respuesta["Contents"]:
            respaldos.append(
                {
                    "nombre": objeto["Key"],
                    "fecha": objeto["LastModified"].astimezone().strftime("%Y-%m-%d %H:%M"),
                }
            )
    respaldos.reverse()
    return respaldos
