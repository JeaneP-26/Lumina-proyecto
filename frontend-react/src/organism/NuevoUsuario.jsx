import { useState } from "react";
import API from "../api";
import Mensaje from "../atoms/Mensaje";

const roles = ["Visualizador", "Editor", "Administrador"];

function NuevoUsuario({ usuario, setPantalla, cerrarSesion }) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [clave2, setClave2] = useState("");
  const [rol, setRol] = useState("Visualizador");
  const [mensaje, setMensaje] = useState("");

  const crear = (e) => {
    e.preventDefault();

    if (clave !== clave2) {
      setMensaje("Las contraseñas no coinciden");
      return;
    }

    const datos = {
      nombre: nombre,
      correo: correo,
      clave: clave,
      rol: rol,
    };

    fetch(API + "/usuarios/", {
      method: "POST",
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
          setMensaje(data.detail);
          return;
        }
        setPantalla("usuarios");
      })
      .catch((error) => {
        console.error("Error:", error);
        setMensaje("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  return (
    <main className="contenido">
      <nav className="migas" aria-label="Ruta">
        <p>
          <a href="#" className="migas__enlace" onClick={() => setPantalla("usuarios")}>Usuarios</a> › <span className="migas__actual">Nuevo usuario</span>
        </p>
      </nav>

      <header>
        <h1 className="titulo">Nuevo usuario</h1>
        <p className="subtitulo">Crea la cuenta y elige qué puede hacer esta persona en Lumina.</p>
      </header>

      <form className="panel panel--angosto" onSubmit={(e) => { crear(e); }}>
        <h2 className="panel__titulo">Datos de la cuenta</h2>

        <label className="panel__etiqueta" htmlFor="nombre">Nombre y apellido <span className="panel__requerido">*</span></label>
        <input className="panel__campo" type="text" id="nombre" placeholder="Ej. Jeanella Paredes" required value={nombre} onChange={(e) => setNombre(e.target.value)} />

        <label className="panel__etiqueta" htmlFor="correo">Correo electrónico <span className="panel__requerido">*</span></label>
        <input className="panel__campo" type="email" id="correo" placeholder="ejemplo@uide.edu.ec" required value={correo} onChange={(e) => setCorreo(e.target.value)} />

        <label className="panel__etiqueta" htmlFor="clave">Contraseña <span className="panel__requerido">*</span></label>
        <input className="panel__campo" type="password" id="clave" required value={clave} onChange={(e) => setClave(e.target.value)} />
        <p className="ayuda">Mínimo 8 caracteres, con letras y números</p>

        <label className="panel__etiqueta" htmlFor="clave2">Repetir contraseña <span className="panel__requerido">*</span></label>
        <input className="panel__campo" type="password" id="clave2" required value={clave2} onChange={(e) => setClave2(e.target.value)} />

        <label className="panel__etiqueta" htmlFor="rol">Rol <span className="panel__requerido">*</span></label>
        <select className="panel__campo" id="rol" value={rol} onChange={(e) => setRol(e.target.value)}>
          {roles.map((uno, index) => (
            <option key={index} value={uno}>{uno}</option>
          ))}
        </select>

        <Mensaje texto={mensaje} clase="mensaje" />

        <p className="botones">
          <a href="#" className="boton boton--gris" onClick={() => setPantalla("usuarios")}>Cancelar</a>
          <button type="submit" className="boton botones__principal">Crear usuario</button>
        </p>
      </form>
    </main>
  );
}

export default NuevoUsuario;
