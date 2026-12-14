# Desarrollo con Docker

Requisitos: Docker Desktop con Docker Compose y pnpm 12.28.0.

Desde PowerShell en la raíz del repositorio, inicia front, API, PostgreSQL y los certificados de desarrollo con:

```sh
.\iniciar-docker.ps1
```

- Front: https://IP-LOCAL-DE-ESTA-PC:3000 (el script muestra la IP)
- API: https://IP-LOCAL-DE-ESTA-PC:3001
- PostgreSQL: puerto interno 5432

Compose crea un certificado autofirmado para `localhost` y la IP local detectada en un volumen Docker y conserva los datos de PostgreSQL en otro volumen. Desde otros equipos, abre la URL con esa IP y acepta/confía el certificado autofirmado en el navegador. Ambos equipos deben estar en la misma red y el firewall de Windows debe permitir los puertos TCP 3000 y 3001. Las credenciales de PostgreSQL definidas en Compose son solo para desarrollo.

Para instalar las dependencias de ambos proyectos desde la raíz sin Docker:

```sh
pnpm install
```

Para detener los servicios, ejecuta `docker compose down`. Los volúmenes persisten; `docker compose down -v` también elimina los certificados y los datos locales de la base.
