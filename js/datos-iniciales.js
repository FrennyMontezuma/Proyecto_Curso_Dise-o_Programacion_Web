
// Datos iniciales usuarios de prueba, constantes y listas de arranque.

// Cuentas de prueba para el login simulado.
const USUARIOS = [
  { email: "frenny@rikimaka.com",    clave: "Admin123", nombre: "Frenny Montezuma", rol: "admin" },
  { email: "geisel@rikimaka.com",    clave: "Colab123", nombre: "Geisel Araya",     rol: "colaborador" },
  { email: "jeiferson@rikimaka.com", clave: "Colab123", nombre: "Jeiferson Rivera", rol: "colaborador" }
];
// Nombres de los colaboradores tomados de los usuarios
const COLABORADORES = USUARIOS.map((u) => u.nombre);
// Texto que se muestra para cada rol.
const ROLES = { admin: "Administrador", colaborador: "Colaborador" };
// Pantallas que solo puede ver el administrador.
const SOLO_ADMIN = ["#solicitudes", "#catalogo", "#asignacion"];
// Máximo de horas que un colaborador puede reportar por día.
const HORAS_MAX_DIA = 12;
// Formato válido de correo electrónico.
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lista de proyectos se guarda en localStorage
let proyectos = cargarDatos("rk_proyectos", [
  { id: 1, nombre: "Sistema CuidApp",      responsable: "Frenny Montezuma", inicio: "2026-01-15", fin: "2026-12-31", horas: 400, estado: "Activo" },
  { id: 2, nombre: "Portal Universitario", responsable: "Geisel Araya",     inicio: "2026-02-01", fin: "2026-12-15", horas: 320, estado: "Activo" },
  { id: 3, nombre: "Módulo Rikimaka",      responsable: "Jeiferson Rivera", inicio: "2026-03-01", fin: "2027-01-31", horas: 250, estado: "Activo" }
]);

// Lista de asignaciones de personal
let asignaciones = cargarDatos("rk_asignaciones", [
  { id: 1, colaborador: "Frenny Montezuma", proyectoId: 1, rol: "Desarrollador", dedicacion: 75, desde: "2026-01-15", hasta: "2026-12-31" },
  { id: 2, colaborador: "Geisel Araya",     proyectoId: 2, rol: "Analista",      dedicacion: 60, desde: "2026-02-01", hasta: "2026-12-15" },
  { id: 3, colaborador: "Jeiferson Rivera", proyectoId: 3, rol: "Desarrollador", dedicacion: 40, desde: "2026-03-01", hasta: "2027-01-31" }
]);

// Lista de reportes diarios de labores
let reportes = cargarDatos("rk_reportes", [
  { id: 1, fecha: "2026-11-18", colaborador: "Frenny Montezuma", proyectoId: 1, horas: 8, descripcion: "Maquetación del dashboard de gestión humana.", estado: "Registrado" },
  { id: 2, fecha: "2026-11-19", colaborador: "Geisel Araya",     proyectoId: 2, horas: 6, descripcion: "Revisión de accesibilidad del portal.",        estado: "En revisión" },
  { id: 3, fecha: "2026-11-20", colaborador: "Jeiferson Rivera", proyectoId: 3, horas: 8, descripcion: "Desarrollo del módulo de reportes.",           estado: "Registrado" }
]);

// Lista de solicitudes de vacaciones. Los días y la validación se calculan con los feriados y períodos
let vacaciones = cargarDatos("rk_solicitudes", [
  { id: 1, colaborador: "Geisel Araya",     proyectoId: 2, desde: "2026-12-21", hasta: "2026-12-24", creada: "2026-11-20", estado: "Pendiente" },
  { id: 2, colaborador: "Jeiferson Rivera", proyectoId: 3, desde: "2026-07-06", hasta: "2026-07-10", creada: "2026-06-20", estado: "Pendiente" },
  { id: 3, colaborador: "Frenny Montezuma", proyectoId: 1, desde: "2027-03-02", hasta: "2027-03-10", creada: "2026-11-22", estado: "Pendiente" }
]);
