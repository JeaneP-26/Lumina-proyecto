function Logo({ movil, ir }) {
  let claseLogo = "logo";
  let claseImagen = "logo__imagen";
  if (movil) {
    claseLogo = "logo logo--movil";
    claseImagen = "logo__imagen logo__imagen--movil";
  }

  return (
    <a href="#" className={claseLogo} onClick={() => ir()}>
      <img className={claseImagen} src="/assets/logo-lumina.png" alt="" width="36" height="42" /> Lumina
    </a>
  );
}

export default Logo;
