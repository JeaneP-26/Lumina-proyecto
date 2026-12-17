import { useState } from "react";
import API from "../api";
import Mensaje from "../atoms/Mensaje";

function Login({ setUsuario, setPantalla }) {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");

  const entrar = (e) => {
    e.preventDefault();

    const datos = {
      correo: correo,
      clave: clave,
    };

    fetch(API + "/usuarios/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.detail) {
          setMensaje(data.detail);
          return;
        }
        setUsuario(data);
        setPantalla("galeria");
      })
      .catch((error) => {
        console.error("Error:", error);
        setMensaje("No se pudo conectar con la API. ¿Está prendida?");
      });
  };

  return (
    <div className="login">
      <div className="circulo circulo--1"></div>
      <div className="circulo circulo--2"></div>
      <div className="circulo circulo--3"></div>
      <div className="circulo circulo--4"></div>
      <div className="circulo circulo--5"></div>
      <div className="circulo circulo--6"></div>
      <div className="circulo circulo--7"></div>

      <main className="login__contenido">
        <header className="marca">
          <h1 className="marca__nombre">
            <img className="marca__logo" src="/assets/logo-lumina.png" alt="" width="77" height="90" /> LUMINA
          </h1>
          <p className="marca__slogan">Cada cosa en su lugar</p>
          <p className="marca__sub">INICIO DE SESIÓN | ACCESO</p>
        </header>

        <form className="tarjeta-login" onSubmit={(e) => { entrar(e); }}>
          <h2 className="tarjeta-login__titulo">ACCEDER A TU CUENTA</h2>

          <label className="tarjeta-login__etiqueta" htmlFor="correo">Correo electrónico</label>
          <p className="tarjeta-login__campo">
            <img src="/assets/iconos/perfil-verde.svg" alt="" width="18" height="18" />
            <input
              className="tarjeta-login__entrada"
              type="email"
              id="correo"
              placeholder="ejemplo@uide.edu.ec"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </p>

          <label className="tarjeta-login__etiqueta" htmlFor="clave">Contraseña</label>
          <p className="tarjeta-login__campo">
            <img src="/assets/iconos/candado-verde.svg" alt="" width="18" height="18" />
            <input
              className="tarjeta-login__entrada"
              type="password"
              id="clave"
              placeholder="••••••••"
              required
              value={clave}
              onChange={(e) => setClave(e.target.value)}
            />
          </p>

          <Mensaje texto={mensaje} clase="mensaje" />

          <button type="submit" className="tarjeta-login__boton">INGRESAR</button>

          <p className="tarjeta-login__ayuda">¿No tienes cuenta u olvidaste tu contraseña? Pídelo al personal de TI de la UIDE.</p>
        </form>

        <footer className="login__pie">
          © 2026 Lumina · UIDE · <a href="#" className="login__enlace" onClick={() => setPantalla("politica")}>Política de privacidad y uso de imágenes</a>
        </footer>
      </main>
    </div>
  );
}

export default Login;
