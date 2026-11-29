// Búsqueda global en las tablas y refresco de todas las vistas.

// Oculta las filas que no coinciden con el texto de la barra de búsqueda.
const aplicarBusqueda = () => {
  // Texto buscado, sin tildes ni mayúsculas
  const termino = normalizar($("buscar").value);
  // Recorre las tablas marcadas como filtrables
  document.querySelectorAll("table[data-filtrable]").forEach((tabla) => {
    // Cuenta cuántas filas hay y cuántas coinciden
    let total = 0;
    let visibles = 0;
    tabla.querySelectorAll("tbody tr.fila-dato").forEach((fila) => {
      // La fila coincide si su texto contiene lo buscado
      const coincide = normalizar(fila.textContent).indexOf(termino) !== -1;
      // Oculta las filas que no coinciden
      fila.hidden = !coincide;
      total++;
      if (coincide) { visibles++; }
    });

    // "No se encontraron resultados" debajo de la tabla 
    const envoltorio = tabla.parentElement;
    let aviso = envoltorio.nextElementSibling;
    if (aviso === null || !aviso.classList.contains("sin-resultados")) {
      aviso = crear("p", "sin-resultados");
      envoltorio.after(aviso);
    }
    aviso.textContent = `No se encontraron resultados para "${$("buscar").value.trim()}".`;
    // Muestra el aviso solo si se buscó algo y no coincidió ninguna fila
    aviso.hidden = !(termino !== "" && total > 0 && visibles === 0);
  });
};

// Vuelve a dibujar todas las listas después de cualquier cambio
const refrescarTodo = () => {
  // Llena el select de proyectos, dibuja las tablas y vuelve a aplicar la búsqueda
  llenarSelectProyectos();
  pintarProyectos();
  pintarAsignaciones();
  pintarReportes();
  pintarDashboard();
  pintarFeriadosYPeriodos();
  pintarSolicitudes();
  actualizarMetricasReportes();
  aplicarBusqueda();
};