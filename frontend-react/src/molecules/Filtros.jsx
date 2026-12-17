import BotonCategoria from "../atoms/BotonCategoria";

function Filtros({ opciones, actual, elegir }) {
  return (
    <>
      {opciones.map((opcion, index) => (
        <BotonCategoria key={index} texto={opcion} activa={opcion === actual} elegir={elegir} />
      ))}
    </>
  );
}

export default Filtros;
