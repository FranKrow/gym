# 04 — Roadmap

Cada release termina con su deploy en Dokploy y la verificación en producción (base intacta en el volumen, login funcionando). La secuencia se ordena por entregable, no por fecha; cada release deja una demo usable.

| Release | Nombre | Alcance |
| --- | --- | --- |
| 0 | Scaffold | base del proyecto, auth, datos iniciales, shell del panel, deploy |
| 1 | Socios y planes | ABM de socios y planes, vencimientos |
| 2 | Pagos y ficha física | cobro, deuda, historial, reportes económicos, mediciones |
| 3 | Clases y reservas | agenda con cupo, reservas y cancelaciones |
| 4 | Control de acceso | check-in entrada/salida, bloqueo por plan vencido |
| 5 | Pulido | portal de socios refinado, reportes, detalles de UX |

## Release 0 — Scaffold (entregada hoy)

**Objetivo:** dejar la base estable y desplegada.

Entregables clave:

- Stack completo configurado (Next 16, React 19, TypeScript, Tailwind, Drizzle + SQLite, next-auth v5, zod).
- Base inicializada en el arranque: tabla `users` + seed del primer admin por variables de entorno.
- Login con roles en sesión JWT y protección de rutas server-side.
- Shell del panel con la dirección visual (sidebar, topbar, paleta, tipografía).
- Dockerfile multi-stage (output standalone) y deploy inicial en Dokploy con volumen persistente.

Deja funcionando: login y logout con el admin creado por env, base en volumen persistente en producción.

## Release 1 — Socios y planes (entregada)

**Objetivo:** cargar el padrón de socios y sus planes.

Entregables clave:

- ABM de planes (nombre, precio en centavos, duración configurable; borrado bloqueado si hay socios asignados).
- ABM de socios (alta con contraseña definida por staff, edición, reset de contraseña) con teléfono y notas.
- Asignación de plan a socio y vencimiento calculado (fecha de hoy + duración); estado derivado *Sin plan / Activo / Vencido*.
- Búsqueda por nombre/email/teléfono; roles: admin gestiona, recepción solo ve.
- "Mi cuenta" para el socio (su plan, vencimiento y estado) y stats reales en el dashboard.
- Migraciones versionadas (`drizzle/0001`: tabla `plans` + columnas de plan en `users`), runner propio al arranque.

Deja funcionando: plan → socio → login del socio con su "Mi cuenta"; recepción consulta el padrón sin editar.

## Release 2 — Pagos y ficha física (entregada)

**Objetivo:** cobrar cuotas, saber quién y cuánto debe, y llevar el histórico de avance físico de cada socio.

Entregables clave — alcance **ya acordado con el dueño**:

- **Pagos** (`payments`): registrar pago en **efectivo o transferencia** (admin y recepción). Form en `/pagos` con socio, plan y monto editable (default = precio del plan).
  - Regla de renovación: `nuevoVencimiento = max(vencimientoActual, hoy) + duraciónDelPlan` (activo → acumula días; vencido → arranca de hoy). Un pago asigna el plan al socio si no lo tenía.
  - Lista de **morosos** (vencidos ordenados por atraso), **historial** de pagos recientes y **recaudación del mes**.
  - Dashboard con stats reales: socios activos, recaudación del mes, morosos, sin plan (remplaza los valores de ejemplo).
- **Ficha física** (`body_metrics`): histórico por socio con **altura (cm), peso (kg), grasa corporal (%), cintura (cm), % músculo y notas**. En `/socios/[id]` se muestra tabla cronológica descendente + último valor destacado; "Mi cuenta" muestra el resumen al socio (solo lectura). Registran admin y recepción.
- **Pulido UX del release:** `/pagos` con dos stats (recaudación del mes + morosos), atajo **"Cobrar"** por fila de moroso (popup con el socio y su plan ya precargados, y que vuelve a la ficha tras cobrar) e historial **paginado de 5**. La ficha del socio usa popups (`<dialog>`) para editar / cobrar / medir / resetear password; el **email no es editable** (es el identificador de login) y el formulario de mediciones viene precargado con la fecha de hoy y la última medición del socio.
- **Migración `0002`**: tablas `payments` y `body_metrics` (el runner aplica lo pendiente solo).
- **Datos de prueba (scripts):** `scripts/seed-demo.mjs` (3 planes "Demo …" + 10 socios `gym1@gym.dafc.dev`…`gym10` con password `password!`, mezcla de activos/vencidos/sin plan y 2–4 mediciones por socio) y `scripts/delete-demo.mjs` (borra socios demo, sus pagos/mediciones y planes "Demo"; deja solo el admin). El `Dockerfile` copia `scripts/` para ejecutarlos en el contenedor (Run Command, ver docs/03 §8).
- **Verificación al terminar:** `tsc`, `eslint`, `build`; migración 0002 sobre BD con datos de R1 (standalone); seed + delete contra BD temporal; pago que extiende vencimiento según la regla.

Deja funcionando: cobrar la cuota de un socio y ver la deuda del gimnasio en el día; registrar mediciones y ver el avance por socio.

## Release 3 — Clases y reservas

**Objetivo:** agenda de clases con cupo.

Entregables clave:

- ABM de clases (horario, cupo).
- Reservas y cancelaciones de socios desde el portal y desde el panel de recepción.
- Manejo de cupo: clase llena no acepta más reservas.

Deja funcionando: un socio reserva una clase con cupo y la cancela; recepción ve la agenda del día.

## Release 4 — Control de acceso

**Objetivo:** saber quién entra al gimnasio.

Entregables clave:

- Check-in de recepción (entrada / salida).
- Bloqueo de entrada para socios con plan vencido.

Deja funcionando: recepción registra la entrada de un socio al día; un socio con plan vencido queda bloqueado en el check-in.

## Release 5 — Pulido

**Objetivo:** calidad final para uso diario.

Entregables clave:

- Portal de socios refinado (estado de cuenta, próximas clases).
- Reportes y resúmenes adicionales.
- Detalles de UX, accesibilidad y performance (responsive, foco visible, `prefers-reduced-motion`).

Deja funcionando: un día operativo completo del gimnasio sobre una sola aplicación.