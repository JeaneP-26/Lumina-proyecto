import { useState, useEffect } from "react";
import API from "../api";
import Buscador from "../atoms/Buscador";
import Mensaje from "../atoms/Mensaje";
import Filtros from "../molecules/Filtros";
import TarjetaUsuario from "../molecules/TarjetaUsuario";

const roles = ["Todos", "Administrador", "Editor", "Visualizador"];

function ListaUsuarios({ usuario, setPantalla, cerrarSesion }) {
  const [usuarios, setUsuarios] = useState([]);
  const [rol, setRol] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recargar, setRecargar] = useState(0);

  useEffect(() => {
    let rolApi = rol;
    if (rol === "Todos") {
      rolApi = "";
    }

    fetch(API + "/usuarios/?rol=" + rolApi, {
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
          setUsuarios(data);
        }
        setCargando(false);
      })
      .catch((error) => {
        console.error("Error:", error);
        setError("No se pudo conectar con la API. ¿Está prendida?");
        setCargando(false);
      });
  }, [rol, recargar]);

  const mandarCambio = (direccion, metodo, datos, aviso) => {
    const opciones = {
      method: metodo,
      headers: { Authorization: "Bearer " + usuario.token },
    };
    if (datos !== null) {
      opciones.headers = { "Content-Type": "application/json", Authorization: "Bearer " + usuario.token };
      opciones.body = JSON.stringify(datos);
    }

    fetch(API + direccion, opciones)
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
        if (aviso !== "") {
          alert(aviso);
        }
        setCargando(true);
        setRecargar(recargar + 1);
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  const visibles = [];
  usuarios.forEach((persona) => {
    const texto = (persona.nombre + " " + persona.correo).toLowerCase();
    if (texto.includes(busqueda.toLowerCase())) {
      visibles.push(persona);
    }
  });

  let contador = visibles.length + " usuarios registrados";
  if (cargando) {
    contador = "Cargando usuarios...";
  }

  return (
    <main className="contenido">
      <header className="encabezado">
        <h1 className="encabezado__titulo">
          Usuarios <small className="encabezado__contador">{contador}</small>
        </h1>
        <a href="#" className="boton" onClick={() => setPantalla("nuevo-usuario")}>
          <img src="/assets/iconos/mas-blanco.svg" alt="" width="16" height="16" /> Nuevo usuario
        </a>
      </header>

      <Buscador
        clase="buscador buscador--blanco"
        texto="Buscar por nombre o correo"
        valor={busqueda}
        cambiar={(texto) => {
          setBusqueda(texto);
        }}
      />

      <section className="filtros filtros--solo-chips" aria-label="Filtrar por rol">
        <div className="filtros__chips filtros__chips--parejo">
          <Filtros
            opciones={roles}
            actual={rol}
            elegir={(nuevo) => {
              setRol(nuevo);
            }}
          />
        </div>
      </section>

      {cargando ? (
        <Mensaje texto="Cargando usuarios..." clase="vacio" />
      ) : (
        <>
          {error !== "" && <Mensaje texto={error} clase="vacio" />}
          <ul className="lista-usuarios">
            {visibles.map((persona) => (
              <TarjetaUsuario key={persona.id} persona={persona} usuarioId={usuario.id} mandarCambio={mandarCambio} />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}

export default ListaUsuarios;
