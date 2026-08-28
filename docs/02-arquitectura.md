# 02 — Arquitectura

## Stack y por qué

| Pieza | Decisión | Por qué |
| --- | --- | --- |
| Next.js 16 (App Router) | framework web | full-stack en un solo deploy: Server Components, Server Actions y route handlers en el mismo proyecto, con output standalone para Docker. |
| React 19 | UI | runtime base de Next.js. |
| TypeScript | lenguaje | tipos en todo el flujo de datos (Drizzle, zod, next-auth). |
| Tailwind CSS v4 | estilos | utility-first; los tokens de la dirección visual van en CSS. |
| Drizzle ORM + SQLite (better-sqlite3) | base de datos | un archivo, cero infraestructura externa; sobra para menos de 100 socios. |
| next-auth v5 (JWT) | autenticación | sesiones sin tabla extra: el rol viaja firmado en el token JWT. |
| bcryptjs | hashing de contraseñas | pure JS, sin binarios nativos. |
| zod | validación | esquemas en el borde de entrada de rutas y server actions. |
| Docker multi-stage + output standalone | entrega | imagen final pequeña y reproducible para el VPS. |
| Dokploy (Docker + Traefik) | hosting | deploy automático desde GitHub; TLS y reverse proxy manejados por la plataforma. |

## Flujo de un request

```
Navegador
   │  HTTPS (TLS)
   ▼
Traefik en Dokploy   termina TLS, enruta el dominio gym.dafc.dev
   │  HTTP hacia el puerto interno 3000
   ▼
next server (contenedor Docker, output standalone, archivo server.js)
   │
   ├── validación de entrada con zod (Server Actions / Route Handlers)
   ├── check de sesión JWT (next-auth) y rol  →  401 / redirect si no aplica
   ├── consultas con Drizzle ORM  →  SQLite (better-sqlite3)
   └── respuesta HTML / JSON  →  navegador
```

## Modelo de datos

### Actual (Release 2)

Esquema versionado con **migraciones**: los `.sql` generados por `drizzle-kit generate` se aplican en orden al arrancar el server (runner propio en `src/db/migrate.ts`, tabla `drizzle_migrations` que registra cuáles ya corrieron). Reemplaza la corrección "lite" de Release 0 (`CREATE TABLE IF NOT EXISTS`); al migrar de una BD vieja, el runner detecta la tabla `users` ya existente y marca la migración `0000` como aplicada para no fallar.

| Tabla | Columnas | Notas |
| --- | --- | --- |
| `users` | `id`, `name`, `email` (unique), `passwordHash`, `role` (`admin`\|`recepcion`\|`socio`), `createdAt`, `updatedAt`, `phone?`, `notes?`, `planId?` (FK a `plans`), `planExpiresAt?` | las columnas nuevas son nullable (ALTER seguro sobre BD con datos) |
| `plans` | `id`, `name`, `priceCents` (entero, dinero en centavos), `durationDays`, `createdAt`, `updatedAt` | membresías con duración configurable |
| `payments` | `id`, `userId` (FK users, cascade), `amountCents`, `method` (`efectivo\|transferencia`), `planId` (FK plans, nullable), `paidUntil`, `createdAt` | cada pago guarda el vencimiento que cubre (`paidUntil`) |
| `body_metrics` | `id`, `userId` (FK users, cascade), `measuredAt`, `alturaCm?`, `pesoKg?`, `grasaPct?`, `cinturaCm?`, `musculoPct?`, `notas?` | el histórico son todas las filas por socio; la última es la ficha vigente |

El estado del socio es **derivado**: `planExpiresAt` nulo → *Sin plan*; futuro → *Activo*; pasado → *Vencido*. El histórico de cobros y mediciones vive en `payments` y `body_metrics`.

En el arranque también se siembra el primer admin a partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` si aún no existe (bootstrap de un solo uso).

Regla de renovación al registrar un pago (acordada): `nuevoVencimiento = max(vencimientoActual, hoy) + duraciónDelPlan`. Si el socio está activo acumula días; si está vencido o sin plan, arranca de hoy. El monto editable del cobro es solo registro (historial y recaudación); el vencimiento siempre suma la duración completa del plan. Un pago asigna el plan al socio si no lo tenía.

La UI de cobro es un solo componente (`RegistrarPagoForm`, server component) reutilizado por `/pagos` y la ficha; todos los popups comparten `DialogButton` (elemento `<dialog>` nativo, centrado y con cierre por click afuera). El cobro lanzado desde un moroso lleva un campo oculto `ok` con el destino post-pago, validado en el server como `^/socios/\d+$`, para redirigir de vuelta a la ficha del socio.

**Datos de prueba:** `scripts/seed-demo.mjs` crea planes "Demo …" y 10 socios `gym1@gym.dafc.dev` … `gym10` (password `password!`) con mediciones y pagos; `scripts/delete-demo.mjs` los elimina dejando solo el admin. Son comandos manuales (no corren en el arranque); el `Dockerfile` copia `scripts/` a la imagen para poder ejecutarlos en el contenedor desde Dokploy (Run Command), donde la BD del volumen está montada.

### Evolución prevista (nombres, sin detallar)

| Release | Nuevas tablas |
| --- | --- |
| R1 | `plans` + columnas de plan en `users` (hecho) |
| R2 | `payments` y `body_metrics` (hecho) |
| R3 | `clases` y `bookings` (reservas) |
| R4 | `checkins` |

El motor sigue siendo SQLite: el modelo crece agregando tablas/en migraciones, no cambiando de base.

## SQLite con volumen en Dokploy (por qué la BD no vive en el contenedor)

El contenedor es efímero: cada redeploy crea un filesystem nuevo y cualquier archivo escrito dentro se pierde. Por eso el archivo de la base vive en un volumen persistente de Dokploy montado en `/data`:

- Producción: `DB_PATH=/data/gym.db`, con un volumen persistente de Dokploy montado en `/data` que sobrevive a los redeploys.
- Local: `DB_PATH=./data/gym.db`.

La carpeta `./data/` local queda fuera del build; en producción la base se crea y se siembra sola en el arranque si no existe.

## Protección de rutas server-side (por qué no middleware)

En Next.js 16 la protección se hace server-side, en cada layout o página protegida, verificando la sesión con next-auth y exigiendo el rol correspondiente. No se usa middleware ni proxy porque:

- el middleware corre en el runtime Edge, donde `better-sqlite3` no funciona;
- next-auth v5 en middleware agrega configuración y fricción extra sin ventaja aquí;
- la verificación server-side es directa: se valida el JWT (que lleva el `role`) y se redirige o se responde 401 en el mismo request que dibuja la página.

El patrón es uno solo: "si el rol del token no está en el conjunto permitido para esta ruta, redirigir".

## Seguridad

- Contraseñas hasheadas con bcryptjs; nunca en texto plano.
- Toda entrada se valida con zod en el borde (cada server action / route handler).
- El primer admin se crea desde variables de entorno en el arranque; no hay seed hardcodeado en código.
- `AUTH_SECRET` (firma de sesiones) siempre por variable de entorno; los `.env*` están en `.gitignore` y nunca se commitean.
- El rol se lee del token firmado en el server; nunca de la URL ni de campos de formulario.

## Punto de cambio futuro

Con una sola instancia y menos de 100 socios, SQLite es correcto. Si la app pasara a múltiples réplicas (escritura concurrente), el cambio de motor a Postgres sería el punto de inflexión; hoy no se justifica.