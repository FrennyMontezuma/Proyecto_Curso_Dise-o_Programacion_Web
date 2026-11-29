
// Solicitudes y reportes: aprobación de vacaciones (administrador) y métricas.

//  Solicitudes de vacaciones 

// Aprueba o rechaza; si está fuera de rango pide confirmación antes de aprobar
const decidirSolicitud = (id, aprobar) => {
  const v = buscarPorId(vacaciones, id);
  const resultado = evaluarSolicitud(v);
  if (aprobar && !resultado.dentro &&
      !confirm(`Esta solicitud está fuera de rango:\n${resultado.problemas.join("\n")}\n\n¿Desea aprobarla de todos modos?`)) {
    return;
  }
  if (!aprobar && !confirm(`¿Desea rechazar la solicitud de ${v.colaborador}?`)) { return; }
  resolverVacaciones(id, aprobar);
};

// Dibuja la tabla de solicitudes; los días y la validación se calculan con los feriados y períodos actuales
const pintarSolicitudes = () => {
  const cuerpo = $("tabla-solicitudes");
  cuerpo.innerHTML = "";
  if (vacaciones.length === 0) {
    cuerpo.appendChild(crearFilaVacia(7, "No hay solicitudes de vacaciones."));
  }
  vacaciones.forEach((v) => {
    const resultado = evaluarSolicitud(v);
    const validacion = crearInsignia(resultado.dentro ? "Dentro del rango" : "Fuera de rango", resultado.dentro ? "ok" : "danger");
    // Al pasar el mouse se ve por qué está fuera de rango
    if (!resultado.dentro) { validacion.title = resultado.problemas.join(" "); }

    // Solo las pendientes tienen botones
    let acciones = crear("span", "text-muted", "Gestionada");
    if (v.estado === "Pendiente") {
      acciones = crear("div", "contenedor-flex contenedor-flex--center");
      acciones.appendChild(crearBoton("Aprobar", "btn--primary", () => { decidirSolicitud(v.id, true); }));
      acciones.appendChild(crearBoton("Rechazar", "btn--gray", () => { decidirSolicitud(v.id, false); }));
    }
    const fila = crearFila([v.colaborador, textoRangoSolicitud(v), String(resultado.dias), nombreProyecto(v.proyectoId),
      validacion, crearInsignia(v.estado, tipoInsignia(v.estado)), acciones]);
    // El año completo queda en el title de la celda de fechas
    fila.children[1].title = `${formatearFecha(v.desde)} - ${formatearFecha(v.hasta)}`;
    cuerpo.appendChild(fila);
  });
};

//  Reportes y métricas 

// Llena el select de proyectos del filtro de métricas
const llenarProyectosMetricas = () => {
  const select = $("metricas-proyecto");
  const elegido = select.value;
  select.innerHTML = "";
  select.appendChild(crearOpcion("Todos los proyectos", ""));
  proyectos.forEach((p) => { select.appendChild(crearOpcion(p.nombre, String(p.id))); });
  select.value = elegido;
};

// Calcula los indicadores, el gráfico y la carga con los filtros elegidos
const actualizarMetricasReportes = (evento) => {
  const desdeBoton = evento !== undefined;
  if (desdeBoton) { evento.preventDefault(); }
  llenarProyectosMetricas();

  const desde = $("metricas-desde").value;
  const hasta = $("metricas-hasta").value;
  const proyectoFiltro = $("metricas-proyecto").value;

  if (desde !== "" && hasta !== "" && hasta < desde) {
    $("metricas-hasta").classList.add("is-invalid");
    mostrarMensaje("msg-metricas", "La fecha \"Hasta\" no puede ser anterior a \"Desde\".", true);
    return;
  }
  $("metricas-hasta").classList.remove("is-invalid");

  // Reportes dentro del rango y del proyecto elegidos
  const filtrados = reportes.filter((r) => {
    return (desde === "" || r.fecha >= desde) && (hasta === "" || r.fecha <= hasta) &&
           (proyectoFiltro === "" || String(r.proyectoId) === proyectoFiltro);
  });

  // Uso de recursos: promedio de dedicación asignada de los colaboradores
  let sumaDedicacion = 0;
  COLABORADORES.forEach((c) => { sumaDedicacion += totalDedicacion(c); });
  const usoRecursos = Math.min(100, Math.round(sumaDedicacion / COLABORADORES.length));
  // Productividad: porcentaje de reportes ya aprobados (Registrado)
  const aprobados = filtrados.filter((r) => r.estado === "Registrado").length;
  const productividad = filtrados.length > 0 ? Math.round((aprobados / filtrados.length) * 100) : 0;

  $("kpi-horas").textContent = `${sumarHoras(filtrados)} h`;
  $("kpi-recursos").textContent = `${usoRecursos} %`;
  $("kpi-productividad").textContent = `${productividad} %`;
  $("kpi-pendientes").textContent = String(vacaciones.filter((v) => v.estado === "Pendiente").length);

  pintarGraficoProyectos(filtrados, proyectoFiltro);
  pintarDistribucion();

  if (desdeBoton) {
    mostrarMensaje("msg-metricas", `Métricas generadas con ${filtrados.length} reportes.`);
  }
};

// Gráfico de barras: horas reales contra horas presupuestadas por proyecto
const pintarGraficoProyectos = (filtrados, proyectoFiltro) => {
  const grafico = $("grafico-proyectos");
  const etiquetas = $("grafico-etiquetas");
  grafico.innerHTML = "";
  etiquetas.innerHTML = "";
  proyectos.forEach((p) => {
    if (proyectoFiltro !== "" && String(p.id) !== proyectoFiltro) { return; }
    const reales = sumarHoras(filtrados.filter((r) => r.proyectoId === p.id));
    // La barra más alta del proyecto mide 100 %
    const maximo = Math.max(p.horas, reales, 1);
    const grupo = crear("div", "chart__group");
    const barras = crear("div", "chart__bars");
    const barraReal = crear("div", "chart__bar");
    barraReal.style.setProperty("--h", `${Math.round((reales / maximo) * 100)}%`);
    barraReal.title = `${p.nombre}: ${reales} h reales`;
    const barraPres = crear("div", "chart__bar chart__bar--alt");
    barraPres.style.setProperty("--h", `${Math.round((p.horas / maximo) * 100)}%`);
    barraPres.title = `${p.nombre}: ${p.horas} h presupuestadas`;
    barras.appendChild(barraReal);
    barras.appendChild(barraPres);
    grupo.appendChild(barras);
    grafico.appendChild(grupo);
    etiquetas.appendChild(crear("span", "", p.nombre));
  });
};

// Nombre corto para la barra
const nombreCorto = (nombre) => {
  const partes = nombre.split(" ");
  return partes.length > 1 ? `${partes[0]} ${partes[1].charAt(0)}.` : nombre;
};

// Barras de carga por colaborador
const pintarDistribucion = () => {
  const contenedor = $("distribucion-reportes");
  contenedor.innerHTML = "";
  COLABORADORES.forEach((nombre) => {
    const carga = totalDedicacion(nombre);
    const fila = crear("div", "dist");
    const barra = crear("span", "dist__bar");
    const relleno = crear("span", "dist__fill");
    relleno.style.setProperty("--value", `${Math.min(carga, 100)}%`);
    barra.role = "img";
    barra.ariaLabel = `${nombre}: ${carga} % de carga`;
    barra.appendChild(relleno);
    barra.title = `${nombre}: ${carga} %`;
    fila.appendChild(crear("span", "", nombreCorto(nombre)));
    fila.appendChild(barra);
    contenedor.appendChild(fila);
  });
};
