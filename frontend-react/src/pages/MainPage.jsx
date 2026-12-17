import { useState } from "react";
import API from "../api";
import Menu from "../organism/Menu";
import Barra from "../organism/Barra";
import Login from "../organism/Login";
import Galeria from "../organism/Galeria";
import FormularioImagen from "../organism/FormularioImagen";
import DetalleImagen from "../organism/DetalleImagen";
import ListaUsuarios from "../organism/ListaUsuarios";
import NuevoUsuario from "../organism/NuevoUsuario";
import Actividad from "../organism/Actividad";
import Politica from "../organism/Politica";

function MainPage() {
  const [usuario, setUsuario] = useState(null);
  const [pantalla, setPantalla] = useState("login");
  const [imagenId, setImagenId] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [menuAbierto, setMenuAbierto] = useState(false);

  const abrirImagen = (id) => {
    setImagenId(id);
    setPantalla("detalle");
  };

  const editarImagen = (id) => {
    setImagenId(id);
    setPantalla("editar");
  };

  const salir = () => {
    setUsuario(null);
    setBusqueda("");
    setPantalla("login");
  };

  const cerrarSesion = () => {
    fetch(API + "/usuarios/logout", {
      method: "POST",
      headers: { Authorization: "Bearer " + usuario.token },
    })
      .then((response) => response.json())
      .then((data) => {
        salir();
      })
      .catch((error) => {
        console.error("Error:", error);
        salir();
      });
  };

  if (pantalla === "politica") {
    return <Politica usuario={usuario} setPantalla={setPantalla} />;
  }

  if (usuario === null) {
    return <Login setUsuario={setUsuario} setPantalla={setPantalla} />;
  }

  const esAdmin = usuario.rol === "Administrador";
  const puedeSubir = usuario.rol !== "Visualizador";

  return (
    <div className="app">
      <Menu usuario={usuario} pantalla={pantalla} setPantalla={setPantalla} cerrarSesion={cerrarSesion} menuAbierto={menuAbierto} setMenuAbierto={setMenuAbierto} />
      <Barra usuario={usuario} busqueda={busqueda} setBusqueda={setBusqueda} setPantalla={setPantalla} menuAbierto={menuAbierto} setMenuAbierto={setMenuAbierto} />

      {pantalla === "galeria" && <Galeria usuario={usuario} busqueda={busqueda} abrirImagen={abrirImagen} setPantalla={setPantalla} cerrarSesion={salir} />}
      {pantalla === "subir" && puedeSubir && <FormularioImagen usuario={usuario} imagenId={null} setPantalla={setPantalla} cerrarSesion={salir} />}
      {pantalla === "editar" && puedeSubir && <FormularioImagen usuario={usuario} imagenId={imagenId} setPantalla={setPantalla} cerrarSesion={salir} />}
      {pantalla === "detalle" && <DetalleImagen usuario={usuario} imagenId={imagenId} setPantalla={setPantalla} editarImagen={editarImagen} cerrarSesion={salir} />}
      {pantalla === "usuarios" && esAdmin && <ListaUsuarios usuario={usuario} setPantalla={setPantalla} cerrarSesion={salir} />}
      {pantalla === "nuevo-usuario" && esAdmin && <NuevoUsuario usuario={usuario} setPantalla={setPantalla} cerrarSesion={salir} />}
      {pantalla === "actividad" && esAdmin && <Actividad usuario={usuario} cerrarSesion={salir} />}

      <footer className="pie">
        <p>© 2026 Lumina · Galería Cloud Segura</p>
        <a href="#" className="pie__enlace" onClick={() => setPantalla("politica")}>Política de privacidad y uso de imágenes</a>
      </footer>
    </div>
  );
}

export default MainPage;
