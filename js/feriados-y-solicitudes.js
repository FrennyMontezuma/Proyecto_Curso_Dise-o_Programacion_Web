// Feriados, períodos de vacaciones, solicitudes y métricas de reportes.

// Datos iniciales persistentes para feriados y períodos de vacaciones.
let feriados = cargarDatos("rk_feriados", [
  { id: 1, fecha: "2026-01-01", nombre: "Año Nuevo", tipo: "nacional", anual: true },
  { id: 2, fecha: "2026-05-01", nombre: "Día del Trabajador", tipo: "nacional", anual: true },
  { id: 3, fecha: "2026-12-25", nombre: "Navidad", tipo: "nacional", anual: true }
]);

let periodosVacaciones = cargarDatos("rk_periodos", [
  { id: 1, nombre: "Medio año", desde: "2026-07-01", hasta: "2026-07-15", maxDias: 5, anticipacion: 7 },
  { id: 2, nombre: "Fin de año", desde: "2026-12-21", hasta: "2026-12-31", maxDias: 8, anticipacion: 15 }
]);

// Mes y año visibles en el calendario (inicia en diciembre 2026).
let calendarioAnio = 2026;
let calendarioMes = 11; // 0 = enero, 11 = diciembre

const MESES_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

// Verifica si una fecha ISO (AAAA-MM-DD) cae dentro de algún período permitido.
const esFechaEnPeriodo = (fechaISO) => {
  return periodosVacaciones.some((p) => fechaISO >= p.desde && fechaISO <= p.hasta);
};

// Verifica si una fecha ISO es feriado (exacto o anual por mes-día).
const esFechaFeriado = (fechaISO) => {
  const mesDia = fechaISO.slice(5);
  return feriados.some((f) => f.fecha === fechaISO || (f.anual && f.fecha.slice(5) === mesDia));
};

