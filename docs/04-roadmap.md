# 04 — Roadmap

Cada release termina con su deploy en Dokploy y la verificación en producción (base intacta en el volumen, login funcionando). La secuencia se ordena por entregable, no por fecha; cada release deja una demo usable.

| Release | Nombre | Alcance |
| --- | --- | --- |
| 0 | Scaffold | base del proyecto, auth, datos iniciales, shell del panel, deploy |
| 1 | Socios y planes | ABM de socios y planes, vencimientos |
| 2 | Pagos | cobro, deuda, historial, reportes económicos |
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

## Release 2 — Pagos

**Objetivo:** cobrar cuotas y saber quién y cuánto debe.

Entregables clave:

- Registro de pagos (efectivo / transferencia).
- Deuda automática por socio según vencimiento.
- Historial de pagos por socio.
- Reporte de ingresos y listado de morosos.

Deja funcionando: cobrar la cuota de un socio y ver la deuda del gimnasio en el día.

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