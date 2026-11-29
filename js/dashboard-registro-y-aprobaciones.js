
// Dashboard: registro diario y aprobación de vacaciones.

// El administrador ve todos los reportes; el colaborador solo los suyos.
const reportesVisibles = () => {
  // Sin sesión no hay reportes que mostrar
  if (sesion === null) { return []; }
  if (sesion.rol === "admin") { return reportes; }
  // Un colaborador solo ve los reportes con su nombre
  return reportes.filter((r) => r.colaborador === sesion.nombre);
};

// Ordena los reportes del más reciente al más antiguo.
const ordenarReportes = (lista) => {
  // slice() copia la lista para no alterar la original
  return lista.slice().sort((a, b) => {
    // Primero por fecha la más reciente arriba y si empatan por id
    if (a.fecha !== b.fecha) { return a.fecha < b.fecha ? 1 : -1; }
    return b.id - a.id;
  });
};

// Suma las horas de una lista de reportes
const sumarHoras = (lista) => {
  // Suma las horas de cada reporte
  let total = 0;
  lista.forEach((r) => { total += r.horas; });
  return total;
};

// Dibuja la tabla del registro diario y su resumen
const pintarDashboard = () => {
  // Cuerpo de la tabla del dashboard
  const cuerpo = $("tabla-dashboard");
  const lista = ordenarReportes(reportesVisibles());
  // Vacía la tabla antes de volver a dibujarla
  cuerpo.innerHTML = "";

  if (lista.length === 0) {
    cuerpo.appendChild(crearFilaVacia(4, "Aún no hay reportes registrados."));
  }
  // Una fila por cada reporte
  lista.forEach((r) => {
    cuerpo.appendChild(crearFila([r.colaborador, nombreProyecto(r.proyectoId), String(r.horas), crearInsignia(r.estado, tipoInsignia(r.estado))]));
  });

  $("resumen-dashboard").textContent = `${lista.length} reportes · ${sumarHoras(lista)} horas registradas`;
  // Dibuja también las solicitudes de vacaciones
  pintarAprobaciones();
};

// Aprueba o rechaza una solicitud de vacaciones
const resolverVacaciones = (id, aprobar) => {
  // Encuentra la solicitud que se aprobó o rechazó
  const solicitud = buscarPorId(vacaciones, id);
  if (solicitud === null) { return; }

  // Cambia el estado según el botón presionado
  if (aprobar) { solicitud.estado = "Aprobada"; } else { solicitud.estado = "Rechazada"; }
  // Guarda el cambio, dibuja de nuevo las tarjetas y avisa
  guardarDatos("rk_solicitudes", vacaciones);
  // Refresca todo para que también cambien la tabla de solicitudes, el calendario y los KPI
  refrescarTodo();
  mostrarMensajeGlobal(`Solicitud de ${solicitud.colaborador}: ${solicitud.estado.toLowerCase()}.`);
};

// Dibuja las solicitudes de vacaciones; solo el administrador ve Aprobar y Rechazar.
const pintarAprobaciones = () => {
  const contenedor = $("lista-aprobaciones");
  contenedor.innerHTML = "";
  // Administrador todas las solicitudes. Colaborador solo las suyas
  const lista = vacaciones.filter((v) => {
    return sesion !== null && (sesion.rol === "admin" || v.colaborador === sesion.nombre);
  });

  if (lista.length === 0) {
    contenedor.appendChild(crear("p", "text-muted", "No hay solicitudes de vacaciones."));
    return;
  }
  lista.forEach((v) => {
    // Una tarjeta por solicitud, con nombre, rango y estado
    const tarjeta = crear("article", "box box--soft mb-2");
    tarjeta.appendChild(crear("h3", "", v.colaborador));
    tarjeta.appendChild(crear("p", "text-muted", `${textoRangoSolicitud(v)} · ${diasHabiles(v.desde, v.hasta)} días · ${nombreProyecto(v.proyectoId)}`));
    tarjeta.appendChild(crearInsignia(v.estado, tipoInsignia(v.estado)));
    // Solo las solicitudes pendientes muestran botones
    if (v.estado === "Pendiente") {
      const acciones = crear("div", "contenedor-flex admin-only mt-3");
      acciones.appendChild(crearBoton("Aprobar", "btn--primary", () => { resolverVacaciones(v.id, true); }));
      acciones.appendChild(crearBoton("Rechazar", "btn--gray", () => { resolverVacaciones(v.id, false); }));
      tarjeta.appendChild(acciones);
    }
    contenedor.appendChild(tarjeta);
  });
};
