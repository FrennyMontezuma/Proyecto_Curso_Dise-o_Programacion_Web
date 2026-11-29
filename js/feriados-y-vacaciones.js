
// Feriados y vacaciones

// Lista de feriados se guarda en localStorage
let feriados = cargarDatos("rk_feriados", [
  { id: 1, fecha: "2026-01-01", nombre: "Año Nuevo", tipo: "nacional", anual: true },
  { id: 2, fecha: "2026-05-01", nombre: "Día del Trabajador", tipo: "nacional", anual: true },
  { id: 3, fecha: "2026-12-25", nombre: "Navidad", tipo: "nacional", anual: true }
]);

// Lista de períodos en los que se pueden pedir vacaciones
let periodosVacaciones = cargarDatos("rk_periodos", [
  { id: 1, nombre: "Medio año", desde: "2026-07-01", hasta: "2026-07-15", maxDias: 5, anticipacion: 7 },
  { id: 2, nombre: "Fin de año", desde: "2026-12-21", hasta: "2026-12-31", maxDias: 8, anticipacion: 15 }
]);

// Mes y año que muestra el calendario 
let calendarioAnio = 2026;
let calendarioMes = 11;

const MESES_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

// Herramientas de fechas 

// Convierte "AAAA-MM-DD" en una fecha 
const aFecha = (fechaISO) => {
  const partes = fechaISO.split("-");
  return new Date(Date.UTC(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2])));
};

// Convierte una fecha de vuelta a "AAAA-MM-DD"
const aISO = (fecha) => fecha.toISOString().slice(0, 10);

// Días de diferencia entre dos fechas ISO 
const diasEntre = (desde, hasta) => Math.round((aFecha(hasta) - aFecha(desde)) / 86400000);

// Revisa si una fecha es feriado 
const buscarFeriado = (fechaISO) => {
  const mesDia = fechaISO.slice(5);
  for (let i = 0; i < feriados.length; i++) {
    const f = feriados[i];
    if (f.fecha === fechaISO || (f.anual && f.fecha.slice(5) === mesDia)) { return f; }
  }
  return null;
};

// Revisa si una fecha cae dentro de algún período permitido
const esFechaEnPeriodo = (fechaISO) => {
  return periodosVacaciones.some((p) => fechaISO >= p.desde && fechaISO <= p.hasta);
};

// Cuenta los días hábiles de un rango
const diasHabiles = (desde, hasta) => {
  let total = 0;
  const dia = aFecha(desde);
  const fin = aFecha(hasta);
  while (dia <= fin) {
    const semana = dia.getUTCDay(); // 0 = domingo, 6 = sábado
    if (semana !== 0 && semana !== 6 && buscarFeriado(aISO(dia)) === null) { total++; }
    dia.setUTCDate(dia.getUTCDate() + 1);
  }
  return total;
};

// Texto del rango de una solicitud como en el wireframe, por ejemplo "21/12 - 24/12"
const textoRangoSolicitud = (s) => `${formatearFecha(s.desde).slice(0, 5)} - ${formatearFecha(s.hasta).slice(0, 5)}`;

// Revisa una solicitud contra las reglas del período: rango, máximo de días y anticipación.
// Se calcula cada vez, así si el administrador cambia un período o un feriado la validación se actualiza sola.
const evaluarSolicitud = (s) => {
  const dias = diasHabiles(s.desde, s.hasta);
  const problemas = [];
  // El rango completo tiene que estar dentro de un mismo período
  const periodo = periodosVacaciones.find((p) => s.desde >= p.desde && s.hasta <= p.hasta) || null;
  if (periodo === null) {
    problemas.push("Las fechas no están dentro de un período de vacaciones permitido.");
  } else {
    if (dias > periodo.maxDias) {
      problemas.push(`Pide ${dias} días y "${periodo.nombre}" permite máximo ${periodo.maxDias}.`);
    }
    // La anticipación se cuenta desde el día en que se hizo la solicitud
    const anticipacion = diasEntre(s.creada, s.desde);
    if (anticipacion < periodo.anticipacion) {
      problemas.push(`Se pidió con ${anticipacion} días de anticipación y el período exige ${periodo.anticipacion}.`);
    }
  }
  return { dias: dias, periodo: periodo, problemas: problemas, dentro: problemas.length === 0 };
};

