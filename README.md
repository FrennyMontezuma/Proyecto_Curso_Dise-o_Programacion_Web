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
- **Feriados, períodos de vacaciones y calendario:** Gestión de días feriados y períodos vacacionales con persistencia en `localStorage` y navegación mensual interactiva en el calendario.
- **Solicitudes de vacaciones, reportes y métricas:** Tabla de solicitudes con aprobación/rechazo, filtro por rango de fechas y proyecto, actualización dinámica de KPIs y gráficos de desempeño/carga, y exportación vía impresión.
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
│   ├── feriados-y-solicitudes.js
│   ├── busqueda-global-y-refresco.js
│   └── eventos-y-arranque.js
├── src/
│   └── Proyecto Rikimaka.html
└── README.md
