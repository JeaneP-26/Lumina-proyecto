from pydantic import NaiveDatetime
from sqlmodel import Field, Relationship, SQLModel


class Usuarios(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str
    correo: str
    clave: str
    rol: str = "Visualizador"
    activo: bool = True
    intentos_fallidos: int = 0
    bloqueado_hasta: NaiveDatetime | None = None

    imagenes: list["Imagenes"] = Relationship(back_populates="usuario")


class UsuariosCreate(SQLModel):
    nombre: str
    correo: str
    clave: str
    rol: str = "Visualizador"


class UsuariosLogin(SQLModel):
    correo: str
    clave: str


class UsuariosRol(SQLModel):
    rol: str


class UsuariosClave(SQLModel):
    clave: str


class UsuariosPublico(SQLModel):
    id: int
    nombre: str
    correo: str
    rol: str
    activo: bool


class UsuariosSesion(UsuariosPublico):
    token: str


class Sesiones(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    token: str = Field(unique=True)
    usuario_id: int = Field(foreign_key="usuarios.id")
    expira: NaiveDatetime


class Carpetas(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nombre: str

    imagenes: list["Imagenes"] = Relationship(back_populates="carpeta")


class CarpetasCreate(SQLModel):
    nombre: str


class Imagenes(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    titulo: str
    descripcion: str
    categoria: str
    clave_s3: str
    fecha: str
    estado: str = "pendiente"
    tiene_personas: bool = False
    autorizacion_clave_s3: str = ""
    aprobado_por: str = ""
    fecha_aprobacion: str = ""
    fecha_papelera: str = ""

    usuario_id: int = Field(foreign_key="usuarios.id")
    carpeta_id: int | None = Field(default=None, foreign_key="carpetas.id")

    usuario: Usuarios | None = Relationship(back_populates="imagenes")
    carpeta: Carpetas | None = Relationship(back_populates="imagenes")


class ImagenesEditar(SQLModel):
    titulo: str
    descripcion: str
    categoria: str
    carpeta_id: int | None = None


class ImagenesEstado(SQLModel):
    estado: str
    motivo: str = ""


class Actividad(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    usuario: str
    accion: str
    detalle: str
    fecha: str
