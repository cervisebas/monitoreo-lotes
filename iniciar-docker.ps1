$ErrorActionPreference = 'Stop'

$route = Get-NetRoute -DestinationPrefix '0.0.0.0/0' |
  Sort-Object RouteMetric, InterfaceMetric |
  Select-Object -First 1
$localIp = Get-NetIPAddress -AddressFamily IPv4 -InterfaceIndex $route.InterfaceIndex |
  Where-Object { $_.IPAddress -notlike '169.254.*' } |
  Select-Object -First 1 -ExpandProperty IPAddress

if (-not $localIp) {
  throw 'No se pudo detectar la IP IPv4 local de la red.'
}

# En caso de ejecutar solo local
# $localIp = "localhost"
$env:LOCAL_IP = $localIp
Write-Host "Iniciando Docker para https://${localIp}:3000"
docker compose up --build -d
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}
Write-Host "Frontend: https://${localIp}:3000"
Write-Host "API:      https://${localIp}:3001"
