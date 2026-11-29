
// Herramientas compartidas crear elementos del DOM, guardar datos y dar formato.

const $ = (id) => document.querySelector("#" + id);

// Crea un elemento con clase y texto
const crear = (etiqueta, clase, texto) => {
  // Crea la etiqueta HTML (div, p, span...)
  const el = document.createElement(etiqueta);
  // Si se indicó una clase CSS, se la pone
  if (clase) { el.className = clase; }
  // Si se indicó texto, lo escribe sin interpretarlo como HTML
  if (texto !== undefined) { el.textContent = texto; }
  return el;
};

// Crea una opción para un select.
const crearOpcion = (texto, valor) => {
  // Crea un <option> con su texto y su valor
  const opcion = document.createElement("option");
  opcion.textContent = texto;
  opcion.value = valor;
  return opcion;
};

// Crea una fila de tabla cada celda puede ser texto o un elemento.
const crearFila = (celdas) => {
  // Crea la fila; la clase fila-dato la identifica para la búsqueda
  const tr = document.createElement("tr");
  tr.className = "fila-dato";
  // Crea una celda por cada dato recibido
  celdas.forEach((celda) => {
    const td = document.createElement("td");
    // Un elemento botón, etiqueta se agrega tal cual, el texto va con textContent
    if (typeof celda === "object") { td.appendChild(celda); } else { td.textContent = celda; }
    tr.appendChild(td);
  });
  return tr;
};

// Crea la fila que se muestra cuando no hay datos.
const crearFilaVacia = (columnas, texto) => {
  const tr = document.createElement("tr");
  const td = crear("td", "", texto);
  // La celda ocupa todas las columnas de la tabla
  td.colSpan = columnas;
  tr.appendChild(td);
  return tr;
};

// Crea la etiqueta de color que muestra un estado.
const crearInsignia = (texto, tipo) => {
  return crear("span", `badge badge--dot badge--${tipo}`, texto);
};

// Crea un botón de tabla y le conecta su evento click.
const crearBoton = (texto, clases, alHacerClic) => {
  const boton = crear("button", `btn btn--sm ${clases}`, texto);
  // type=button evita que el botón envíe un formulario
  boton.type = "button";
  // Al hacer clic, ejecuta la función recibida
  boton.addEventListener("click", alHacerClic);
  return boton;
};

// Devuelve el color de la etiqueta según el estado.
const tipoInsignia = (estado) => {
  // Verde: estados buenos
  if (estado === "Registrado" || estado === "Activo" || estado === "Aprobada") { return "ok"; }
  // Rojo: rechazado
  if (estado === "Rechazada") { return "danger"; }
  // Amarillo: cualquier otro estado (pendiente, en revisión)
  return "warn";
};

// Lee del almacenamiento sin romper si el navegador lo bloquea.
const leerAlmacen = (almacen, clave) => {
  // try/catch por si el navegador bloquea el almacenamiento
  try { return almacen.getItem(clave); } catch (e) { return null; }
};

// Carga una lista desde localStorage o usa los datos iniciales.
const cargarDatos = (clave, datosIniciales) => {
  // Lee el texto guardado con esa clave
  const texto = leerAlmacen(window.localStorage, clave);
  if (texto) {
    try { return JSON.parse(texto); } catch (e) { return datosIniciales; }
  }
  return datosIniciales;
};

// Guarda una lista en localStorage.
const guardarDatos = (clave, datos) => {
  try { window.localStorage.setItem(clave, JSON.stringify(datos)); } catch (e) {  }
};

// Calcula el siguiente id disponible de una lista.
const siguienteId = (lista) => {
  // Busca el id más grande y devuelve el siguiente
  let mayor = 0;
  lista.forEach((el) => { if (el.id > mayor) { mayor = el.id; } });
  return mayor + 1;
};

// Busca un elemento de la lista por su id.
const buscarPorId = (lista, id) => {
  // Recorre la lista hasta encontrar el id
  for (let i = 0; i < lista.length; i++) {
    if (lista[i].id === id) { return lista[i]; }
  }
  return null;
};

// Devuelve el nombre de un proyecto a partir de su id.
const nombreProyecto = (id) => {
  const p = buscarPorId(proyectos, id);
  return p ? p.nombre : "(proyecto eliminado)";
};

const formatearFecha = (fecha) => {
  const partes = fecha.split("-");
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
};

// Devuelve la fecha de hoy en formato A-M-D.
const hoyISO = () => {
  // Fecha de hoy el mes empieza en 0 y por eso se suma 1
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
};

// Pasa a minúsculas y quita tildes para comparar textos en las búsquedas.
const normalizar = (texto) => {
  return String(texto).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
};

// Muestra u oculta un aviso esError lo pone en rojo.
const mostrarMensaje = (idElemento, texto, esError) => {
  const caja = $(idElemento);
  // Texto vacío oculta el aviso
  if (texto === "") {
    caja.style.display = "none";
    return;
  }
  caja.textContent = texto;
  // Rojo si es error, verde si no
  caja.classList.toggle("aviso--error", esError === true);
  caja.style.display = "block";
};

// Guarda el temporizador del aviso global para reiniciarlo.
let temporizadorGlobal = null;

// Muestra el aviso global y lo oculta solo a los 5 segundos.
const mostrarMensajeGlobal = (texto, esError) => {
  mostrarMensaje("msg-global", texto, esError);
  // Cancela el temporizador anterior para que el aviso nuevo dure sus 5 segundos
  clearTimeout(temporizadorGlobal);
  temporizadorGlobal = setTimeout(() => { mostrarMensaje("msg-global", ""); }, 5000);
};

// Llena un select con los nombres de los colaboradores.
const llenarColaboradores = (idSelect) => {
  const select = $(idSelect);
  // Vacía el select y agrega la opción inicial
  select.innerHTML = "";
  select.appendChild(crearOpcion("Seleccione...", ""));
  COLABORADORES.forEach((nombre) => { select.appendChild(crearOpcion(nombre, nombre)); });
};
