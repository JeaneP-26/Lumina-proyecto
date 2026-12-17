import Logo from "../atoms/Logo";

function Politica({ usuario, setPantalla }) {
  const volver = () => {
    if (usuario === null) {
      setPantalla("login");
    } else {
      setPantalla("galeria");
    }
  };

  return (
    <div className="politica">
      <header className="politica__cabecera">
        <Logo movil={false} ir={() => { volver(); }} />
        <a href="#" className="politica__volver" onClick={() => volver()}>
          <img src="/assets/iconos/volver-oscuro.svg" alt="" width="16" height="16" /> Volver
        </a>
      </header>

      <main className="contenido">
        <header>
          <h1 className="titulo">Política de privacidad y uso de imágenes</h1>
          <p className="subtitulo">Cómo cuida Lumina las fotos institucionales de la UIDE y los datos de quienes aparecen en ellas.</p>
        </header>

        <section className="panel politica__panel">
          <h2 className="panel__titulo">Qué datos guarda Lumina</h2>
          <ul className="politica__lista">
            <li>De cada cuenta: nombre, correo institucional, rol y la contraseña guardada con hash (nunca en texto).</li>
            <li>De cada imagen: título, descripción, categoría, carpeta, fecha, quién la subió y quién la aprobó.</li>
            <li>Un registro de actividad con las acciones importantes: subir, editar, aprobar, ocultar o borrar imágenes y cambios en las cuentas.</li>
          </ul>
        </section>

        <section className="panel politica__panel">
          <h2 className="panel__titulo">Fotos con personas</h2>
          <p>Ninguna foto en la que se pueda reconocer a una persona se publica sin su autorización firmada y sin la aprobación del administrador. Si la persona es menor de edad, firma su representante.</p>
          <p>Los formularios de autorización no son públicos: solo el administrador puede verlos.</p>
          <p>
            <a href="/assets/formulario-autorizacion.pdf" className="boton boton--borde" download>
              <img src="/assets/iconos/descargar-fucsia.svg" alt="" width="16" height="16" /> Descargar formulario de autorización
            </a>
          </p>
        </section>

        <section className="panel politica__panel">
          <h2 className="panel__titulo">Ubicación de las fotos</h2>
          <p>Al subir una foto, Lumina borra los datos escondidos que traen los celulares y cámaras, como la ubicación GPS.</p>
        </section>

        <section className="panel politica__panel">
          <h2 className="panel__titulo">Quién puede ver las fotos</h2>
          <p>Solo las personas de la UIDE que tienen una cuenta en Lumina. Cada rol puede hacer cosas distintas:</p>
          <ul className="politica__lista">
            <li><b>Administrador:</b> puede hacer todo, incluso aprobar, ocultar y borrar imágenes.</li>
            <li><b>Editor:</b> sube imágenes, edita solo las suyas y descarga.</li>
            <li><b>Visualizador:</b> ve y descarga las imágenes publicadas.</li>
          </ul>
          <p>Las fotos se muestran con links temporales que vencen en una hora, así que copiar un link no sirve para compartir la foto fuera de Lumina.</p>
        </section>

        <section className="panel politica__panel">
          <h2 className="panel__titulo">Copias de seguridad</h2>
          <p>Las imágenes y la base de datos se guardan en la nube y tienen copias de seguridad, para que no se pierdan.</p>
        </section>

        <section className="panel politica__panel">
          <h2 className="panel__titulo">Pedir una cuenta o restablecer una contraseña</h2>
          <p>Las cuentas las crea el personal de TI de la UIDE. Si necesitas una cuenta o olvidaste tu contraseña, escríbeles y ellos te ayudan.</p>
        </section>

        <section className="panel politica__panel">
          <h2 className="panel__titulo">Pedir que retiren una foto</h2>
          <p>Si apareces en una foto y quieres que la retiren, escribe a <a className="politica__enlace" href="mailto:privacidad.lumina@uide.edu.ec">privacidad.lumina@uide.edu.ec</a> con el título de la imagen. El administrador la ocultará mientras revisa tu pedido.</p>
        </section>
      </main>

      <footer className="pie">
        <p>© 2026 Lumina · Galería Cloud Segura</p>
        {usuario === null && <a href="#" className="pie__enlace" onClick={() => setPantalla("login")}>Iniciar sesión</a>}
        {usuario !== null && <a href="#" className="pie__enlace" onClick={() => setPantalla("galeria")}>Volver a la galería</a>}
      </footer>
    </div>
  );
}

export default Politica;
