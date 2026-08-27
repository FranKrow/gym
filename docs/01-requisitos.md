# 01 — Requisitos y dirección visual

## Alcance del producto

My Gym es un sistema de gestión para un gimnasio chico (menos de 100 socios), de un solo local, operado por su propio personal. Une en una sola aplicación web:

- el alta y seguimiento de socios,
- la gestión de mensualidades y pagos,
- la agenda de clases con reservas,
- el control de acceso en mostrador (check-in).

El panel está completamente en español y apunta a ser usable por alguien parado en la recepción con poca formación. No hay app móvil nativa: se accede desde el navegador, con diseño responsive.

## Usuarios y roles

| Rol | Descripción |
| --- | --- |
| `admin` | Dueño/administrador. Control total: gestiona socios, planes y precios, usuarios de recepción, clases, pagos y reportes. Ve toda la operación. |
| `recepcion` | Personal de mostrador. Hace check-in de entrada/salida, cobra cuotas, registra pagos y mediciones, da de alta socios con un plan estándar. No administra precios ni elimina información. |
| `socio` | Portal propio del socio: ve sus cuotas y vencimientos, su historial de pagos, y reserva o cancela clases. Solo ve sus propios datos, no los del gimnasio. |

## Módulos y prioridades

Cada módulo tiene una prioridad que corresponde a una release; ver [docs/04-roadmap.md](04-roadmap.md).

| Módulo | Qué cubre | Prioridad | Release |
| --- | --- | --- | --- |
| Autenticación y usuarios | login, sesiones, roles, alta de usuarios | 1 | R0 (scaffold) |
| Socios y planes | ABM de socios, planes, asignación, vencimientos | 2 | R1 |
| Pagos | cobro de cuotas, deuda automática, historial, ingresos y morosos | 3 | R2 |
| Ficha física | mediciones por socio con histórico (altura, peso, grasa corporal, cintura, % músculo) como seguimiento de avance | 3 | R2 |
| Clases y reservas | agenda con cupo, reservas y cancelaciones | 4 | R3 |
| Control de acceso | check-in de recepción, entrada/salida, bloqueo por plan vencido | 5 | R4 |
| Pulido | portal de socios refinado, reportes, detalles de UX | 6 | R5 |

El orden es la secuencia de releases, no una estimación temporal.

## Dirección visual (design system)

Dirección aprobada, aplicada a todo el panel.

### Paleta

| Token | Hex | Uso |
| --- | --- | --- |
| Carbón | `#1B1E22` | fondos oscuros, sidebar, titulares sobre fondo claro |
| Hormigón | `#E8E6E1` | fondos de contenido y superficies claras |
| Naranja seguridad | `#FF4D00` | firma, acciones primarias, alertas, métricas destacadas |
| Gris medio | `#9AA0A6` | texto secundario y bordes |
| Blanco | `#FFFFFF` | superficies y texto sobre carbón |

### Tipografía

| Familia | Uso |
| --- | --- |
| Oswald (display condensada) | títulos y encabezados, en mayúsculas |
| Inter | cuerpo de la UI |
| Monoespaciada | números, métricas y códigos |

### Layout

- Shell con sidebar "carril de entrada" + topbar: la sidebar concentra la navegación y la topbar el usuario y las acciones globales.
- Botones y controles de arista recta, sin redondeo.
- Responsive: la navegación se adapta para uso en pantallas chicas y teléfono.
- Foco visible en todos los controles y respeto de `prefers-reduced-motion`.

### Firma

- Franjas hazard (`repeating-linear-gradient` en naranja seguridad) usadas con moderación: bordes, separadores y sellos de bloques funcionales o de alerta; nunca como textura general.
- Números grandes para métricas (recaudación, cupo, morosos) como elemento visual dominante.
- Estética de lo industrial: mide bloques de acción, funciona como lenguaje de alerta.