import { useState, useEffect } from "react";
import API from "../api";
import Mensaje from "../atoms/Mensaje";

const categorias = ["Académico", "Eventos", "Proyectos", "Vinculación"];

function FormularioImagen({ usuario, imagenId, setPantalla, cerrarSesion }) {
  const [archivo, setArchivo] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState("");
  const [nombreArchivo, setNombreArchivo] = useState("JPG o PNG, máximo 10 MB");
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [carpeta, setCarpeta] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tienePersonas, setTienePersonas] = useState(false);
  const [autorizacion, setAutorizacion] = useState(null);
  const [carpetas, setCarpetas] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [claseMensaje, setClaseMensaje] = useState("mensaje");

  const editando = imagenId !== null;

  let textoTitulo = "Registrar imagen";
  let textoSubtitulo = "Sube una imagen y completa sus datos para publicarla en la galería.";
  let textoBoton = "Registrar imagen";
  let textoCarga = "Selecciona tu imagen";
  if (vistaPrevia !== "") {
    textoCarga = "Vista previa";
  }
  if (editando) {
    textoTitulo = "Editar imagen";
    textoSubtitulo = "Cambia los datos de la imagen y guarda.";
    textoBoton = "Guardar cambios";
    textoCarga = "Foto actual";
  }

  useEffect(() => {
    fetch(API + "/carpetas/", {
      headers: { Authorization: "Bearer " + usuario.token },
    })
      .then((response) => {
        if (response.status === 401) {
          cerrarSesion();
        }
        return response.json();
      })
      .then((data) => {
        setCarpetas(data);
      })
      .catch((error) => {
        console.error("Error:", error);
      });
  }, []);

  useEffect(() => {
    if (imagenId === null) {
      return;
    }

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
          setMensaje(data.detail);
          return;
        }
        setVistaPrevia(data.url);
        setNombreArchivo("La foto no se puede cambiar, solo sus datos");
        setTitulo(data.titulo);
        setCategoria(data.categoria);
        setDescripcion(data.descripcion);
        if (data.carpeta_id !== null) {
          setCarpeta(String(data.carpeta_id));
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        setMensaje("No se pudo conectar con la API. ¿Está prendida?");
      });
  }, []);

  const elegirArchivo = (e) => {
    if (e.target.files.length === 0) {
      return;
    }
    const foto = e.target.files[0];
    setArchivo(foto);
    setVistaPrevia(URL.createObjectURL(foto));
    setNombreArchivo(foto.name);
  };

  const elegirAutorizacion = (e) => {
    if (e.target.files.length === 0) {
      return;
    }
    setAutorizacion(e.target.files[0]);
  };

  const mostrarError = (texto) => {
    setClaseMensaje("mensaje");
    setMensaje(texto);
  };

  const guardar = (e) => {
    e.preventDefault();

    if (!editando && archivo === null) {
      mostrarError("Selecciona una imagen de tu computadora");
      return;
    }
    if (titulo === "" || categoria === "") {
      mostrarError("Completa el título y la categoría");
      return;
    }
    if (titulo.length > 100) {
      mostrarError("El título puede tener máximo 100 caracteres");
      return;
    }
    if (descripcion.length < 10) {
      mostrarError("La descripción debe tener al menos 10 caracteres");
      return;
    }
    if (descripcion.length > 500) {
      mostrarError("La descripción puede tener máximo 500 caracteres");
      return;
    }
    if (!editando && tienePersonas && autorizacion === null) {
      mostrarError("Adjunta el formulario de autorización firmado");
      return;
    }

    let direccion = API + "/imagenes/";
    let opciones = {};

    if (!editando) {
      const formulario = new FormData();
      formulario.append("titulo", titulo);
      formulario.append("categoria", categoria);
      formulario.append("descripcion", descripcion);
      formulario.append("archivo", archivo);
      formulario.append("tiene_personas", tienePersonas);
      if (carpeta !== "") {
        formulario.append("carpeta_id", carpeta);
      }
      if (tienePersonas) {
        formulario.append("autorizacion", autorizacion);
      }

      setClaseMensaje("mensaje mensaje--ok");
      setMensaje("Subiendo imagen...");

      opciones = {
        method: "POST",
        headers: { Authorization: "Bearer " + usuario.token },
        body: formulario,
      };
    } else {
      const datos = {
        titulo: titulo,
        categoria: categoria,
        descripcion: descripcion,
        carpeta_id: null,
      };
      if (carpeta !== "") {
        datos.carpeta_id = Number(carpeta);
      }

      direccion = API + "/imagenes/" + imagenId;
      opciones = {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + usuario.token },
        body: JSON.stringify(datos),
      };
    }

    fetch(direccion, opciones)
      .then((response) => {
        if (response.status === 401) {
          cerrarSesion();
        }
        return response.json();
      })
      .then((data) => {
        if (data.detail) {
          mostrarError(data.detail);
          return;
        }
        if (!editando && data.estado === "pendiente") {
          alert("Tu imagen quedó pendiente hasta que el administrador la apruebe");
        }
        setPantalla("galeria");
      })
      .catch((error) => {
        console.error("Error:", error);
        mostrarError("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  return (
    <main className="contenido">
      <nav className="migas" aria-label="Ruta">
        <p>
          <a href="#" className="migas__enlace" onClick={() => setPantalla("galeria")}>Galería</a> › <span className="migas__actual">{textoTitulo}</span>
        </p>
      </nav>

      <header>
        <h1 className="titulo">{textoTitulo}</h1>
        <p className="subtitulo">{textoSubtitulo}</p>
      </header>

      <form className="formulario-imagen" onSubmit={(e) => { guardar(e); }}>
        <section className="carga">
          {vistaPrevia === "" && <img className="carga__nube" src="/assets/iconos/nube-verde.svg" alt="" width="88" height="88" />}
          {vistaPrevia !== "" && <img className="carga__vista" src={vistaPrevia} alt="Vista previa de la imagen" />}
          <h2 className="carga__titulo">{textoCarga}</h2>
          <small className="carga__texto">{nombreArchivo}</small>
          <input className="carga__entrada" type="file" id="archivo" accept=".jpg,.jpeg,.png" onChange={(e) => elegirArchivo(e)} />
          {!editando && (
            <label className="boton" htmlFor="archivo">
              <img src="/assets/iconos/subir-oscuro.svg" alt="" width="18" height="18" /> Seleccionar archivo
            </label>
          )}
        </section>

        <p className="aviso">
          <img src="/assets/iconos/alerta-rojo.svg" alt="" width="20" height="20" /> Si en la foto aparecen personas, asegúrate de contar con su autorización antes de publicarla.
        </p>

        <section className="panel formulario-imagen__panel">
          <h2 className="panel__titulo">Datos de la imagen</h2>

          <label className="panel__etiqueta" htmlFor="titulo">Título <span className="panel__requerido">*</span></label>
          <input
            className="panel__campo"
            type="text"
            id="titulo"
            maxLength="100"
            placeholder="Ej. Casa abierta de Sistemas 2026"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />

          <label className="panel__etiqueta" htmlFor="categoria">Categoría <span className="panel__requerido">*</span></label>
          <select className="panel__campo" id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Selecciona una categoría</option>
            {categorias.map((una, index) => (
              <option key={index} value={una}>{una}</option>
            ))}
          </select>

          <label className="panel__etiqueta" htmlFor="carpeta">Carpeta</label>
          <select className="panel__campo" id="carpeta" value={carpeta} onChange={(e) => setCarpeta(e.target.value)}>
            <option value="">Sin carpeta</option>
            {carpetas.map((una) => (
              <option key={una.id} value={String(una.id)}>{una.nombre}</option>
            ))}
          </select>

          <label className="panel__etiqueta" htmlFor="descripcion">Descripción <span className="panel__requerido">*</span></label>
          <textarea
            className="panel__campo panel__campo--area"
            id="descripcion"
            maxLength="500"
            placeholder="¿Qué se ve en la imagen y en qué actividad se tomó?"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          ></textarea>
          <p className="ayuda">Entre 10 y 500 caracteres ({descripcion.length}/500)</p>

          {!editando && (
            <label className="panel__check">
              <input className="panel__campo panel__campo--casilla" type="checkbox" checked={tienePersonas} onChange={(e) => setTienePersonas(e.target.checked)} /> En la foto aparecen personas que se pueden reconocer
            </label>
          )}

          {!editando && tienePersonas && (
            <fieldset className="autorizacion">
              <label className="panel__etiqueta" htmlFor="autorizacion">Formulario de autorización firmado <span className="panel__requerido">*</span></label>
              <input className="panel__campo" type="file" id="autorizacion" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => elegirAutorizacion(e)} />
              <p className="ayuda">Si es menor de edad, lo firma su representante</p>
            </fieldset>
          )}

          <Mensaje texto={mensaje} clase={claseMensaje} />

          <p className="botones">
            <a href="#" className="boton boton--gris" onClick={() => setPantalla("galeria")}>Cancelar</a>
            <button type="submit" className="boton botones__principal">{textoBoton}</button>
          </p>
        </section>
      </form>
    </main>
  );
}

export default FormularioImagen;
