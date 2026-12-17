import { useState, useEffect } from "react";
import API from "../api";
import formatoFecha from "../fecha";
import Etiqueta from "../atoms/Etiqueta";
import Avatar from "../atoms/Avatar";
import Mensaje from "../atoms/Mensaje";

function DetalleImagen({ usuario, imagenId, setPantalla, editarImagen, cerrarSesion }) {
  const [imagen, setImagen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [recargar, setRecargar] = useState(0);

  useEffect(() => {
    fetch(API + "/imagenes/" + imagenId, {
      headers: { Authorization: "Bearer " + usuario.token },
    })
      .then((response) => {
        if (response.status === 401) {
          cerrarSesion();
        }
        return response.json();
      })
      .then((data) => {
        if (data.detail) {
          setError(data.detail);
        } else {
          setImagen(data);
        }
        setCargando(false);
      })
      .catch((error) => {
        console.error("Error:", error);
        setError("No se pudo conectar con la API. ¿Está prendida?");
        setCargando(false);
      });
  }, [recargar]);

  const abrirLink = (direccion, pestanaNueva) => {
    fetch(API + direccion, {
      headers: { Authorization: "Bearer " + usuario.token },
    })
      .then((response) => {
        if (response.status === 401) {
          cerrarSesion();
        }
        return response.json();
      })
      .then((data) => {
        if (data.detail) {
          alert(data.detail);
          return;
        }
        if (pestanaNueva) {
          window.open(data.url);
        } else {
          window.location.href = data.url;
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  const cambiarEstado = (estado, motivo) => {
    const datos = {
      estado: estado,
      motivo: motivo,
    };

    fetch(API + "/imagenes/" + imagenId + "/estado", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + usuario.token },
      body: JSON.stringify(datos),
    })
      .then((response) => {
        if (response.status === 401) {
          cerrarSesion();
        }
        return response.json();
      })
      .then((data) => {
        if (data.detail) {
          alert(data.detail);
          return;
        }
        setCargando(true);
        setRecargar(recargar + 1);
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  const ocultar = () => {
    const motivo = prompt("¿Por qué se oculta? Por ejemplo, quién pidió el retiro");
    if (motivo === null || motivo === "") {
      return;
    }
    cambiarEstado("oculta", motivo);
  };

  const enviarPapelera = () => {
    if (confirm("¿Enviar esta imagen a la papelera? Si nadie la restaura, se borra sola a los 30 días.")) {
      cambiarEstado("papelera", "");
    }
  };

  const borrarDefinitivamente = () => {
    if (!confirm("¿Borrar esta imagen para siempre? Se borra también de S3 y no se puede deshacer.")) {
      return;
    }

    fetch(API + "/imagenes/" + imagenId, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + usuario.token },
    })
      .then((response) => {
        if (response.status === 401) {
          cerrarSesion();
        }
        return response.json();
      })
      .then((data) => {
        if (data.detail) {
          alert(data.detail);
          return;
        }
        setPantalla("galeria");
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  if (imagen === null || error !== "") {
    return (
      <main className="contenido">
        {cargando ? <Mensaje texto="Cargando imagen..." clase="vacio" /> : <Mensaje texto={error} clase="vacio" />}
      </main>
    );
  }

  const esAdmin = usuario.rol === "Administrador";
  const esSuya = usuario.rol === "Editor" && imagen.usuario_id === usuario.id;

  let carpeta = "Sin carpeta";
  if (imagen.carpeta !== "") {
    carpeta = imagen.carpeta;
  }

  let aprobadoPor = "Todavía no se aprueba";
  let fechaAprobacion = "-";
  if (imagen.aprobado_por !== "") {
    aprobadoPor = imagen.aprobado_por;
    fechaAprobacion = formatoFecha(imagen.fecha_aprobacion);
  }

  return (
    <main className="contenido">
      <nav className="migas" aria-label="Ruta">
        <a href="#" className="migas__volver" onClick={() => setPantalla("galeria")}>
          <img src="/assets/iconos/volver-oscuro.svg" alt="" width="16" height="16" /> Volver a la galería
        </a>
        <span className="migas__actual">
          <a href="#" className="migas__enlace" onClick={() => setPantalla("galeria")}>Galería</a> › <span className="migas__actual">{imagen.categoria + " › " + imagen.titulo}</span>
        </span>
      </nav>

      <section className="detalle">
        <figure>
          <img className="detalle__foto" src={imagen.url} alt={imagen.titulo} />
        </figure>

        <article className="panel detalle__panel">
          <p>
            <Etiqueta texto={imagen.categoria} clase="" /> <Etiqueta texto={imagen.estado} clase={"etiqueta--" + imagen.estado} />
          </p>
          <h1 className="detalle__titulo">{imagen.titulo}</h1>
          <p className="detalle__descripcion">{imagen.descripcion}</p>

          <hr className="detalle__linea" />

          <dl className="datos">
            <dt className="datos__nombre">Fecha</dt>
            <dd className="datos__valor">{formatoFecha(imagen.fecha)}</dd>
            <dt className="datos__nombre">Carpeta</dt>
            <dd className="datos__valor">{carpeta}</dd>
            <dt className="datos__nombre">Subida por</dt>
            <dd className="datos__valor">{imagen.autor}</dd>
            <dt className="datos__nombre">Aprobada por</dt>
            <dd className="datos__valor">{aprobadoPor}</dd>
            <dt className="datos__nombre">Fecha de aprobación</dt>
            <dd className="datos__valor">{fechaAprobacion}</dd>
            <dt className="datos__nombre">Visibilidad</dt>
            <dd className="datos__valor">Solo usuarios de la UIDE</dd>
          </dl>

          <hr className="detalle__linea" />

          <p className="responsable">
            <Avatar nombre={imagen.autor} rol={imagen.rol_autor} clase="responsable__avatar" />
            <strong className="responsable__nombre">{imagen.autor}</strong>
            <small className="responsable__rol">{imagen.rol_autor + " · subió la imagen"}</small>
          </p>

          <h2 className="detalle__subtitulo">
            Acciones{" "}
            <span className="etiqueta etiqueta--fucsia detalle__vista">
              <img src="/assets/iconos/escudo-blanco.svg" alt="" width="12" height="12" /> <span>{"Vista: " + usuario.rol}</span>
            </span>
          </h2>

          <p className="acciones">
            <button type="button" className="boton boton--borde acciones__boton" onClick={() => abrirLink("/imagenes/" + imagenId + "/descargar", false)}>
              <img src="/assets/iconos/descargar-fucsia.svg" alt="" width="16" height="16" />
              <span>Descargar</span>
            </button>

            {(esAdmin || esSuya) && (
              <a href="#" className="boton acciones__boton" onClick={() => editarImagen(imagen.id)}>
                <img src="/assets/iconos/lapiz-blanco.svg" alt="" width="16" height="16" />
                <span>Editar</span>
              </a>
            )}

            {esAdmin && imagen.tiene_personas && (
              <button type="button" className="boton boton--gris acciones__boton" onClick={() => abrirLink("/imagenes/" + imagenId + "/autorizacion", true)}>
                <img src="/assets/iconos/candado-gris.svg" alt="" width="16" height="16" />
                <span>Ver autorización</span>
              </button>
            )}

            {esAdmin && imagen.estado === "pendiente" && (
              <button type="button" className="boton acciones__boton" onClick={() => cambiarEstado("publicada", "Aprobada")}>
                <img src="/assets/iconos/escudo-blanco.svg" alt="" width="16" height="16" />
                <span>Aprobar</span>
              </button>
            )}

            {esAdmin && imagen.estado === "publicada" && (
              <button type="button" className="boton boton--peligro acciones__boton" onClick={() => ocultar()}>
                <img src="/assets/iconos/alerta-rojo.svg" alt="" width="16" height="16" />
                <span>Ocultar</span>
              </button>
            )}

            {esAdmin && (imagen.estado === "oculta" || imagen.estado === "papelera") && (
              <button type="button" className="boton boton--gris acciones__boton" onClick={() => cambiarEstado("publicada", "Restaurada")}>
                <img src="/assets/iconos/volver-oscuro.svg" alt="" width="16" height="16" />
                <span>Restaurar</span>
              </button>
            )}

            {esAdmin && imagen.estado !== "papelera" && (
              <button type="button" className="boton boton--peligro acciones__boton" onClick={() => enviarPapelera()}>
                <img src="/assets/iconos/basura-rojo.svg" alt="" width="16" height="16" />
                <span>Enviar a la papelera</span>
              </button>
            )}

            {esAdmin && imagen.estado === "papelera" && (
              <button type="button" className="boton boton--peligro acciones__boton" onClick={() => borrarDefinitivamente()}>
                <img src="/assets/iconos/basura-rojo.svg" alt="" width="16" height="16" />
                <span>Borrar definitivamente</span>
              </button>
            )}
          </p>

          <aside className="permisos">
            <h3 className="permisos__titulo">Qué puede hacer cada rol con esta imagen</h3>
            <ul>
              <li><b className="permisos__rol">Administrador:</b> Puede hacer todo: editar, descargar, ver la autorización, aprobar, ocultar, restaurar y borrar</li>
              <li><b className="permisos__rol">Editor:</b> Sube imágenes, edita solo las suyas y descarga</li>
              <li><b className="permisos__rol">Visualizador:</b> Ve y descarga</li>
            </ul>
          </aside>
        </article>
      </section>
    </main>
  );
}

export default DetalleImagen;
