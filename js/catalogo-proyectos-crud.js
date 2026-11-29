
// Catálogo de proyectos crear, leer, editar y eliminar

// Dibuja la tabla de proyectos con sus botones
const pintarProyectos = () => {
  const cuerpo = $("tabla-proyectos");
  // Vacía la tabla antes de dibujarla
  cuerpo.innerHTML = "";
  if (proyectos.length === 0) {
    cuerpo.appendChild(crearFilaVacia(6, "No hay proyectos registrados."));
  }
  // Una fila por proyecto, con botones Editar y Eliminar
  proyectos.forEach((p) => {
    const acciones = crear("div", "contenedor-flex contenedor-flex--center");
    acciones.appendChild(crearBoton("Editar", "btn--gray", () => { editarProyecto(p.id); }));
    acciones.appendChild(crearBoton("Eliminar", "btn--gray", () => { eliminarProyecto(p.id); }));
    cuerpo.appendChild(crearFila([
      p.nombre, p.responsable, `${formatearFecha(p.inicio)} - ${formatearFecha(p.fin)}`,
      `${p.horas} h`, crearInsignia(p.estado, tipoInsignia(p.estado)), acciones
    ]));
  });
};

// Deja el formulario limpio para uno nuevo.
const limpiarFormProyecto = () => {
  $("form-proyecto").reset();
  $("proyecto-id").value = "";
  $("titulo-form-proyecto").textContent = "Nuevo proyecto";
  $("btn-guardar-proyecto").textContent = "Guardar proyecto";
};

// Valida los campos, fechas, horas y nombre repetido, y crea o actualiza el proyecto.
const guardarProyecto = (evento) => {
  evento.preventDefault();
  // Lee los valores del formulario (proyecto-id vacío significa proyecto nuevo)
  const id = $("proyecto-id").value;
  const nombre = $("proyecto-nombre").value.trim();
  const responsable = $("proyecto-responsable").value;
  const inicio = $("proyecto-inicio").value;
  const fin = $("proyecto-fin").value;
  const horas = Number($("proyecto-horas").value);
  const estado = $("proyecto-estado").value;

  // Validaciones campos obligatorios, fechas, horas y nombre repetido
  if (nombre === "" || responsable === "" || inicio === "" || fin === "") {
    mostrarMensaje("msg-proyecto", "Complete el nombre, el responsable y las fechas del proyecto.", true);
    return;
  }
  // Las fechas (AAAA-MM-DD) se pueden comparar como texto
  if (fin < inicio) {
    mostrarMensaje("msg-proyecto", "La fecha final no puede ser anterior a la fecha de inicio.", true);
    return;
  }

  if (!(horas > 0)) {
    mostrarMensaje("msg-proyecto", "Las horas presupuestadas deben ser mayores a 0.", true);
    return;
  }
  const repetido = proyectos.some((p) => {
    return p.nombre.toLowerCase() === nombre.toLowerCase() && String(p.id) !== id;
  });
  if (repetido) {
    mostrarMensaje("msg-proyecto", "Ya existe un proyecto con ese nombre.", true);
    return;
  }

  // Sin id crea el proyecto. Con id actualiza el existente
  let mensaje = "";
  if (id === "") {
    proyectos.push({ id: siguienteId(proyectos), nombre: nombre, responsable: responsable, inicio: inicio, fin: fin, horas: horas, estado: estado });
    mensaje = "Proyecto guardado correctamente.";
  } else {
    const p = buscarPorId(proyectos, Number(id));
    p.nombre = nombre; p.responsable = responsable; p.inicio = inicio; p.fin = fin; p.horas = horas; p.estado = estado;
    mensaje = "Proyecto actualizado correctamente.";
  }

  guardarDatos("rk_proyectos", proyectos);
  limpiarFormProyecto();
  refrescarTodo();
  mostrarMensaje("msg-proyecto", mensaje);
};

// Carga un proyecto en el formulario para editarlo.
const editarProyecto = (id) => {
  // Pone los datos del proyecto en el formulario y cambia los textos a modo edición
  const p = buscarPorId(proyectos, id);
  $("proyecto-id").value = p.id;
  $("proyecto-nombre").value = p.nombre;
  $("proyecto-responsable").value = p.responsable;
  $("proyecto-inicio").value = p.inicio;
  $("proyecto-fin").value = p.fin;
  $("proyecto-horas").value = p.horas;
  $("proyecto-estado").value = p.estado;
  $("titulo-form-proyecto").textContent = "Editar proyecto";
  $("btn-guardar-proyecto").textContent = "Actualizar proyecto";
  mostrarMensaje("msg-proyecto", "");
};

// Elimina un proyecto si no tiene asignaciones ni reportes, con confirmación.
const eliminarProyecto = (id) => {
  // Un proyecto con personal o reportes no se puede eliminar
  const conPersonal = asignaciones.some((a) => a.proyectoId === id);
  const conReportes = reportes.some((r) => r.proyectoId === id);
  if (conPersonal || conReportes) {
    mostrarMensaje("msg-proyecto", "No se puede eliminar: el proyecto tiene personal asignado o reportes de labores.", true);
    return;
  }
  // Pide confirmación antes de eliminar
  if (!confirm("¿Desea eliminar este proyecto?")) { return; }
  // Se queda con todos los proyectos menos el eliminado
  proyectos = proyectos.filter((p) => p.id !== id);
  guardarDatos("rk_proyectos", proyectos);
  limpiarFormProyecto();
  refrescarTodo();
  mostrarMensaje("msg-proyecto", "Proyecto eliminado.");
};
