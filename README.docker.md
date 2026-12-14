# Desarrollo con Docker

Requisitos: Docker Desktop con Docker Compose y pnpm 12.28.0.

Desde la raíz del repositorio, inicia front, API, PostgreSQL y los certificados de desarrollo con:

```sh
docker compose up --build -d
```

- Front: https://localhost:3000
- API: https://localhost:3001
- PostgreSQL: puerto interno 5432

Compose crea un certificado autofirmado para `localhost` en un volumen Docker y conserva los datos de PostgreSQL en otro volumen. El navegador mostrará una advertencia hasta que confíes el certificado local. Las credenciales de PostgreSQL definidas en Compose son solo para desarrollo.

Para instalar las dependencias de ambos proyectos desde la raíz sin Docker:

```sh
pnpm install
```

Para detener los servicios, ejecuta `docker compose down`. Los volúmenes persisten; `docker compose down -v` también elimina los certificados y los datos locales de la base.
