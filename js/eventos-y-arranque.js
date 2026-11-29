// Arranque conecta cada evento con su función al cargar la página.

// Llena los selects de colaboradores.
llenarColaboradores("proyecto-responsable");
llenarColaboradores("asignacion-colaborador");
llenarColaboradores("reporte-colaborador");

// Login envío del formulario, validación en vivo, mostrar contraseña y cerrar sesión
$("form-login").addEventListener("submit", intentarLogin);
validarEnVivo($("form-login"), reglasLogin);
$("mostrar-clave").addEventListener("change", (e) => {
  if (e.target.checked) { $("clave").type = "text"; } else { $("clave").type = "password"; }
});
document.querySelectorAll('#shell-app a[href="#login"]').forEach((enlace) => {
  enlace.addEventListener("click", cerrarSesion);
});

// Búsqueda global
$("buscar").addEventListener("input", aplicarBusqueda);

// Reporte diario envío, cancelar, contador de caracteres y filtros
$("form-reporte").addEventListener("submit", guardarReporte);
validarEnVivo($("form-reporte"), reglasReporte);
$("btn-cancelar-reporte").addEventListener("click", () => {
  limpiarFormReporte();
  mostrarMensaje("msg-reporte", "");
});
$("reporte-descripcion").addEventListener("input", (e) => {
  $("contador-descripcion").textContent = `${e.target.value.length} / 200`;
});
$("filtro-reporte-proyecto").addEventListener("change", () => { pintarReportes(); aplicarBusqueda(); });
$("filtro-reporte-estado").addEventListener("change", () => { pintarReportes(); aplicarBusqueda(); });

// Catálogo y asignación envíos y cancelar.
$("form-proyecto").addEventListener("submit", guardarProyecto);
$("btn-cancelar-proyecto").addEventListener("click", () => { limpiarFormProyecto(); mostrarMensaje("msg-proyecto", ""); });
$("form-asignacion").addEventListener("submit", guardarAsignacion);
$("btn-cancelar-asignacion").addEventListener("click", () => { $("form-asignacion").reset(); mostrarMensaje("msg-asignacion", ""); });

// Feriados y vacaciones: feriados, períodos y calendario
$("form-feriado").addEventListener("submit", guardarFeriado);
validarEnVivo($("form-feriado"), reglasFeriado);
$("btn-cancelar-feriado").addEventListener("click", () => { limpiarFormFeriado(); mostrarMensaje("msg-feriado", ""); });
$("form-periodo").addEventListener("submit", guardarPeriodo);
validarEnVivo($("form-periodo"), reglasPeriodo);
$("btn-cancelar-periodo").addEventListener("click", () => { limpiarFormPeriodo(); mostrarMensaje("msg-periodo", ""); });
$("btn-mes-anterior").addEventListener("click", () => { cambiarMesCalendario(-1); });
$("btn-mes-siguiente").addEventListener("click", () => { cambiarMesCalendario(1); });

// Solicitudes y reportes: métricas y exportar
$("form-metricas").addEventListener("submit", actualizarMetricasReportes);
$("btn-exportar-pdf").addEventListener("click", () => { window.print(); });

// Revisa el acceso cada vez que cambia la pestaña
window.addEventListener("hashchange", revisarAcceso);

// Estado inicial restaura la sesión si existe y revisa a qué pantalla corresponde
limpiarFormReporte();
if (sesion !== null) { aplicarSesion(); } else { refrescarTodo(); }
revisarAcceso();