// Calendario 

// Dibuja el mes con los feriados y los períodos permitidos
const pintarCalendario = () => {
  $("titulo-calendario").textContent = `Calendario ${MESES_ES[calendarioMes]} ${calendarioAnio}`;
  const cuerpo = $("cuerpo-calendario");
  cuerpo.innerHTML = "";

  const diasMes = new Date(calendarioAnio, calendarioMes + 1, 0).getDate();
  const espaciosAntes = (new Date(calendarioAnio, calendarioMes, 1).getDay() + 6) % 7;

  let fila = crear("tr");
  for (let i = 0; i < espaciosAntes; i++) { fila.appendChild(crear("td")); }

  for (let dia = 1; dia <= diasMes; dia++) {
    if (fila.children.length === 7) {
      cuerpo.appendChild(fila);
      fila = crear("tr");
    }
    const fechaISO = `${calendarioAnio}-${String(calendarioMes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
    const celda = crear("td", "", String(dia));
    const feriado = buscarFeriado(fechaISO);
   
    if (feriado !== null) {
      celda.classList.add("feriado");
      celda.title = feriado.nombre;
    } else if (esFechaEnPeriodo(fechaISO)) {
      celda.classList.add("vacaciones");
      celda.title = "Período de vacaciones permitido";
    }
    fila.appendChild(celda);
  }
  // Completa la última semana con celdas vacías
  while (fila.children.length < 7) { fila.appendChild(crear("td")); }
  cuerpo.appendChild(fila);
};

// Cambia de mes 
const cambiarMesCalendario = (cambio) => {
  calendarioMes += cambio;
  if (calendarioMes < 0) { calendarioMes = 11; calendarioAnio--; }
  if (calendarioMes > 11) { calendarioMes = 0; calendarioAnio++; }
  pintarCalendario();
};

//  Tablas de feriados y períodos 

// Botón con aspecto de enlace, como los "Editar Eliminar" del wireframe
const crearEnlaceAccion = (texto, alHacerClic) => {
  const boton = crear("button", "enlace-accion", texto);
  boton.type = "button";
  boton.addEventListener("click", alHacerClic);
  return boton;
};

// Enlaces Editar y Eliminar de una fila, la celda solo la ve el administrador
const crearFilaConAcciones = (celdas, alEditar, alEliminar) => {
  const acciones = crear("span");
  acciones.appendChild(crearEnlaceAccion("Editar", alEditar));
  acciones.appendChild(crearEnlaceAccion("Eliminar", alEliminar));
  const fila = crearFila(celdas.concat([acciones]));
  fila.lastElementChild.classList.add("admin-only");
  return fila;
};

// Dibuja las tablas y el calendario de esta pantalla
const pintarFeriadosYPeriodos = () => {
  const tablaFeriados = $("tabla-feriados");
  tablaFeriados.innerHTML = "";
  if (feriados.length === 0) { tablaFeriados.appendChild(crearFilaVacia(4, "No hay feriados registrados.")); }
  // Ordena por mes y día
  feriados.slice().sort((a, b) => (a.fecha.slice(5) < b.fecha.slice(5) ? -1 : 1)).forEach((f) => {
    const fecha = f.anual ? `${f.fecha.slice(8, 10)}/${f.fecha.slice(5, 7)} (cada año)` : formatearFecha(f.fecha);
    const tipo = f.tipo === "nacional" ? "Nacional" : "Empresa";
    tablaFeriados.appendChild(crearFilaConAcciones([fecha, f.nombre, tipo],
      () => { editarFeriado(f.id); }, () => { eliminarFeriado(f.id); }));
  });

  const tablaPeriodos = $("tabla-periodos");
  tablaPeriodos.innerHTML = "";
  if (periodosVacaciones.length === 0) { tablaPeriodos.appendChild(crearFilaVacia(4, "No hay períodos registrados.")); }
  periodosVacaciones.slice().sort((a, b) => (a.desde < b.desde ? -1 : 1)).forEach((p) => {
    tablaPeriodos.appendChild(crearFilaConAcciones(
      [p.nombre, `${formatearFecha(p.desde)} - ${formatearFecha(p.hasta)}`, String(p.maxDias)],
      () => { editarPeriodo(p.id); }, () => { eliminarPeriodo(p.id); }));
  });

  pintarCalendario();
};

//  Formulario de feriados (administrador) 

const reglasFeriado = {
  "feriado-nombre": (valor) => {
    if (valor.trim().length < 3) { return "Escriba el nombre del feriado (mínimo 3 caracteres)."; }
    return "";
  },
  "feriado-fecha": (valor) => {
    if (valor === "") { return "Seleccione la fecha del feriado."; }
    // No permite dos feriados el mismo día 
    const id = $("feriado-id").value;
    const anual = $("feriado-anual").checked;
    const choque = feriados.find((f) => String(f.id) !== id &&
      (f.fecha === valor || ((f.anual || anual) && f.fecha.slice(5) === valor.slice(5))));
    if (choque) { return `Ya existe un feriado ese día: ${choque.nombre}.`; }
    return "";
  }
};

// Deja el formulario de feriado en modo "nuevo"
const limpiarFormFeriado = () => {
  $("form-feriado").reset();
  limpiarErrores($("form-feriado"));
  $("feriado-id").value = "";
  $("titulo-form-feriado").textContent = "Nuevo día feriado";
  $("btn-guardar-feriado").textContent = "Guardar feriado";
};

// Valida y crea o actualiza un feriado
const guardarFeriado = (evento) => {
  evento.preventDefault();
  mostrarMensaje("msg-feriado", "");
  if (!validarCampos(reglasFeriado)) { return; }

  const id = $("feriado-id").value;
  const datos = {
    nombre: $("feriado-nombre").value.trim(),
    fecha: $("feriado-fecha").value,
    tipo: $("feriado-tipo").value,
    anual: $("feriado-anual").checked
  };

  // Sin id crea el feriado. Con id actualiza el existente
  let mensaje = "";
  if (id === "") {
    datos.id = siguienteId(feriados);
    feriados.push(datos);
    mensaje = `Feriado "${datos.nombre}" guardado correctamente.`;
  } else {
    Object.assign(buscarPorId(feriados, Number(id)), datos);
    mensaje = `Feriado "${datos.nombre}" actualizado correctamente.`;
  }
  guardarDatos("rk_feriados", feriados);
  limpiarFormFeriado();
  refrescarTodo();
  mostrarMensaje("msg-feriado", mensaje);
};

// Carga un feriado en el formulario para editarlo
const editarFeriado = (id) => {
  const f = buscarPorId(feriados, id);
  limpiarErrores($("form-feriado"));
  $("feriado-id").value = f.id;
  $("feriado-nombre").value = f.nombre;
  $("feriado-fecha").value = f.fecha;
  $("feriado-tipo").value = f.tipo;
  $("feriado-anual").checked = f.anual;
  $("titulo-form-feriado").textContent = "Editar feriado";
  $("btn-guardar-feriado").textContent = "Actualizar feriado";
  mostrarMensaje("msg-feriado", "");
  $("feriado-nombre").focus();
};

// Elimina un feriado con confirmación
const eliminarFeriado = (id) => {
  const f = buscarPorId(feriados, id);
  if (!confirm(`¿Desea eliminar el feriado "${f.nombre}"?`)) { return; }
  feriados = feriados.filter((x) => x.id !== id);
  guardarDatos("rk_feriados", feriados);
  limpiarFormFeriado();
  refrescarTodo();
  mostrarMensaje("msg-feriado", "Feriado eliminado.");
};

//  Formulario de períodos (administrador)

const reglasPeriodo = {
  "periodo-nombre": (valor) => {
    const nombre = valor.trim();
    if (nombre.length < 3) { return "Escriba el nombre del período (mínimo 3 caracteres)."; }
    const id = $("periodo-id").value;
    if (periodosVacaciones.some((p) => String(p.id) !== id && normalizar(p.nombre) === normalizar(nombre))) {
      return "Ya existe un período con ese nombre.";
    }
    return "";
  },
  "periodo-desde": (valor) => {
    if (valor === "") { return "Seleccione la fecha de inicio."; }
    return "";
  },
  "periodo-hasta": (valor) => {
    const desde = $("periodo-desde").value;
    if (valor === "") { return "Seleccione la fecha final."; }
    if (desde !== "" && valor < desde) { return "La fecha final no puede ser anterior a la de inicio."; }
    const id = $("periodo-id").value;
    const choque = periodosVacaciones.find((p) => String(p.id) !== id && desde <= p.hasta && valor >= p.desde);
    if (desde !== "" && choque) { return `Se cruza con el período "${choque.nombre}".`; }
    return "";
  },
  "periodo-max": (valor) => {
    const max = Number(valor);
    if (valor.trim() === "" || !Number.isInteger(max) || max < 1) { return "Ingrese un número entero mayor a 0."; }
    const desde = $("periodo-desde").value;
    const hasta = $("periodo-hasta").value;
    if (desde !== "" && hasta >= desde) {
      const habiles = diasHabiles(desde, hasta);
      if (max > habiles) { return `El período solo tiene ${habiles} días hábiles.`; }
    }
    return "";
  },
  "periodo-anticipacion": (valor) => {
    if (valor.trim() === "") { return ""; }
    const dias = Number(valor);
    if (!Number.isInteger(dias) || dias < 0 || dias > 365) { return "Debe ser un número entero entre 0 y 365."; }
    return "";
  }
};

// Deja el formulario de período en modo "nuevo"
const limpiarFormPeriodo = () => {
  $("form-periodo").reset();
  limpiarErrores($("form-periodo"));
  $("periodo-id").value = "";
  $("titulo-form-periodo").textContent = "Nuevo período de vacaciones";
  $("btn-guardar-periodo").textContent = "Guardar período";
};

// Valida y crea o actualiza un período
const guardarPeriodo = (evento) => {
  evento.preventDefault();
  mostrarMensaje("msg-periodo", "");
  if (!validarCampos(reglasPeriodo)) { return; }

  const id = $("periodo-id").value;
  const datos = {
    nombre: $("periodo-nombre").value.trim(),
    desde: $("periodo-desde").value,
    hasta: $("periodo-hasta").value,
    maxDias: Number($("periodo-max").value),
    anticipacion: Number($("periodo-anticipacion").value) // vacío se convierte en 0
  };

  let mensaje = "";
  if (id === "") {
    datos.id = siguienteId(periodosVacaciones);
    periodosVacaciones.push(datos);
    mensaje = `Período "${datos.nombre}" guardado correctamente.`;
  } else {
    Object.assign(buscarPorId(periodosVacaciones, Number(id)), datos);
    mensaje = `Período "${datos.nombre}" actualizado correctamente.`;
  }
  guardarDatos("rk_periodos", periodosVacaciones);
  limpiarFormPeriodo();
  refrescarTodo();
  mostrarMensaje("msg-periodo", mensaje);
};

// Carga un período en el formulario para editarlo
const editarPeriodo = (id) => {
  const p = buscarPorId(periodosVacaciones, id);
  limpiarErrores($("form-periodo"));
  $("periodo-id").value = p.id;
  $("periodo-nombre").value = p.nombre;
  $("periodo-desde").value = p.desde;
  $("periodo-hasta").value = p.hasta;
  $("periodo-max").value = p.maxDias;
  $("periodo-anticipacion").value = p.anticipacion;
  $("titulo-form-periodo").textContent = "Editar período";
  $("btn-guardar-periodo").textContent = "Actualizar período";
  mostrarMensaje("msg-periodo", "");
  $("periodo-nombre").focus();
};

// Elimina un período con confirmación
const eliminarPeriodo = (id) => {
  const p = buscarPorId(periodosVacaciones, id);
  if (!confirm(`¿Desea eliminar el período "${p.nombre}"?`)) { return; }
  periodosVacaciones = periodosVacaciones.filter((x) => x.id !== id);
  guardarDatos("rk_periodos", periodosVacaciones);
  limpiarFormPeriodo();
  refrescarTodo();
  mostrarMensaje("msg-periodo", "Período eliminado.");
};

