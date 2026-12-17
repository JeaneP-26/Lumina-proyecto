function Etiqueta({ texto, clase }) {
  let claseCompleta = "etiqueta";
  if (clase !== "") {
    claseCompleta = "etiqueta " + clase;
  }

  return <span className={claseCompleta}>{texto}</span>;
}

export default Etiqueta;
