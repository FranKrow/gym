# My Gym

My Gym es un sistema de gestión para un gimnasio de menos de 100 socios: socios, mensualidades, clases y control de acceso. Panel web interno completamente en español, pensado para un gimnasio chico operado por administración y recepción en mostrador.

La app es Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, con Drizzle ORM + SQLite y next-auth v5. Se despliega en un VPS con Dokploy (Docker multi-stage, TLS y reverse proxy automáticos con Traefik). Dominio: https://gym.dafc.dev

## Estado actual: Release 1 (socios y planes)

El proyecto está **desplegado en producción** (https://gym.dafc.dev) vía Dokploy, con redeploy automático desde `main`. Entregado y verificado:

- **Release 0 — Scaffold:** auth con roles (JWT), shell del panel, Dockerfile multi-stage (output standalone) + volumen persistente.
- **Release 1 — Socios y planes:** ABM de planes y socios, asignación de plan con vencimiento calculado y estado derivado (Sin plan / Activo / Vencido), búsqueda, "Mi cuenta" para el socio, stats reales en el dashboard y **migraciones versionadas** aplicadas al arranque (`src/db/migrate.ts`).

El plan completo de releases está en [docs/04-roadmap.md](docs/04-roadmap.md).

## Dónde quedamos (próximo paso)

**Release 2 — Pagos + ficha física (pendiente de implementar).** Alcance ya acordado:

- **Pagos:** registrar pago en **efectivo o transferencia** (admin y recepción). El nuevo vencimiento se extiende desde el **vencimiento actual** si el socio sigue activo, o **desde hoy** si está vencido. Lista de morosos, historial de pagos y recaudación del mes (dashboard con stats reales).
- **Ficha física:** histórico de mediciones por socio — **altura (cm), peso (kg), grasa corporal (%), cintura (cm), % músculo y notas** — visto como tabla cronológica + último valor destacado en `/socios/[id]` y resumen solo-lectura en "Mi cuenta".
- **Datos de prueba (scripts):** `scripts/seed-demo.mjs` (3 planes "Demo …" + 10 socios `gym1@gym.dafc.dev` … `gym10` con password `password!`, plus mediciones/pagos aleatorios) y `scripts/delete-demo.mjs` (los elimina todos y deja solo el admin). Se ejecutan localmente con `node scripts/…` y en prod por **Dokploy → Advanced → Run Command** (la BD vive en el volumen `/data`).

Los detalles y decisiones están en [docs/04-roadmap.md](docs/04-roadmap.md).

## Requisitos

- Node.js 24 o superior
- npm

## Puesta en marcha local

1. Copiar la configuración y ponerle valores reales (aunque sean locales):

   ```bash
   cp .env.example .env
   ```

   Claves principales:

   | Variable | Uso |
   | --- | --- |
   | `AUTH_SECRET` | secreto de firma de sesiones (generar con `openssl rand -base64 32`) |
   | `AUTH_URL` | URL base de la app (`http://localhost:3000` en local) |
   | `NEXTAUTH_URL` | alias de la anterior |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | primer usuario admin, creado en el arranque si no existe |
   | `DB_PATH` | ruta del archivo SQLite (`./data/gym.db` en local) |

2. Instalar dependencias:

   ```bash
   npm install
   ```

   Si npm bloquea los scripts de instalación de paquetes con binarios nativos, aprobarlos con `npm approve-scripts` o `npm install --install-scripts`.

3. Correr en modo desarrollo:

   ```bash
   npm run dev
   ```

4. Abrir `http://localhost:3000` e iniciar sesión en `/login` con el usuario admin definido en `ADMIN_EMAIL` / `ADMIN_PASSWORD`. En el primer arranque el server crea la base de datos y el admin.

Los archivos `.env*` no se versionan (ver `.gitignore`).

> **Troubleshooting: error de conexión tras el login en local.** Si al loguearte el navegador salta a otro puerto (p. ej. 3100) y marca error, es que tu `.env` tiene `AUTH_URL` con un puerto viejo. Solución: borrar `AUTH_URL` y `NEXTAUTH_URL` del `.env` local (con `trustHost: true` Auth.js usa el host real de la petición y funciona en cualquier puerto). En producción sí se setean al dominio.

## Scripts útiles

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | servidor de desarrollo |
| `npm run build` | build de producción |
| `npm start` | sirve el build de producción |
| `npm run lint` | ESLint |

## Estructura del repo

| Ruta | Contenido |
| --- | --- |
| `src/app` | rutas y páginas (App Router) |
| `public/` | assets estáticos |
| `Dockerfile` | imagen multi-stage de producción (output standalone) para Dokploy |
| `docs/` | documentación del proyecto |

## Deploy

El deploy en producción (Dokploy, dominio, volumen de base, TLS) está documentado en [docs/03-deploy-dokploy.md](docs/03-deploy-dokploy.md).

## Documentación

- [docs/01-requisitos.md](docs/01-requisitos.md) — alcance, roles y dirección visual.
- [docs/02-arquitectura.md](docs/02-arquitectura.md) — stack, modelo de datos y decisiones técnicas.
- [docs/03-deploy-dokploy.md](docs/03-deploy-dokploy.md) — deploy en Dokploy paso a paso.
- [docs/04-roadmap.md](docs/04-roadmap.md) — plan de releases.