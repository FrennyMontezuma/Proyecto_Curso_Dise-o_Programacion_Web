
// Reporte diario de labores crear, leer, editar, eliminar y filtrar

// Reglas de validación del formulario de reportes
const reglasReporte = {
  // Cada regla recibe el valor del campo y devuelve el error o ""
  "reporte-fecha": (valor) => {
    if (valor === "") { return "Seleccione la fecha de la labor."; }
    if (valor > hoyISO()) { return "La fecha no puede ser futura."; }
    return "";
  },
  "reporte-colaborador": (valor) => {
    if (valor === "") { return "Seleccione el colaborador."; }
    return "";
  },
  "reporte-proyecto": (valor) => {
    if (valor === "") { return "Seleccione el proyecto."; }
    return "";
  },
  "reporte-horas": (valor) => {
    if (valor.trim() === "") { return "Ingrese las horas trabajadas."; }
    // Convierte el texto a número
    const horas = Number(valor);
    if (Number.isNaN(horas)) { return "Las horas deben ser un número."; }
    if (horas <= 0 || horas > HORAS_MAX_DIA) { return `Las horas deben estar entre 0.5 y ${HORAS_MAX_DIA}.`; }
    // Si al duplicar no da entero, no es múltiplo de 0.5
    if (!Number.isInteger(horas * 2)) { return "Use medias horas (por ejemplo 2 o 2.5)."; }
    return "";
  },
  "reporte-descripcion": (valor) => {
    // Largo de la descripción sin espacios al inicio ni al final
    const largo = valor.trim().length;
    if (largo < 10) { return "Describa la labor con al menos 10 caracteres."; }
    if (largo > 200) { return "La descripción no puede pasar de 200 caracteres."; }
    return "";
  }
};

// Llena el select del formulario (proyectos activos) y el del filtro (todos).
const llenarProyectosReporte = () => {
  const select = $("reporte-proyecto");
  // Guarda lo que estaba elegido para no perderlo al redibujar
  const elegido = select.value;
  select.innerHTML = "";
  select.appendChild(crearOpcion("Seleccione...", ""));
  // El formulario solo permite proyectos activos
  proyectos.forEach((p) => {
    if (p.estado === "Activo") { select.appendChild(crearOpcion(p.nombre, String(p.id))); }
  });
  select.value = elegido;

  const filtro = $("filtro-reporte-proyecto");
  const filtroElegido = filtro.value;
  filtro.innerHTML = "";
  filtro.appendChild(crearOpcion("Todos los proyectos", ""));
  // El filtro muestra todos los proyectos
  proyectos.forEach((p) => { filtro.appendChild(crearOpcion(p.nombre, String(p.id))); });
  filtro.value = filtroElegido;
};

// Dibuja la tabla aplicando los filtros de proyecto y estado
const pintarReportes = () => {
  // Actualiza los desplegables antes de dibujar la tabla
  llenarProyectosReporte();
  const cuerpo = $("tabla-reportes");
  const filtroProyecto = $("filtro-reporte-proyecto").value;
  const filtroEstado = $("filtro-reporte-estado").value;
  // Reportes que ve el usuario, filtrados por proyecto y estado
  const lista = ordenarReportes(reportesVisibles()).filter((r) => {
    return (filtroProyecto === "" || String(r.proyectoId) === filtroProyecto) &&
           (filtroEstado === "" || r.estado === filtroEstado);
  });
  cuerpo.innerHTML = "";

  if (lista.length === 0) {
    cuerpo.appendChild(crearFilaVacia(7, "No hay reportes con esos filtros."));
  }
  lista.forEach((r) => {
    // Contenedor con los botones de la fila
    const acciones = crear("div", "contenedor-flex contenedor-flex--center");
    // Solo los reportes en revisión muestran el botón Aprobar visible solo al administrador
    if (r.estado === "En revisión") {
      acciones.appendChild(crearBoton("Aprobar", "btn--primary admin-only", () => { aprobarReporte(r.id); }));
    }
    // Botones Editar y Eliminar de cada fila
    acciones.appendChild(crearBoton("Editar", "btn--gray", () => { editarReporte(r.id); }));
    acciones.appendChild(crearBoton("Eliminar", "btn--gray", () => { eliminarReporte(r.id); }));
    cuerpo.appendChild(crearFila([
      formatearFecha(r.fecha), r.colaborador, nombreProyecto(r.proyectoId), String(r.horas),
      crearInsignia(r.estado, tipoInsignia(r.estado)), r.descripcion, acciones
    ]));
  });

  $("resumen-reportes").textContent = `${lista.length} reportes · ${sumarHoras(lista)} horas`;
};

