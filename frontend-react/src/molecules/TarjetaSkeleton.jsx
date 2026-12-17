function TarjetaSkeleton() {
  return (
    <div className="esqueleto" aria-hidden="true">
      <div className="esqueleto__foto"></div>
      <div className="esqueleto__etiqueta"></div>
      <div className="esqueleto__titulo"></div>
      <div className="esqueleto__linea"></div>
      <div className="esqueleto__linea esqueleto__linea--corta"></div>
    </div>
  );
}

export default TarjetaSkeleton;
