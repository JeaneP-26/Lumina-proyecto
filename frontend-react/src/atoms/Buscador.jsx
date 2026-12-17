function Buscador({ clase, texto, valor, cambiar }) {
  return (
    <form className={clase} role="search" onSubmit={(e) => { e.preventDefault(); }}>
      <img src="/assets/iconos/buscar-gris.svg" alt="" width="18" height="18" />
      <input
        className="buscador__entrada"
        type="search"
        placeholder={texto}
        aria-label={texto}
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
      />
    </form>
  );
}

export default Buscador;
