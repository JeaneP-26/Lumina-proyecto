import { useState, useEffect } from "react";
import API from "../api";
import Filtros from "../molecules/Filtros";
import TarjetaImagen from "../molecules/TarjetaImagen";
import TarjetaSkeleton from "../molecules/TarjetaSkeleton";
import Mensaje from "../atoms/Mensaje";

const categorias = ["Todas", "Académico", "Eventos", "Proyectos", "Vinculación"];

const estados = [
  { valor: "publicada", texto: "Publicadas" },
  { valor: "pendiente", texto: "Pendientes" },
  { valor: "oculta", texto: "Ocultas" },
  { valor: "papelera", texto: "Papelera" },
];

function Galeria({ usuario, busqueda, abrirImagen, setPantalla, cerrarSesion }) {
  const [imagenes, setImagenes] = useState([]);
  const [carpetas, setCarpetas] = useState([]);
  const [categoria, setCategoria] = useState("Todas");
  const [carpeta, setCarpeta] = useState("0");
  const [estado, setEstado] = useState("publicada");
  const [orden, setOrden] = useState("nuevas");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recargar, setRecargar] = useState(0);

  const esAdmin = usuario.rol === "Administrador";
  const puedeSubir = usuario.rol !== "Visualizador";

  useEffect(() => {
    let categoriaApi = categoria;
    if (categoria === "Todas") {
      categoriaApi = "";
    }

    fetch(API + "/imagenes/?categoria=" + categoriaApi + "&estado=" + estado + "&carpeta_id=" + carpeta, {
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
          setError("");
          setImagenes(data);
        }
        setCargando(false);
      })
      .catch((error) => {
        console.error("Error:", error);
        setError("No se pudo conectar con la API. ¿Está prendida?");
        setCargando(false);
      });
  }, [categoria, carpeta, estado, recargar]);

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
  }, [recargar]);

  const nuevaCarpeta = () => {
    const nombre = prompt("Nombre de la nueva carpeta");
    if (nombre === null || nombre === "") {
      return;
    }

    fetch(API + "/carpetas/", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + usuario.token },
      body: JSON.stringify({ nombre: nombre }),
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
        alert("Carpeta creada: " + data.nombre);
        setCargando(true);
        setRecargar(recargar + 1);
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  const visibles = imagenes.filter((imagen) => {
    const texto = (imagen.titulo + " " + imagen.descripcion).toLowerCase();
    return texto.includes(busqueda.toLowerCase());
  });

  let ordenadas = visibles;
  if (orden === "antiguas") {
    ordenadas = [...visibles].reverse();
  }

  let claseSelects = "filtros__selects";
  if (esAdmin) {
    claseSelects = "filtros__selects filtros__selects--tres";
  }

  let contador = visibles.length + (visibles.length === 1 ? " imagen institucional" : " imágenes institucionales");
  if (cargando) {
    contador = "Cargando imágenes...";
  }

  return (
    <main className="contenido">
      <header className="encabezado">
        <h1 className="encabezado__titulo">
          Galería <small className="encabezado__contador">{contador}</small>
        </h1>
        {esAdmin && (
          <button type="button" className="boton boton--borde" onClick={() => nuevaCarpeta()}>
            <img src="/assets/iconos/mas-fucsia.svg" alt="" width="16" height="16" /> Nueva carpeta
          </button>
        )}
        {puedeSubir && (
          <a href="#" className="boton" onClick={() => setPantalla("subir")}>
            <img src="/assets/iconos/mas-blanco.svg" alt="" width="16" height="16" /> Subir imagen
          </a>
        )}
      </header>

      <section className="filtros" aria-label="Filtros">
        <div className="filtros__chips">
          <Filtros
            opciones={categorias}
            actual={categoria}
            elegir={(nueva) => {
              setCategoria(nueva);
            }}
          />
        </div>
        <div className={claseSelects}>
          <select className="filtros__select filtros__select--carpeta" aria-label="Carpeta" value={carpeta} onChange={(e) => setCarpeta(e.target.value)}>
            <option value="0">Todas las carpetas</option>
            {carpetas.map((una) => (
              <option key={una.id} value={una.id}>{una.nombre}</option>
            ))}
          </select>
          {esAdmin && (
            <select className="filtros__select" aria-label="Estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
              {estados.map((uno, index) => (
                <option key={index} value={uno.valor}>{uno.texto}</option>
              ))}
            </select>
          )}
          <select className="filtros__select" aria-label="Ordenar imágenes" value={orden} onChange={(e) => setOrden(e.target.value)}>
            <option value="nuevas">Más recientes</option>
            <option value="antiguas">Más antiguas</option>
          </select>
        </div>
      </section>

      <section className="cuadricula" aria-label="Imágenes">
        {cargando ? (
          <>
            <TarjetaSkeleton />
            <TarjetaSkeleton />
            <TarjetaSkeleton />
            <TarjetaSkeleton />
          </>
        ) : (
          <>
            {error !== "" && <Mensaje texto={error} clase="vacio" />}
            {error === "" && visibles.length === 0 && <Mensaje texto="No hay imágenes aquí todavía." clase="vacio" />}
            {error === "" && ordenadas.map((imagen) => (
              <TarjetaImagen key={imagen.id} imagen={imagen} abrir={abrirImagen} />
            ))}
          </>
        )}
      </section>
    </main>
  );
}

export default Galeria;
