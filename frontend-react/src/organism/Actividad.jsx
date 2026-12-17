import { useState, useEffect } from "react";
import API from "../api";
import Mensaje from "../atoms/Mensaje";
import FilaActividad from "../molecules/FilaActividad";

function Actividad({ usuario, cerrarSesion }) {
  const [registros, setRegistros] = useState([]);
  const [respaldos, setRespaldos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [claseMensaje, setClaseMensaje] = useState("mensaje");
  const [recargar, setRecargar] = useState(0);

  useEffect(() => {
    fetch(API + "/actividad/", {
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
          setRegistros(data);
        }
        setCargando(false);
      })
      .catch((error) => {
        console.error("Error:", error);
        setError("No se pudo conectar con la API. ¿Está prendida?");
        setCargando(false);
      });
  }, [recargar]);

  useEffect(() => {
    fetch(API + "/actividad/respaldos", {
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
          setClaseMensaje("mensaje");
          setMensaje(data.detail);
          return;
        }
        setRespaldos(data);
      })
      .catch((error) => {
        console.error("Error:", error);
        setClaseMensaje("mensaje");
        setMensaje("No se pudo leer la lista de respaldos");
      });
  }, [recargar]);

  const respaldar = () => {
    setClaseMensaje("mensaje mensaje--ok");
    setMensaje("Guardando respaldo...");

    fetch(API + "/actividad/respaldo", {
      method: "POST",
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
          setClaseMensaje("mensaje");
          setMensaje(data.detail);
          return;
        }
        setMensaje("Respaldo guardado: " + data.nombre);
        setCargando(true);
        setRecargar(recargar + 1);
      })
      .catch((error) => {
        console.error("Error:", error);
        setClaseMensaje("mensaje");
        setMensaje("No se pudo hacer el respaldo");
      });
  };

  let contador = registros.length + " acciones registradas";
  if (cargando) {
    contador = "Cargando actividad...";
  }

  return (
    <main className="contenido">
      <header className="encabezado">
        <h1 className="encabezado__titulo">
          Actividad <small className="encabezado__contador">{contador}</small>
        </h1>
        <button type="button" className="boton" onClick={() => respaldar()}>
          <img src="/assets/iconos/nube-verde.svg" alt="" width="16" height="16" /> Respaldar base de datos
        </button>
      </header>

      <section className="panel" aria-labelledby="titulo_respaldos">
        <h2 className="panel__titulo" id="titulo_respaldos">Copias de seguridad en S3</h2>
        <Mensaje texto={mensaje} clase={claseMensaje} />
        <ul className="lista-respaldos">
          {respaldos.length === 0 && <li className="lista-respaldos__item">Todavía no hay respaldos.</li>}
          {respaldos.map((respaldo, index) => (
            <li key={index} className="lista-respaldos__item">
              <span>{respaldo.nombre}</span>
              <small className="lista-respaldos__fecha">{respaldo.fecha}</small>
            </li>
          ))}
        </ul>
      </section>

      {cargando ? (
        <Mensaje texto="Cargando actividad..." clase="vacio" />
      ) : (
        <>
          {error !== "" && <Mensaje texto={error} clase="vacio" />}
          {error === "" && (
            <section className="tabla-actividad" aria-label="Registro de actividad">
              <table className="tabla-actividad__tabla">
                <thead>
                  <tr>
                    <th className="tabla-actividad__encabezado" scope="col">Fecha</th>
                    <th className="tabla-actividad__encabezado" scope="col">Usuario</th>
                    <th className="tabla-actividad__encabezado" scope="col">Acción</th>
                    <th className="tabla-actividad__encabezado" scope="col">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {registros.map((registro) => (
                    <FilaActividad key={registro.id} registro={registro} />
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default Actividad;
