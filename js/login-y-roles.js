
// Login simulado, sesión y control de acceso por rol.

// Recupera la sesión guardada si existe.
const cargarSesion = () => {
  // Primero busca la sesión de esta pestaña y luego la recuerda
  const texto = leerAlmacen(window.sessionStorage, "rk_sesion") || leerAlmacen(window.localStorage, "rk_sesion");
  if (!texto) { return null; }
  // Convierte el texto guardado de nuevo en objeto
  try { return JSON.parse(texto); } catch (e) { return null; }
};

// Usuario con sesión iniciada
let sesion = cargarSesion();

// Guarda la sesión con Recordar sesión dura aunque se cierre el navegador.
const guardarSesion = (usuario, recordar) => {
  // Guarda solo correo, nombre y rol 
  const datos = JSON.stringify({ email: usuario.email, nombre: usuario.nombre, rol: usuario.rol });
  try {
    window.sessionStorage.setItem("rk_sesion", datos);
    // Con Recordar sesión también la guarda en localStorage
    if (recordar) { window.localStorage.setItem("rk_sesion", datos); }
  } catch (e) {  }
};

// Elimina la sesión guardada.
const borrarSesion = () => {
  // Borra la sesión en memoria y en el navegador
  sesion = null;
  try {
    window.sessionStorage.removeItem("rk_sesion");
    window.localStorage.removeItem("rk_sesion");
  } catch (e) {  }
};

// Reglas de validación del formulario de login.
const reglasLogin = {
  // Regla del campo correo
  usuario: (valor) => {
    const texto = valor.trim();
    if (texto === "") { return "Ingrese su correo institucional."; }
    if (!REGEX_CORREO.test(texto)) { return "Escriba un correo válido, por ejemplo nombre@rikimaka.com."; }
    return "";
  },
  // Regla del campo contraseña
  clave: (valor) => {
    if (valor === "") { return "Ingrese su contraseña."; }
    if (valor.length < 8) { return "La contraseña debe tener al menos 8 caracteres."; }
    return "";
  }
};

// Arma un nombre legible a partir del correo.
const nombreDesdeCorreo = (correo) => {
  const partes = correo.split("@")[0].split(/[._-]+/).filter(Boolean);
  return partes.map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1)).join(" ");
};

// Valida el formulario. Las cuentas de prueba exigen su contraseña cualquier otro correo válido entra como colaborador.
const intentarLogin = (evento) => {
  // Evita que el formulario recargue la página
  evento.preventDefault();
  mostrarMensaje("msg-login", "");
  // Si algún campo tiene error, se detiene aquí
  if (!validarCampos(reglasLogin)) { return; }

  const correo = $("usuario").value.trim().toLowerCase();
  const clave = $("clave").value;
  // Busca la cuenta por correo si es de prueba, la contraseña debe coincidir
  let encontrado = null;
  let cuentaConocida = false;
  USUARIOS.forEach((u) => {
    if (u.email === correo) {
      cuentaConocida = true;
      if (u.clave === clave) { encontrado = u; }
    }
  });

  // Un correo que no es de prueba entra como colaborador
  if (!cuentaConocida) { encontrado = { email: correo, nombre: nombreDesdeCorreo(correo), rol: "colaborador" }; }

  // Cuenta de prueba con contraseña incorrecta
  if (encontrado === null) {
    mostrarMensaje("msg-login", "Correo o contraseña incorrectos.", true);
    $("clave").value = "";
    $("clave").focus();
    return;
  }

  // Inicia la sesión y la guarda
  sesion = { email: encontrado.email, nombre: encontrado.nombre, rol: encontrado.rol };
  guardarSesion(encontrado, $("recordar").checked);
  // Limpia el formulario y vuelve a ocultar la contraseña
  $("form-login").reset();
  $("clave").type = "password";
  limpiarErrores($("form-login"));
  // Muestra el dashboard y da la bienvenida
  aplicarSesion();
  location.hash = "#dashboard";
  mostrarMensajeGlobal(`Bienvenido/a, ${sesion.nombre} (${ROLES[sesion.rol]}).`);
};

// Cierra la sesión del usuario
const cerrarSesion = () => {
  // Cierra la sesión y avisa en el login
  borrarSesion();
  mostrarMensaje("msg-global", "");
  mostrarMensaje("msg-login", "Sesión cerrada correctamente.");
};

// Muestra el nombre y el rol del usuario y actualiza todas las vistas
const aplicarSesion = () => {
  if (sesion === null) { return; }
  // Muestra el nombre y rol en el selector de la barra superior y lo bloquea
  const selectRol = $("rol-activo");
  selectRol.value = sesion.rol;
  selectRol.options[selectRol.selectedIndex].text = `${sesion.nombre} (${ROLES[sesion.rol]})`;
  selectRol.disabled = true;
  // Marca la vista (administrador o colaborador) que muestra u oculta los botones de admin
  $("vista").value = sesion.rol === "admin" ? "admin" : "colaborador";

  // Deja el formulario de reportes listo y dibuja las listas según el rol
  limpiarFormReporte();
  refrescarTodo();
};

// Sin sesión solo permite el login un colaborador no puede entrar a pantallas de administrador.
const revisarAcceso = () => {
  // Pestaña actual 
  const hash = location.hash;
  if (sesion === null) {
    if (hash !== "" && hash !== "#login") {
      location.hash = "#login";
      mostrarMensaje("msg-login", "Inicie sesión para continuar.");
    }
    return;
  }
  // Con sesión sin pestaña va al dashboard y a un colaborador se le bloquean las de administrador
  if (hash === "") {
    location.hash = "#dashboard";
  } else if (sesion.rol !== "admin" && SOLO_ADMIN.indexOf(hash) !== -1) {
    location.hash = "#dashboard";
    mostrarMensajeGlobal("No tiene permisos para ver esa pantalla.", true);
  }
};
