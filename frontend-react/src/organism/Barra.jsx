import Logo from "../atoms/Logo";
import Buscador from "../atoms/Buscador";
import Avatar from "../atoms/Avatar";

function Barra({ usuario, busqueda, setBusqueda, setPantalla, menuAbierto, setMenuAbierto }) {
  return (
    <header className="barra">
      <button type="button" className="barra__boton-menu" aria-label="Abrir menú" aria-expanded={menuAbierto} onClick={() => setMenuAbierto(true)}>
        <img src="/assets/iconos/menu-blanco.svg" alt="" width="18" height="18" />
      </button>
      <Logo movil={true} ir={() => { setPantalla("galeria"); }} />
      <Buscador
        clase="buscador barra__buscador"
        texto="Buscar imágenes por título o descripción..."
        valor={busqueda}
        cambiar={(texto) => {
          setBusqueda(texto);
          setPantalla("galeria");
        }}
      />
      <button type="button" className="barra__campana" aria-label="Notificaciones">
        <img src="/assets/iconos/campana-oscuro.svg" alt="" width="20" height="20" />
      </button>
      <p className="barra__perfil">
        <span>{usuario.nombre}</span> <small className="barra__rol">{usuario.rol}</small>
      </p>
      <Avatar nombre={usuario.nombre} rol={usuario.rol} clase="barra__avatar" />
    </header>
  );
}

export default Barra;
