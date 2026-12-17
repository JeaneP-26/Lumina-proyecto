from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import actividad
import carpetas
import imagenes
import usuarios
from db import create_all_table

app = FastAPI(lifespan=create_all_table)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://lumina-proyecto.s3-website.us-east-2.amazonaws.com"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(usuarios.router)
app.include_router(imagenes.router)
app.include_router(carpetas.router)
app.include_router(actividad.router)


@app.get("/")
def root():
    return {"hello": "world"}
