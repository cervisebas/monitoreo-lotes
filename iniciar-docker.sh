
#!/bin/bash

set -e

# Obtener la interfaz de red utilizada por la ruta por defecto
interface=$(route -n get default 2>/dev/null |
  awk '/interface:/{print $2; exit}')

# Obtener la IPv4 de esa interfaz
localIp=$(ipconfig getifaddr "$interface" 2>/dev/null || true)

if [[ -z "$localIp" ]]; then
  echo "Error: No se pudo detectar la IP IPv4 local de la red." >&2
  exit 1
fi

# En caso de ejecutar solo local
# localIp="localhost"

export LOCAL_IP="$localIp"

echo "Iniciando Docker para https://${localIp}:3000"

docker compose up --build -d

echo "Frontend: https://${localIp}:3000"
echo "API:      https://${localIp}:3001"
