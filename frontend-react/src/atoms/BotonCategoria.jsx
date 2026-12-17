function BotonCategoria({ texto, activa, elegir }) {
  let clase = "chip";
  if (activa) {
    clase = "chip chip--activa";
  }

  return (
    <button type="button" className={clase} onClick={() => elegir(texto)}>
      {texto}
    </button>
  );
}

export default BotonCategoria;
