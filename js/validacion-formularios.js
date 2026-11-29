
// Validación de formularios mostrar errores, validar campos y revisar en vivo.

// Escribe o borra el mensaje de error de un campo y lo marca como inválido.
const mostrarErrorCampo = (campo, mensaje) => {
  // Mensaje de error que está debajo del campo 
  const caja = $(`error-${campo.id}`);
  if (caja) { caja.textContent = mensaje; }
  // Borde rojo si hay error
  campo.classList.toggle("is-invalid", mensaje !== "");
  // Avisa a los lectores de pantalla que el campo es inválido
  if (mensaje !== "") { campo.ariaInvalid = "true"; } else { campo.ariaInvalid = null; }
};

// Aplica las reglas a cada campo, enfoca el primer error y devuelve true si todo es válido.
const validarCampos = (reglas) => {
  let primero = null;
  // Recorre cada campo de las reglas y muestra su error
  Object.keys(reglas).forEach((id) => {
    const campo = $(id);
    // Ejecuta la regla del campo devuelve "" si está bien o el mensaje de error
    const mensaje = reglas[id](campo.value);
    mostrarErrorCampo(campo, mensaje);
    if (mensaje !== "" && primero === null) { primero = campo; }
  });
  // Lleva el cursor al primer campo con error
  if (primero !== null) { primero.focus(); }
  return primero === null;
};

// Vuelve a validar un campo con error mientras el usuario lo corrige.
const validarEnVivo = (form, reglas) => {
  const revisar = (evento) => {
    // Campo que el usuario está escribiendo o cambiando
    const campo = evento.target;
    if (reglas[campo.id] && campo.classList.contains("is-invalid")) {
      mostrarErrorCampo(campo, reglas[campo.id](campo.value));
    }
  };
  // input: al escribir. change: al elegir una opción o salir del campo
  form.addEventListener("input", revisar);
  form.addEventListener("change", revisar);
};

// Quita todos los errores de un formulario.
const limpiarErrores = (form) => {
  // Busca los campos marcados con error y les borra el mensaje
  form.querySelectorAll(".is-invalid").forEach((campo) => { mostrarErrorCampo(campo, ""); });
};
