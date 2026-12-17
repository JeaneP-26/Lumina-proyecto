import Etiqueta from "../atoms/Etiqueta";
import formatoFecha from "../fecha";

function TarjetaImagen({ imagen, abrir }) {
  let descripcion = imagen.descripcion;
  if (descripcion.length > 90) {
    descripcion = descripcion.slice(0, 90) + "...";
  }

  return (
    <article className="tarjeta">
      <a href="#" className="tarjeta__enlace" onClick={() => abrir(imagen.id)}>
        <img className="tarjeta__foto" src={imagen.url} alt={imagen.titulo} />
        <Etiqueta texto={imagen.categoria} clase="tarjeta__etiqueta" />
        {imagen.estado !== "publicada" && <Etiqueta texto={imagen.estado} clase={"etiqueta--" + imagen.estado + " tarjeta__etiqueta tarjeta__etiqueta--estado"} />}
        <h2 className="tarjeta__titulo">{imagen.titulo}</h2>
        <p className="tarjeta__descripcion">{descripcion}</p>
        <p className="tarjeta__meta">
          <time dateTime={imagen.fecha}>{formatoFecha(imagen.fecha)}</time>
          <span>{imagen.autor}</span>
        </p>
      </a>
    </article>
  );
}

export default TarjetaImagen;