// Dibuja el calendario mensual con feriados y períodos resaltados.
const pintarCalendario = () => {
  const titulo = $("titulo-calendario");
  const cuerpo = $("cuerpo-calendario");
  if (!titulo || !cuerpo) { return; }

  titulo.textContent = `Calendario ${MESES_ES[calendarioMes]} ${calendarioAnio}`;
  cuerpo.innerHTML = "";

  const primerDia = new Date(calendarioAnio, calendarioMes, 1);
  const diasMes = new Date(calendarioAnio, calendarioMes + 1, 0).getDate();
  // Convierte domingo (0) en 6 para iniciar semana en lunes (0).
  const offset = (primerDia.getDay() + 6) % 7;

  let tr = document.createElement("tr");
  for (let i = 0; i < offset; i++) {
    tr.appendChild(document.createElement("td"));
  }

  for (let dia = 1; dia <= diasMes; dia++) {
    if ((offset + dia - 1) % 7 === 0 && dia !== 1) {
      cuerpo.appendChild(tr);
      tr = document.createElement("tr");
    }
    const td = crear("td", "", String(dia));
    const fechaISO = `${calendarioAnio}-${String(calendarioMes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

    if (esFechaFeriado(fechaISO)) {
      td.classList.add("feriado");
    } else if (esFechaEnPeriodo(fechaISO)) {
      td.classList.add("vacaciones");
    }
    tr.appendChild(td);
  }

  while (tr.children.length < 7) {
    tr.appendChild(document.createElement("td"));
  }
  cuerpo.appendChild(tr);
};

// Cambia el mes del calendario (-1 anterior, +1 siguiente).
const cambiarMesCalendario = (delta) => {
  calendarioMes += delta;
  if (calendarioMes < 0) {
    calendarioMes = 11;
    calendarioAnio--;
  } else if (calendarioMes > 11) {
    calendarioMes = 0;
    calendarioAnio++;
  }
  pintarCalendario();
};

// Dibuja las tablas de feriados y períodos registrados.
const pintarFeriadosYPeriodos = () => {
  const tablaFeriados = $("tabla-feriados");
  const tablaPeriodos = $("tabla-periodos");
  if (!tablaFeriados || !tablaPeriodos) { return; }

  tablaFeriados.innerHTML = "";
  if (feriados.length === 0) {
    tablaFeriados.appendChild(crearFilaVacia(4, "No hay feriados registrados."));
  } else {
    feriados.forEach((f) => {
      const acciones = crear("div", "contenedor-flex admin-only");
      acciones.appendChild(crearBoton("Editar", "btn--gray", () => { editarFeriado(f.id); }));
      acciones.appendChild(crearBoton("Eliminar", "btn--gray", () => { eliminarFeriado(f.id); }));
      const tipoTexto = f.tipo === "nacional" ? "Nacional" : "Empresa";
      const fechaTexto = f.anual ? `${f.fecha.slice(8, 10)}/${f.fecha.slice(5, 7)} (Anual)` : formatearFecha(f.fecha);
      tablaFeriados.appendChild(crearFila([fechaTexto, f.nombre, tipoTexto, acciones]));
    });
  }

  tablaPeriodos.innerHTML = "";
  if (periodosVacaciones.length === 0) {
    tablaPeriodos.appendChild(crearFilaVacia(4, "No hay períodos registrados."));
  } else {
    periodosVacaciones.forEach((p) => {
      const acciones = crear("div", "contenedor-flex admin-only");
      acciones.appendChild(crearBoton("Editar", "btn--gray", () => { editarPeriodo(p.id); }));
      acciones.appendChild(crearBoton("Eliminar", "btn--gray", () => { eliminarPeriodo(p.id); }));
      tablaPeriodos.appendChild(crearFila([
        p.nombre,
        `${formatearFecha(p.desde)} - ${formatearFecha(p.hasta)}`,
        String(p.maxDias),
        acciones
      ]));
    });
  }

  pintarCalendario();
};

// Guarda o actualiza un día feriado.
const guardarFeriado = (evento) => {
  evento.preventDefault();
  const id = $("feriado-id").value;
  const nombre = $("feriado-nombre").value.trim();
  const fecha = $("feriado-fecha").value;
  const tipo = $("feriado-tipo").value;
  const anual = $("feriado-anual").checked;

  if (nombre === "" || fecha === "") {
    mostrarMensaje("msg-feriado", "Complete el nombre y la fecha del feriado.", true);
    return;
  }

  if (id === "") {
    feriados.push({ id: siguienteId(feriados), fecha: fecha, nombre: nombre, tipo: tipo, anual: anual });
    mostrarMensaje("msg-feriado", "Día feriado guardado correctamente.");
  } else {
    const f = buscarPorId(feriados, Number(id));
    if (f) {
      f.nombre = nombre;
      f.fecha = fecha;
      f.tipo = tipo;
      f.anual = anual;
    }
    mostrarMensaje("msg-feriado", "Día feriado actualizado correctamente.");
  }

  guardarDatos("rk_feriados", feriados);
  $("form-feriado").reset();
  $("feriado-id").value = "";
  pintarFeriadosYPeriodos();
};

const editarFeriado = (id) => {
  const f = buscarPorId(feriados, id);
  if (!f) { return; }
  $("feriado-id").value = f.id;
  $("feriado-nombre").value = f.nombre;
  $("feriado-fecha").value = f.fecha;
  $("feriado-tipo").value = f.tipo;
  $("feriado-anual").checked = Boolean(f.anual);
  $("feriado-nombre").focus();
};

const eliminarFeriado = (id) => {
  if (!confirm("¿Desea eliminar este día feriado?")) { return; }
  feriados = feriados.filter((f) => f.id !== id);
  guardarDatos("rk_feriados", feriados);
  pintarFeriadosYPeriodos();
  mostrarMensaje("msg-feriado", "Feriado eliminado.");
};

// Guarda o actualiza un período de vacaciones.
const guardarPeriodo = (evento) => {
  evento.preventDefault();
  const id = $("periodo-id").value;
  const nombre = $("periodo-nombre").value.trim();
  const desde = $("periodo-desde").value;
  const hasta = $("periodo-hasta").value;
  const maxDias = Number($("periodo-max").value);
  const anticipacion = Number($("periodo-anticipacion").value);

  if (nombre === "" || desde === "" || hasta === "") {
    mostrarMensaje("msg-periodo", "Complete el nombre y el rango de fechas del período.", true);
    return;
  }
  if (hasta < desde) {
    mostrarMensaje("msg-periodo", "La fecha final no puede ser anterior a la fecha inicial.", true);
    return;
  }
  if (!(maxDias > 0)) {
    mostrarMensaje("msg-periodo", "El máximo de días vacacionales debe ser mayor a 0.", true);
    return;
  }

  if (id === "") {
    periodosVacaciones.push({
      id: siguienteId(periodosVacaciones),
      nombre: nombre,
      desde: desde,
      hasta: hasta,
      maxDias: maxDias,
      anticipacion: anticipacion >= 0 ? anticipacion : 0
    });
    mostrarMensaje("msg-periodo", "Período de vacaciones guardado correctamente.");
  } else {
    const p = buscarPorId(periodosVacaciones, Number(id));
    if (p) {
      p.nombre = nombre;
      p.desde = desde;
      p.hasta = hasta;
      p.maxDias = maxDias;
      p.anticipacion = anticipacion >= 0 ? anticipacion : 0;
    }
    mostrarMensaje("msg-periodo", "Período actualizado correctamente.");
  }

  guardarDatos("rk_periodos", periodosVacaciones);
  $("form-periodo").reset();
  $("periodo-id").value = "";
  pintarFeriadosYPeriodos();
};

const editarPeriodo = (id) => {
  const p = buscarPorId(periodosVacaciones, id);
  if (!p) { return; }
  $("periodo-id").value = p.id;
  $("periodo-nombre").value = p.nombre;
  $("periodo-desde").value = p.desde;
  $("periodo-hasta").value = p.hasta;
  $("periodo-max").value = p.maxDias;
  $("periodo-anticipacion").value = p.anticipacion;
  $("periodo-nombre").focus();
};

const eliminarPeriodo = (id) => {
  if (!confirm("¿Desea eliminar este período de vacaciones?")) { return; }
  periodosVacaciones = periodosVacaciones.filter((p) => p.id !== id);
  guardarDatos("rk_periodos", periodosVacaciones);
  pintarFeriadosYPeriodos();
  mostrarMensaje("msg-periodo", "Período eliminado.");
};

// Dibuja la tabla de solicitudes de vacaciones en la vista #solicitudes.
const pintarSolicitudes = () => {
  const cuerpo = $("tabla-solicitudes");
  if (!cuerpo) { return; }
  cuerpo.innerHTML = "";

  if (vacaciones.length === 0) {
    cuerpo.appendChild(crearFilaVacia(7, "No hay solicitudes de vacaciones registradas."));
    return;
  }

  vacaciones.forEach((v) => {
    const validacionTexto = v.validacion || "Dentro del rango";
    const badgeValidacion = crearInsignia(
      validacionTexto,
      validacionTexto === "Fuera de rango" ? "danger" : "ok"
    );
    const badgeEstado = crearInsignia(v.estado, tipoInsignia(v.estado));

    const acciones = crear("div", "contenedor-flex");
    if (v.estado === "Pendiente") {
      acciones.appendChild(crearBoton("Aprobar", "btn--primary", () => {
        resolverVacaciones(v.id, true);
        refrescarTodo();
      }));
      acciones.appendChild(crearBoton("Rechazar", "btn--gray", () => {
        resolverVacaciones(v.id, false);
        refrescarTodo();
      }));
    } else {
      acciones.appendChild(crear("span", "text-muted", "Gestionada"));
    }

    cuerpo.appendChild(crearFila([
      v.colaborador,
      v.rango,
      String(v.dias),
      v.proyecto,
      badgeValidacion,
      badgeEstado,
      acciones
    ]));
  });
};

// Llena el filtro de proyectos en la sección de reportes y actualiza KPIs y gráficos.
const actualizarMetricasReportes = (evento) => {
  if (evento) { evento.preventDefault(); }

  const selectProyecto = $("metricas-proyecto");
  if (selectProyecto) {
    const elegido = selectProyecto.value;
    selectProyecto.innerHTML = "";
    selectProyecto.appendChild(crearOpcion("Todos los proyectos", ""));
    proyectos.forEach((p) => { selectProyecto.appendChild(crearOpcion(p.nombre, String(p.id))); });
    selectProyecto.value = elegido;
  }

  const desde = $("metricas-desde") ? $("metricas-desde").value : "";
  const hasta = $("metricas-hasta") ? $("metricas-hasta").value : "";
  const proyectoFiltro = selectProyecto ? selectProyecto.value : "";

  if (desde !== "" && hasta !== "" && hasta < desde) {
    mostrarMensajeGlobal("En reportes, la fecha 'Hasta' no puede ser anterior a 'Desde'.", true);
    return;
  }

  const reportesFiltrados = reportes.filter((r) => {
    const okDesde = desde === "" || r.fecha >= desde;
    const okHasta = hasta === "" || r.fecha <= hasta;
    const okProy = proyectoFiltro === "" || String(r.proyectoId) === proyectoFiltro;
    return okDesde && okHasta && okProy;
  });

  const horasReg = sumarHoras(reportesFiltrados);
  const pendientes = vacaciones.filter((v) => v.estado === "Pendiente").length;

  // Calcula uso promedio de recursos según asignaciones actuales.
  let sumaDedicacion = 0;
  COLABORADORES.forEach((c) => { sumaDedicacion += totalDedicacion(c); });
  const usoRecursos = COLABORADORES.length > 0 ? Math.min(100, Math.round(sumaDedicacion / COLABORADORES.length)) : 0;

  // Productividad: porcentaje de reportes aprobados ("Registrado") sobre el total filtrado.
  const aprobados = reportesFiltrados.filter((r) => r.estado === "Registrado").length;
  const productividad = reportesFiltrados.length > 0 ? Math.round((aprobados / reportesFiltrados.length) * 100) : 0;

  if ($("kpi-horas")) { $("kpi-horas").textContent = `${horasReg} h`; }
  if ($("kpi-recursos")) { $("kpi-recursos").textContent = `${usoRecursos} %`; }
  if ($("kpi-productividad")) { $("kpi-productividad").textContent = `${productividad} %`; }
  if ($("kpi-pendientes")) { $("kpi-pendientes").textContent = String(pendientes); }

  // Actualiza barras comparativas por proyecto (horas reales vs presupuestadas).
  const grafico = $("grafico-proyectos");
  const etiquetas = $("grafico-etiquetas");
  if (grafico && etiquetas) {
    grafico.innerHTML = "";
    etiquetas.innerHTML = "";
    proyectos.forEach((p) => {
      const reales = sumarHoras(reportesFiltrados.filter((r) => r.proyectoId === p.id));
      const maxRef = Math.max(p.horas, reales, 1);
      const hReal = Math.min(100, Math.round((reales / maxRef) * 100));
      const hPres = Math.min(100, Math.round((p.horas / maxRef) * 100));

      const grupo = crear("div", "chart__group");
      const barras = crear("div", "chart__bars");
      const bReal = crear("div", "chart__bar");
      bReal.style.setProperty("--h", `${hReal}%`);
      bReal.title = `${p.nombre}: ${reales} h reales`;

      const bPres = crear("div", "chart__bar chart__bar--alt");
      bPres.style.setProperty("--h", `${hPres}%`);
      bPres.title = `${p.nombre}: ${p.horas} h presupuestadas`;

      barras.appendChild(bReal);
      barras.appendChild(bPres);
      grupo.appendChild(barras);
      grafico.appendChild(grupo);

      etiquetas.appendChild(crear("span", "", p.nombre.split(" ")[0]));
    });
  }

  // Actualiza distribución de carga por colaborador en reportes.
  const distContenedor = $("distribucion-reportes");
  if (distContenedor) {
    distContenedor.innerHTML = "";
    COLABORADORES.forEach((nombre) => {
      const carga = totalDedicacion(nombre);
      const fila = crear("div", "dist");
      const barra = crear("span", "dist__bar");
      const relleno = crear("span", "dist__fill");
      relleno.style.setProperty("--value", `${Math.min(carga, 100)}%`);
      barra.appendChild(relleno);
      fila.appendChild(crear("span", "", `${nombre} (${carga}%)`));
      fila.appendChild(barra);
      distContenedor.appendChild(fila);
    });
  }
};