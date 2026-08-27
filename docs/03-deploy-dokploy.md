# 03 — Deploy en Dokploy

Dokploy es un PaaS self-hosted sobre Docker y Traefik. Puede desplegar una aplicación a partir de un repositorio de GitHub: clona el repo, construye la imagen (aquí, desde el `Dockerfile`), la levanta conectada a un volumen persistente, y Traefik termina el TLS y enruta el dominio.

El resultado: guardás cambios en `main`, Dokploy redeployea y la app queda publicada en https://gym.dafc.dev con certificado TLS automático (Let's Encrypt).

## Prerrequisitos

- Instancia de Dokploy ya instalada y configurada.
- Acceso de Dokploy al repositorio `FranKrow/gym` (App/Personal Access Token de GitHub, o el Git Provider con acceso al repo).
- DNS: `gym.dafc.dev` apuntando al IP del VPS (registro A/CNAME), para que Dokploy pueda emitir el certificado.

## Paso a paso

### 1. Crear la aplicación vinculada al repositorio

- En Dokploy, crear un Proyecto (por ejemplo `gym`) y dentro una Application.
- En la configuración del Git, apuntar al repo `git@github.com:FranKrow/gym.git` (o `https://github.com/FranKrow/gym` si se usa token) y a la rama `main`.

### 2. Tipo de build: Dockerfile

- Build Type: `Dockerfile`.
- Build Path: `/`.
- Dokploy clona el repo y construye la imagen multi-stage definida en el `Dockerfile` (build de Next.js + output standalone con `server.js`).

### 3. Variables de entorno

En la pestaña Environment se definen (formato `CLAVE=valor`, una por línea):

```
AUTH_SECRET=<generar con: openssl rand -base64 32>
AUTH_URL=https://gym.dafc.dev
NEXTAUTH_URL=https://gym.dafc.dev
ADMIN_EMAIL=admin@gym.dafc.dev
ADMIN_PASSWORD=<contraseña fuerte del primer admin>
DB_PATH=/data/gym.db
```

- `AUTH_SECRET` debe ser único y no rotar sin motivo: si cambia, se invalidan todas las sesiones activas.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` son **bootstrap de un solo uso**: solo crean el admin en el primer arranque si no existe; el seed no sobrescribe y ninguna otra parte de la app los usa.
- **Tras el primer login exitoso: borrarlas de la pestaña Environment.** El login se valida contra el hash en la BD, no contra la env. Guardalas en un gestor de contraseñas por si algún día se pierde la BD (volumen vacío) y hay que re-sembrar el admin: en ese caso se re-agregan temporalmente, se redeployea y se vuelven a sacar.

### 4. Volumen persistente para la base

- En pestaña **Advanced → Volumes/Mounts** (no hay una pestaña "Volúmenes" propia), en la sección de volúmenes elegir tipo **Volume Mount**.
- Volume Name: `gym-data`. Mount Path: `/data`.
- La app escribe la SQLite en `/data/gym.db` (por `DB_PATH=/data/gym.db`).

> **Usar Volume Mount, no Bind Mount ni File Mount.** El contenedor corre como usuario no-root (uid 1001) y el volume nombrado hereda ese owner automáticamente. Un **Bind Mount** a un directorio del host conserva el owner del host y la app dará `SQLITE_CANTOPEN` a menos que el directorio del host pertenezca a uid 1001. El **File Mount** es para archivos de config puntuales, no para una carpeta de datos.

Este es el paso que evita perder la base en cada redeploy (ver troubleshooting).

### 5. Dominio y TLS

- Pestaña Domains, Add Domain: `gym.dafc.dev`.
- Dokploy agrega automáticamente las etiquetas de Traefik para enrutar el subdominio al contenedor y emite el certificado Let's Encrypt. No hace falta tocar el `Dockerfile` para esto: la app corre en el puerto interno 3000 (standalone `server.js`) y Traefik enruta hacia ahí.

### 6. Primer deploy y verificación

- Botón Deploy y seguir los logs en la pestaña Deployments.
- Cuando termine en verde, abrir https://gym.dafc.dev e iniciar sesión en `/login` con `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Verificar que la sesión persiste al recargar (JWT + cookie) y que no hay errores al escribir la base en `/data`.

### 7. Redeploys automáticos on push

- Con el repo conectado, un push a `main` dispara el redeploy (webhook / integración del Git Provider de Dokploy).
- Después de cada release hay que confirmar en prod que el deploy terminó bien y que la base sigue intacta.

### 8. Correr comandos en el contenedor (Run Command)

La base vive en el volumen `/data` montado dentro del contenedor, así que los comandos que escriben en la BD se ejecutan **dentro del contenedor**: **Advanced → Run Command**, con el node de la imagen (`cmd` deja la imagen como está, solo corre el comando). La imagen incluye `scripts/` (copiado por el `Dockerfile`) precisamente para esto.

- Datos de prueba (Release 2): `node scripts/seed-demo.mjs` crea 3 planes "Demo …", 10 socios `gym1@gym.dafc.dev` … `gym10` (password `password!` para todos) con planes, mediciones y pagos aleatorios.
- Para limpiar tras probar: `node scripts/delete-demo.mjs` borra esos socios, sus pagos y mediciones y los planes "Demo", dejando solo el admin.
- En local (opcional): `node scripts/seed-demo.mjs` corre contra el `DB_PATH` local.

### 9. Troubleshooting

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| Tras un redeploy no hay socios ni admin, todo vacío | La BD se perdió: falta el volumen montado en `/data` (la base vivía en el filesystem del contenedor) | Crear el volumen apuntando a `/data`, **re-agregar temporalmente `ADMIN_EMAIL`/`ADMIN_PASSWORD` (bootstrap)** y redeployear; la app recrea la tabla y el admin en el arranque. Luego volver a sacar las variables |
| El build falla en `npm install` (scripts de esbuild deshabilitados) | npm bloquea los install scripts de paquetes con binarios nativos | Correr `npm approve-scripts`, `npm install --install-scripts`, o habilitar la instalación de scripts en la config de build de la app |
| El sitio responde 404/502 | Traefik apunta a un puerto distinto al del server | La imagen standalone expone el puerto 3000 interno; verificar que el puerto del contenedor en el dominio sea 3000 |
| Certificado no emitido | El DNS de `gym.dafc.dev` aún no apunta al VPS | Verificar el registro A/CNAME, esperar propagación y redeployear |
| Se invalidan sesiones de todos al mismo tiempo | Cambio de `AUTH_SECRET` | Regenerar y redeployear; las sesiones nuevas usan la clave actual |