// Deja el formulario en modo nuevo al colaborador le fija su propio nombre
const limpiarFormReporte = () => {
  const form = $("form-reporte");
  // Vacía el formulario y quita los errores
  form.reset();
  limpiarErrores(form);
  $("reporte-id").value = "";
  // No deja elegir fechas futuras en el calendario
  $("reporte-fecha").max = hoyISO();
  $("titulo-form-reporte").textContent = "Nuevo reporte";
  $("btn-guardar-reporte").textContent = "Guardar reporte";
  $("contador-descripcion").textContent = "0 / 200";

  // Si es colaborador, el nombre queda fijo y bloqueado
  const selectColab = $("reporte-colaborador");
  if (sesion !== null && sesion.rol !== "admin") {
    if (!Array.from(selectColab.options).some((o) => o.value === sesion.nombre)) {
      selectColab.appendChild(crearOpcion(sesion.nombre, sesion.nombre));
    }
    selectColab.value = sesion.nombre;
    selectColab.disabled = true;
  } else {
    selectColab.disabled = false;
  }
};

// Valida, revisa duplicados y el máximo de horas por día y crea o actualiza el reporte.
const guardarReporte = (evento) => {
  evento.preventDefault();
  mostrarMensaje("msg-reporte", "");
  if (!validarCampos(reglasReporte)) { return; }

  // Lee los valores del formulario 
  const id = $("reporte-id").value;
  const fecha = $("reporte-fecha").value;
  const colaborador = $("reporte-colaborador").value;
  const proyectoId = Number($("reporte-proyecto").value);
  const horas = Number($("reporte-horas").value);
  const descripcion = $("reporte-descripcion").value.trim();

  // No permite dos reportes del mismo colaborador, proyecto y fecha
  const repetido = reportes.some((r) => {
    return String(r.id) !== id && r.colaborador === colaborador && r.fecha === fecha && r.proyectoId === proyectoId;
  });
  if (repetido) {
    mostrarMensaje("msg-reporte", `${colaborador} ya tiene un reporte de este proyecto en esa fecha. Edítelo desde la lista.`, true);
    return;
  }

  // Suma las horas que el colaborador ya tiene ese día
  let horasDia = horas;
  reportes.forEach((r) => {
    if (String(r.id) !== id && r.colaborador === colaborador && r.fecha === fecha) { horasDia += r.horas; }
  });
  if (horasDia > HORAS_MAX_DIA) {
    mostrarMensaje("msg-reporte", `Con estas horas ${colaborador} sumaría ${horasDia} h ese día (máximo ${HORAS_MAX_DIA} h).`, true);
    return;
  }

  // Sin id: crea el reporte. Con id: actualiza el existente
  let mensaje = "";
  if (id === "") {
    let estado = "En revisión";
    if (sesion.rol === "admin") { estado = "Registrado"; }
    // Agrega el reporte el de un colaborador queda en revisión
    reportes.push({
      id: siguienteId(reportes), fecha: fecha, colaborador: colaborador, proyectoId: proyectoId,
      horas: horas, descripcion: descripcion, estado: estado
    });
    mensaje = "Reporte guardado correctamente.";
  } else {
    // Edición actualiza el reporte existente si lo edita un colaborador vuelve a revisión
    const r = buscarPorId(reportes, Number(id));
    r.fecha = fecha; r.colaborador = colaborador; r.proyectoId = proyectoId;
    r.horas = horas; r.descripcion = descripcion;
    if (sesion.rol !== "admin") { r.estado = "En revisión"; }
    mensaje = "Reporte actualizado correctamente.";
  }

  // Guarda, limpia el formulario y vuelve a dibujar las listas
  guardarDatos("rk_reportes", reportes);
  limpiarFormReporte();
  refrescarTodo();
  mostrarMensaje("msg-reporte", mensaje);
};

// Carga un reporte en el formulario para editarlo.
const editarReporte = (id) => {
  // Pone los datos del reporte en el formulario y cambia los textos a modo edición
  const r = buscarPorId(reportes, id);
  $("reporte-id").value = r.id;
  $("reporte-fecha").value = r.fecha;
  $("reporte-colaborador").value = r.colaborador;
  $("reporte-proyecto").value = String(r.proyectoId);
  $("reporte-horas").value = r.horas;
  $("reporte-descripcion").value = r.descripcion;
  $("contador-descripcion").textContent = `${r.descripcion.length} / 200`;
  $("titulo-form-reporte").textContent = "Editar reporte";
  $("btn-guardar-reporte").textContent = "Actualizar reporte";
  limpiarErrores($("form-reporte"));
  mostrarMensaje("msg-reporte", "");
  $("reporte-fecha").focus();
};

// El administrador aprueba un reporte que está en revisión.
const aprobarReporte = (id) => {
  // Pasa el reporte de En revisión a Registrado
  buscarPorId(reportes, id).estado = "Registrado";
  guardarDatos("rk_reportes", reportes);
  refrescarTodo();
  mostrarMensaje("msg-reporte", "Reporte aprobado.");
};

// Elimina un reporte con confirmación.
const eliminarReporte = (id) => {
  // Pide confirmación si cancela no hace nada
  if (!confirm("¿Desea eliminar este reporte?")) { return; }
  // Se queda con todos los reportes menos el eliminado
  reportes = reportes.filter((r) => r.id !== id);
  guardarDatos("rk_reportes", reportes);
  limpiarFormReporte();
  refrescarTodo();
  mostrarMensaje("msg-reporte", "Reporte eliminado.");
};
