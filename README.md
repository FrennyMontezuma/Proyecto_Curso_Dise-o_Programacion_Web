# Rikimaka - Sistema Integral de Gestión Humana

## Descripción del Proyecto
Rikimaka es una solución web interactiva diseñada para optimizar la administración de proyectos, la solicitud de permisos, la configuración de períodos de vacaciones y el reporte de labores diarias dentro de una organización. El sistema busca fortalecer la trazabilidad del trabajo, la planificación estratégica del personal y la eficiencia en el uso de recursos mediante una interfaz dividida por roles (Administrador / Talento Humano / Personal de TI y Colaboradores).

## Integrantes del Equipo
- **Frenny Montezuma Castillo**
- **Geisel Tatiana Araya Garita**
- **Jeiferson Elías Rivera Walker**

## Cómo Ejecutar / Abrir el Proyecto
1. Clona o descarga el repositorio en tu equipo.
2. Abre el archivo `src/Proyecto Rikimaka.html` directamente en un navegador web moderno (o mediante una extensión como *Live Server* en Visual Studio Code).
3. Inicia sesión desde la vista de login:
   - **Administrador:** `frenny@rikimaka.com` / `Admin123`
   - **Colaborador:** cualquier correo válido con contraseña de al menos 8 caracteres.

## Funcionalidades Implementadas (Avance Final)
- **Autenticación y control por rol:** Inicio de sesión simulado, validación de campos, opción para mostrar/ocultar contraseña, recordar sesión (`sessionStorage` / `localStorage`), cierre de sesión y restricción de rutas administrativas.
- **Dashboard y aprobaciones:** Visualización de reportes visibles según el rol, resumen de horas y gestión (aprobar/rechazar) de solicitudes de vacaciones.
- **Reporte Diario de Labores (CRUD y filtros):** Crear, editar, eliminar y aprobar reportes; validación de fecha no futura, múltiplos de 0.5 h, máximo de 12 h por día y prevención de duplicados; contador de caracteres y filtros por proyecto y estado.
- **Feriados, períodos de vacaciones y calendario:** CRUD de días feriados y de períodos vacacionales (crear, editar y eliminar con confirmación) con persistencia en `localStorage`. Validación con mensajes por campo: nombre obligatorio, fechas completas, fecha final no anterior a la inicial, sin feriados repetidos en el mismo día, sin períodos que se crucen, máximo de días no mayor que los días hábiles del período y anticipación entera entre 0 y 365. El calendario se dibuja con JavaScript, marca feriados y períodos permitidos y permite navegar entre meses.
- **Solicitudes de vacaciones, reportes y métricas:** Tabla de solicitudes donde los días hábiles (sin fines de semana ni feriados) y la validación "Dentro del rango / Fuera de rango" se calculan automáticamente según los períodos y feriados configurados (rango permitido, máximo de días y anticipación mínima). Aprobación/rechazo con confirmación (avisando si está fuera de rango), filtro por rango de fechas y proyecto con validación, actualización dinámica de KPIs y gráficos de horas reales vs. presupuestadas y de carga por colaborador, y exportación vía impresión.
- **Catálogo de proyectos (CRUD):** Registro, edición y eliminación (controlando dependencias con asignaciones y reportes), validación de fechas, horas y nombres repetidos.
- **Asignación de personal TI y carga:** Asignación de colaboradores a proyectos activos con validación de dedicación (1–100 %), rango de fechas del proyecto, duplicados y tope de 100 % de carga total por persona, más cálculo de carga y búsqueda global en tablas.

## Tecnologías y Características Técnicas
- **HTML5 Semántico:** Uso de etiquetas estructuradas (`header`, `nav`, `main`, `section`, `article`, `footer`), formularios con etiquetas asociadas (`label`) y mensajes accesibles (`role="alert"`, `role="status"`).
- **CSS3 Moderno y Responsive:** Estilos modulares en `styles.css`, uso de **Flexbox** y **Grid**, variables CSS (`:root`) y diseño adaptable.
- **JavaScript del lado del cliente:** Lógica modular sin dependencias externas, manejo de eventos (`click`, `submit`, `input`, `change`), manipulación dinámica del DOM, validaciones y persistencia con `localStorage` / `sessionStorage`.

## Estructura del Repositorio
```text
├── css/
│   └── styles.css
├── docs/
│   └── [Documentos PDF de entrega con enlace al repositorio]
├── js/
│   ├── herramientas-dom-y-almacenamiento.js
│   ├── validacion-formularios.js
│   ├── datos-iniciales.js
│   ├── login-y-roles.js
│   ├── dashboard-registro-y-aprobaciones.js
│   ├── reporte-diario-crud.js
│   ├── catalogo-proyectos-crud.js
│   ├── asignacion-personal.js
│   ├── feriados-y-vacaciones.js
│   ├── solicitudes-y-metricas.js
│   ├── busqueda-global-y-refresco.js
│   └── eventos-y-arranque.js
├── src/
│   └── Proyecto Rikimaka.html
└── README.md
```

### Archivos JavaScript
| Archivo | Responsabilidad |
|---|---|
| `herramientas-dom-y-almacenamiento.js` | Funciones compartidas: crear elementos del DOM, filas, botones e insignias; guardar y leer `localStorage`; formato de fechas. |
| `validacion-formularios.js` | Muestra y limpia errores por campo y valida en vivo mientras el usuario corrige. |
| `datos-iniciales.js` | Usuarios de prueba, constantes y datos iniciales (proyectos, asignaciones, reportes y solicitudes). |
| `login-y-roles.js` | Login simulado, sesión y control de acceso por rol. |
| `dashboard-registro-y-aprobaciones.js` | Dashboard: registro diario y tarjetas de aprobación de vacaciones. |
| `reporte-diario-crud.js` | CRUD del reporte diario de labores con validaciones y filtros. |
| `catalogo-proyectos-crud.js` | CRUD del catálogo de proyectos. |
| `asignacion-personal.js` | Asignación de personal TI y cálculo de carga por colaborador. |
| `feriados-y-vacaciones.js` | CRUD de feriados y períodos, calendario mensual, cálculo de días hábiles y reglas de validación de vacaciones. |
| `solicitudes-y-metricas.js` | Tabla de solicitudes con aprobación/rechazo, KPIs, gráfico de horas y distribución de carga. |
| `busqueda-global-y-refresco.js` | Búsqueda global en las tablas y refresco de todas las vistas. |
| `eventos-y-arranque.js` | Conecta cada evento con su función y arranca la aplicación (se carga de último). |
