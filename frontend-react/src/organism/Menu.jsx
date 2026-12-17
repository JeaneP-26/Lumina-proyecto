import Logo from "../atoms/Logo";
import Avatar from "../atoms/Avatar";

const opciones = [
  { pantalla: "galeria", texto: "Galería", icono: "galeria-oscuro.svg", iconoActivo: "galeria-fucsia.svg", rol: "todos" },
  { pantalla: "subir", texto: "Subir imagen", icono: "subir-oscuro.svg", iconoActivo: "subir-fucsia.svg", rol: "editor" },
  { pantalla: "usuarios", texto: "Usuarios", icono: "usuarios-oscuro.svg", iconoActivo: "usuarios-fucsia.svg", rol: "admin" },
  { pantalla: "actividad", texto: "Actividad", icono: "campana-oscuro.svg", iconoActivo: "campana-oscuro.svg", rol: "admin" },
];

function Menu({ usuario, pantalla, setPantalla, cerrarSesion, menuAbierto, setMenuAbierto }) {
  let seccion = pantalla;
  if (pantalla === "detalle" || pantalla === "editar") {
    seccion = "galeria";
  }
  if (pantalla === "nuevo-usuario") {
    seccion = "usuarios";
  }

  const visibles = [];
  opciones.forEach((opcion) => {
    if (opcion.rol === "editor" && usuario.rol === "Visualizador") {
      return;
    }
    if (opcion.rol === "admin" && usuario.rol !== "Administrador") {
      return;
    }
    visibles.push(opcion);
  });

  let claseMenu = "menu";
  if (menuAbierto) {
    claseMenu = "menu menu--abierto";
  }

  const claseDe = (opcion) => {
    if (opcion.pantalla === seccion) {
      return "menu__enlace menu__enlace--activo";
    }
    return "menu__enlace";
  };

  const iconoDe = (opcion) => {
    if (opcion.pantalla === seccion) {
      return "/assets/iconos/" + opcion.iconoActivo;
    }
    return "/assets/iconos/" + opcion.icono;
  };

  const ir = (nueva) => {
    setPantalla(nueva);
    setMenuAbierto(false);
  };

  return (
    <>
      {menuAbierto && <div className="menu__fondo" onClick={() => setMenuAbierto(false)}></div>}

      <aside className={claseMenu}>
        <button type="button" className="menu__cerrar" aria-label="Cerrar menú" onClick={() => setMenuAbierto(false)}>
          ✕
        </button>
        <Logo movil={false} ir={() => { ir("galeria"); }} />
        <p className="menu__usuario">
          <Avatar nombre={usuario.nombre} rol={usuario.rol} clase="menu__avatar" />
          <span className="menu__nombre">{usuario.nombre}</span>
          <small className="menu__rol">{usuario.rol}</small>
        </p>
        <nav className="menu__nav" aria-label="Menú principal">
          {visibles.map((opcion, index) => (
            <a key={index} href="#" className={claseDe(opcion)} onClick={() => ir(opcion.pantalla)}>
              <img src={iconoDe(opcion)} alt="" width="20" height="20" /> {opcion.texto}
            </a>
          ))}
          <a href="#" className="menu__enlace" onClick={() => ir("politica")}>
            <img src="/assets/iconos/candado-gris.svg" alt="" width="20" height="20" /> Política de privacidad
          </a>
          <a
            href="#"
            className="menu__enlace"
            onClick={() => {
              setMenuAbierto(false);
              cerrarSesion();
            }}
          >
            <img src="/assets/iconos/salir-oscuro.svg" alt="" width="20" height="20" /> Cerrar sesión
          </a>
        </nav>
        <p className="menu__info">
          <strong className="menu__info-titulo">Imágenes protegidas</strong> Tus fotos se guardan cifradas en la nube y solo las ve personal de la UIDE.
        </p>
      </aside>
    </>
  );
}

export default Menu;
