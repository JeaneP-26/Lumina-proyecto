from fastapi import APIRouter, HTTPException, status
from sqlmodel import select

from actividad import guardar_actividad
from db import SessionDep
from models import Carpetas, CarpetasCreate
from sesion import AdminDep, UsuarioDep

router = APIRouter(prefix="/carpetas")


@router.get("/")
def get_carpetas(usuario: UsuarioDep, session: SessionDep):
    return session.exec(select(Carpetas)).all()


@router.post("/")
def crear_carpeta(admin: AdminDep, datos: CarpetasCreate, session: SessionDep):
    nombre = datos.nombre.strip()

    if nombre == "":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Escribe el nombre de la carpeta"
        )

    carpetas = session.exec(select(Carpetas)).all()
    for carpeta in carpetas:
        if carpeta.nombre.lower() == nombre.lower():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Ya existe una carpeta con ese nombre"
            )

    carpeta = Carpetas(nombre=nombre)
    session.add(carpeta)
    session.commit()
    guardar_actividad(session, admin.nombre, "Crear carpeta", nombre)
    session.refresh(carpeta)
    return carpeta
