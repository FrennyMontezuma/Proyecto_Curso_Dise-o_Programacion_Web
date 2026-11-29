
// Asignación de personal a proyectos y carga por colaborador.

// Llena el select con los proyectos activos.
const llenarSelectProyectos = () => {
  const select = $("asignacion-proyecto");
  // Guarda lo elegido para no perderlo 
  const elegido = select.value;
  select.innerHTML = "";
  select.appendChild(crearOpcion("Seleccione...", ""));
  proyectos.forEach((p) => {
    if (p.estado === "Activo") { select.appendChild(crearOpcion(p.nombre, String(p.id))); }
  });
  select.value = elegido;
};

// Suma el porcentaje de dedicación que ya tiene un colaborador.
const totalDedicacion = (colaborador) => {
  let total = 0;
  // Suma la dedicación de las asignaciones de esa persona
  asignaciones.forEach((a) => { if (a.colaborador === colaborador) { total += a.dedicacion; } });
  return total;
};

// Dibuja la tabla de asignaciones.
const pintarAsignaciones = () => {
  const cuerpo = $("tabla-asignaciones");
  cuerpo.innerHTML = "";
  if (asignaciones.length === 0) {
    cuerpo.appendChild(crearFilaVacia(6, "No hay personal asignado."));
  }
  // Una fila por asignación, con su botón Quitar
  asignaciones.forEach((a) => {
    cuerpo.appendChild(crearFila([
      a.colaborador, nombreProyecto(a.proyectoId), a.rol, `${a.dedicacion} %`,
      `${formatearFecha(a.desde)} - ${formatearFecha(a.hasta)}`,
      crearBoton("Quitar", "btn--gray", () => { quitarAsignacion(a.id); })
    ]));
  });
  // Actualiza las barras de carga
  pintarCarga();
};

// Dibuja las barras de carga de cada colaborador.
const pintarCarga = () => {
  const contenedor = $("carga-colaboradores");
  contenedor.innerHTML = "";
  COLABORADORES.forEach((nombre) => {
    // Carga total de este colaborador
    const total = totalDedicacion(nombre);
    const fila = crear("div", "dist");
    const barra = crear("span", "dist__bar");
    const relleno = crear("span", "dist__fill");
    // El relleno de la barra no pasa de 100 %
    relleno.style.setProperty("--value", `${Math.min(total, 100)}%`);
    // Texto para lectores de pantalla
    barra.role = "img";
    barra.ariaLabel = `${nombre}: ${total} % de carga`;
    barra.appendChild(relleno);
    fila.appendChild(crear("span", "", `${nombre} (${total}%)`));
    fila.appendChild(barra);
    contenedor.appendChild(fila);
  });
};

// Valida dedicación, fechas, asignación repetida y que el total no pase de 100 %.
const guardarAsignacion = (evento) => {
  evento.preventDefault();
  // Lee los valores del formulario
  const colaborador = $("asignacion-colaborador").value;
  const proyectoId = Number($("asignacion-proyecto").value);
  const rol = $("asignacion-rol").value;
  const dedicacion = Number($("asignacion-dedicacion").value);
  const desde = $("asignacion-desde").value;
  const hasta = $("asignacion-hasta").value;

  // Validaciones: campos completos, dedicación, fechas, asignación repetida y maximo de 100 %
  if (colaborador === "" || proyectoId === 0 || rol === "" || desde === "" || hasta === "") {
    mostrarMensaje("msg-asignacion", "Complete todos los campos de la asignación.", true);
    return;
  }
  if (!(dedicacion >= 1 && dedicacion <= 100)) {
    mostrarMensaje("msg-asignacion", "La dedicación debe estar entre 1 y 100 %.", true);
    return;
  }
  if (hasta < desde) {
    mostrarMensaje("msg-asignacion", "La fecha final no puede ser anterior a la fecha de inicio.", true);
    return;
  }
  // Las fechas de la asignación deben estar dentro de las del proyecto
  const proyecto = buscarPorId(proyectos, proyectoId);
  if (desde < proyecto.inicio || hasta > proyecto.fin) {
    mostrarMensaje("msg-asignacion", `Las fechas deben estar dentro del rango del proyecto (${formatearFecha(proyecto.inicio)} - ${formatearFecha(proyecto.fin)}).`, true);
    return;
  }
  const repetido = asignaciones.some((a) => a.colaborador === colaborador && a.proyectoId === proyectoId);
  if (repetido) {
    mostrarMensaje("msg-asignacion", `${colaborador} ya está asignado a este proyecto.`, true);
    return;
  }
  // Lo que ya tiene asignado más lo nuevo no puede pasar de 100 %
  const actual = totalDedicacion(colaborador);
  if (actual + dedicacion > 100) {
    mostrarMensaje("msg-asignacion", `${colaborador} ya tiene ${actual} % asignado. Solo le quedan ${100 - actual} % disponibles.`, true);
    return;
  }

  // Si todo está bien, guarda la asignación
  asignaciones.push({ id: siguienteId(asignaciones), colaborador: colaborador, proyectoId: proyectoId, rol: rol, dedicacion: dedicacion, desde: desde, hasta: hasta });
  guardarDatos("rk_asignaciones", asignaciones);
  // Limpia el formulario y dibuja las listas
  $("form-asignacion").reset();
  refrescarTodo();
  mostrarMensaje("msg-asignacion", "Asignación guardada correctamente.");
};

// Elimina una asignación con confirmación.
const quitarAsignacion = (id) => {
  // Pide confirmación antes de quitar
  if (!confirm("¿Desea quitar esta asignación?")) { return; }
  // Se queda con todas las asignaciones menos la quitada
  asignaciones = asignaciones.filter((a) => a.id !== id);
  guardarDatos("rk_asignaciones", asignaciones);
  refrescarTodo();
  mostrarMensaje("msg-asignacion", "Asignación eliminada.");
};
