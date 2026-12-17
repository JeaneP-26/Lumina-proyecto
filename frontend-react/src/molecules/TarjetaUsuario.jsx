import Avatar from "../atoms/Avatar";

function TarjetaUsuario({ persona, usuarioId, mandarCambio }) {
  let claseEstado = "estado";
  let textoEstado = "● Activo";
  if (!persona.activo) {
    claseEstado = "estado estado--inactivo";
    textoEstado = "● Inactivo";
  }

  let claseRol = "etiqueta etiqueta--verde usuario__rol";
  if (persona.rol === "Administrador") {
    claseRol = "etiqueta etiqueta--fucsia usuario__rol";
  }
  if (persona.rol === "Editor") {
    claseRol = "etiqueta usuario__rol";
  }

  const cambiarRol = () => {
    const rolNuevo = prompt("Escribe el nuevo rol: Administrador, Editor o Visualizador", persona.rol);
    if (rolNuevo === null || rolNuevo === "") {
      return;
    }
    mandarCambio("/usuarios/" + persona.id + "/rol", "PATCH", { rol: rolNuevo }, "");
  };

  const cambiarEstado = () => {
    if (persona.id === usuarioId) {
      alert("No puedes desactivar tu propia cuenta");
      return;
    }
    mandarCambio("/usuarios/" + persona.id + "/estado", "PATCH", null, "");
  };

  const cambiarClave = () => {
    const claveNueva = prompt("Escribe la nueva contraseña de " + persona.nombre + " (mínimo 8 caracteres, con letras y números)");
    if (claveNueva === null || claveNueva === "") {
      return;
    }
    mandarCambio("/usuarios/" + persona.id + "/clave", "PATCH", { clave: claveNueva }, "Contraseña cambiada. La cuenta quedó desbloqueada.");
  };

  const eliminar = () => {
    if (persona.id === usuarioId) {
      alert("No puedes eliminar tu propia cuenta");
      return;
    }
    if (confirm("¿Seguro que quieres eliminar a " + persona.nombre + "?")) {
      mandarCambio("/usuarios/" + persona.id, "DELETE", null, "");
    }
  };

  return (
    <li className="usuario">
      <Avatar nombre={persona.nombre} rol={persona.rol} clase="usuario__avatar" />
      <h2 className="usuario__nombre">
        {persona.nombre} <small className="usuario__correo">{persona.correo}</small>
      </h2>
      <p className={claseEstado}>{textoEstado}</p>
      <p className={claseRol}>{persona.rol}</p>
      <p className="usuario__acciones">
        <button type="button" className="usuario__boton" title={"Cambiar rol de " + persona.nombre} aria-label={"Cambiar rol de " + persona.nombre} onClick={() => cambiarRol()}>
          <img src="/assets/iconos/lapiz-verde.svg" alt="" width="15" height="15" />
        </button>
        <button type="button" className="usuario__boton" title={"Activar o desactivar a " + persona.nombre} aria-label={"Activar o desactivar a " + persona.nombre} onClick={() => cambiarEstado()}>
          <img src="/assets/iconos/candado-gris.svg" alt="" width="15" height="15" />
        </button>
        <button type="button" className="usuario__boton" title={"Restablecer contraseña de " + persona.nombre} aria-label={"Restablecer contraseña de " + persona.nombre} onClick={() => cambiarClave()}>
          <img src="/assets/iconos/candado-verde.svg" alt="" width="15" height="15" />
        </button>
        <button type="button" className="usuario__boton" title={"Eliminar a " + persona.nombre} aria-label={"Eliminar a " + persona.nombre} onClick={() => eliminar()}>
          <img src="/assets/iconos/basura-rojo.svg" alt="" width="15" height="15" />
        </button>
      </p>
    </li>
  );
}

export default TarjetaUsuario;
