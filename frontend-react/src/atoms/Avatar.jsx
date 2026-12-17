function Avatar({ nombre, rol, clase }) {
  const partes = nombre.split(" ");
  let iniciales = partes[0][0];
  if (partes.length > 1 && partes[1] !== "") {
    iniciales = iniciales + partes[1][0];
  }

  let claseColor = "avatar";
  if (rol === "Editor") {
    claseColor = "avatar avatar--coral";
  }
  if (rol === "Visualizador") {
    claseColor = "avatar avatar--verde";
  }

  return <span className={claseColor + " " + clase}>{iniciales.toUpperCase()}</span>;
}

export default Avatar;
