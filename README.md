# Lumina – Galería Cloud Segura

Lumina es la galería de imágenes institucionales que armamos para la UIDE. Sirve para subir, ordenar, aprobar y descargar fotos, y cada persona puede hacer más o menos cosas según su rol. Las fotos se guardan en un bucket privado de Amazon S3, así que nadie las ve sin iniciar sesión.

## Tecnologías

- Frontend: React + Vite
- Backend: FastAPI + SQLModel + SQLite
- Almacenamiento: boto3 y Amazon S3

## Estructura de carpetas

```
lumina/
  backend/                  API con FastAPI y base de datos SQLite
  frontend-react/           aplicación web en React
    public/                 íconos, logo y página de error
    src/
      atoms/                piezas pequeñas: avatar, logo, etiqueta, buscador
      molecules/            tarjetas, filtros y filas
      organism/             secciones completas: galería, formulario, menú
      pages/                página principal que une todo
  frontend-html-avance2/    versión anterior, hecha en HTML
```

## Cómo ejecutarlo en WSL

Hacen falta dos terminales: una para la API y otra para el frontend.

### API

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
fastapi dev main.py
```

La API corre en http://localhost:8000 y su documentación está en http://localhost:8000/docs.

Para conectarse a S3, la API usa credenciales de AWS con acceso a los buckets. Las lee del archivo `~/.aws/credentials`, que se crea con `aws configure`. Las claves nunca van en el código ni en el repositorio.

### Frontend

```bash
cd frontend-react
npm install
export CHOKIDAR_USEPOLLING=true
npm run dev
```

La aplicación abre en http://localhost:5173. El `export CHOKIDAR_USEPOLLING=true` hace que, trabajando desde WSL, los cambios se vean solos sin reiniciar `npm run dev`.

### Primer usuario

La base de datos se crea sola la primera vez que se prende la API. El primer usuario que se registre queda como Administrador, y se puede crear desde http://localhost:8000/docs con `POST /usuarios/`. A partir de ahí, solo un Administrador puede crear más cuentas.

## Aplicación desplegada

http://lumina-proyecto.s3-website.us-east-2.amazonaws.com

Hay que abrirla con `http`, no con `https`. La página se conecta a la API en `http://localhost:8000`, así que la API tiene que estar prendida en la misma computadora.

## Buckets de Amazon S3

| Bucket | Acceso | Qué guarda |
|---|---|---|
| `lumina-proyecto` | Público | El sitio web estático |
| `lumina-imagenes` | Privado | Las fotos separadas por categoría, las autorizaciones firmadas y los respaldos de la base de datos |

## Roles

| Rol | Qué puede hacer |
|---|---|
| Administrador | Ve, sube, edita y descarga todas las imágenes. Aprueba, oculta, restaura y borra. Revisa las autorizaciones, crea carpetas, administra usuarios, mira la actividad y hace respaldos |
| Editor | Ve y descarga las imágenes publicadas. Puede subir fotos, que quedan pendientes hasta que un Administrador las apruebe, y solo edita las suyas |
| Visualizador | Ve y descarga las imágenes publicadas |

## Seguridad

Cada sesión usa un token que vence a las 8 horas, y la API revisa el rol antes de cada acción. Si alguien falla la contraseña 5 veces, la cuenta se bloquea 15 minutos. Las fotos se muestran con enlaces temporales, y los intentos fallidos y los accesos rechazados quedan registrados en la actividad.

## Integrantes

- Jeanella Paredes
- Briana Amores
- Matheus Solano
