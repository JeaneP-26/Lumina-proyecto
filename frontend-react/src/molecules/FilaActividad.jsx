function FilaActividad({ registro }) {
  return (
    <tr className="tabla-actividad__fila">
      <td className="tabla-actividad__celda tabla-actividad__celda--fecha">{registro.fecha}</td>
      <td className="tabla-actividad__celda">{registro.usuario}</td>
      <td className="tabla-actividad__celda">{registro.accion}</td>
      <td className="tabla-actividad__celda">{registro.detalle}</td>
    </tr>
  );
}

export default FilaActividad;
