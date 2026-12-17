
const api = "http://localhost:8000";


const usuario = JSON.parse(localStorage.getItem("usuario"));

if (usuario == null) {
  window.location.href = "index.html";
}


function sacarIniciales(nombre) {
  const partes = nombre.split(" ");
  let iniciales = partes[0][0];
  if (partes.length > 1) {
    iniciales = iniciales + partes[1][0];
  }
  return iniciales.toUpperCase();
}


function formatoFecha(fecha) {
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const partes = fecha.split("-");
  return Number(partes[2]) + " " + meses[Number(partes[1]) - 1] + " " + partes[0];
}

function colorAvatar(rol) {
  if (rol == "Editor") {
    return "avatar coral";
  }
  if (rol == "Visualizador") {
    return "avatar verde";
  }
  return "avatar";
}

if (usuario != null) {

  document.getElementById("perfil_nombre").textContent = usuario.nombre;
  document.getElementById("perfil_rol").textContent = usuario.rol;
  document.getElementById("perfil_avatar").textContent = sacarIniciales(usuario.nombre);
  document.getElementById("perfil_avatar").classList = colorAvatar(usuario.rol);

  if (usuario.rol == "Visualizador") {
    document.querySelectorAll(".solo_editor").forEach((link) => {
      link.classList = "oculto";
    });
  }

  if (usuario.rol != "Administrador") {
    document.querySelectorAll(".solo_admin").forEach((link) => {
      link.classList = "oculto";
    });
  }
}
