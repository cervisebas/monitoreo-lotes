# Despliegue en Cloudflare Workers

Se mantienen Next.js y NestJS como dos Workers. Next.js se empaqueta con OpenNext; Nest usa el adaptador HTTP de Workers. Cloudflare sirve ambos por HTTPS. El API conserva PostgreSQL mediante Hyperdrive y guarda imágenes y el GeoJSON mutable en R2.

OpenNext compiló correctamente en este repositorio desde Windows, aunque recomienda WSL para evitar problemas de compatibilidad en builds futuros.

## Preparar recursos

1. Instala pnpm 12.28.0, inicia sesión con `pnpm exec wrangler login` y crea el bucket de archivos:

   ```sh
   pnpm exec wrangler r2 bucket create terratio-assets
   ```

2. Crea una configuración Hyperdrive conectada a tu PostgreSQL:

   ```sh
   pnpm exec wrangler hyperdrive create terratio-db --connection-string="postgres://USUARIO:CLAVE@HOST:5432/BASE?sslmode=require"
   ```

3. Copia el ID que devuelve Wrangler a `monitoreo-lotes-api/wrangler.toml`, reemplazando el ID de ejemplo `00000000000000000000000000000000`.
4. Ejecuta las migraciones contra esa misma base PostgreSQL. Define `DATABASE_URL` en el entorno local y ejecuta:

   ```sh
   pnpm --filter monitoreo-lotes-api drizzle:migrate
   ```

## Probar y desplegar

Para correr los dos Workers localmente, define `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` con una URL PostgreSQL accesible desde tu equipo y ejecuta `pnpm dev:workers`. En PowerShell:

```powershell
$env:CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE = "postgres://USUARIO:CLAVE@localhost:5432/BASE"
pnpm dev:workers
```

Para publicar primero el API y luego el front:

```sh
pnpm deploy:workers
```

El front llama al API mediante un service binding bajo `/api`, por lo que no hace falta configurar un dominio público adicional para el API.

## Datos existentes

Los archivos locales de `monitoreo-lotes-api/assets/monitoreo` no se suben automáticamente. Copia las imágenes que quieras conservar al bucket `terratio-assets`, usando las claves `monitoring/<nombre-de-archivo>`. El GeoJSON inicial se toma de `worker-assets/lotes.geojson`; el Worker crea su copia editable en R2 la primera vez que arranca.

Nest en Workers requiere `nodejs_compat` y tiene limitaciones frente a un proceso Node persistente. Cloudflare y Nest documentan que el Worker arranca Nest por isolate y que algunas funciones de Node no están disponibles; este API usa PostgreSQL vía Hyperdrive y R2 para evitar depender del disco local.
