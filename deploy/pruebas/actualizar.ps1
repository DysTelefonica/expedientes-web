# Actualiza el despliegue de pruebas: docker compose pull + up -d y, solo en la
# primera instalacion (BD vacia), la siembra. Pensado para el programador de
# tareas cada 2 minutos (ver registrar-tarea.ps1). Windows PowerShell 5.1.
# Codigos de salida: 0 = correcto o nada que hacer; 1 = error.
# El fichero es ASCII a proposito (PowerShell 5.1 lee sin BOM como ANSI).

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2

$Carpeta = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $Carpeta

$DirLogs = Join-Path $Carpeta 'logs'
New-Item -ItemType Directory -Force -Path $DirLogs | Out-Null
$LogFile = Join-Path $DirLogs ('actualizar-{0}.log' -f (Get-Date -Format 'yyyyMMdd'))
$Secretos = @()

function Ocultar([string]$Texto) {
    foreach ($s in $Secretos) { if ($s) { $Texto = $Texto.Replace($s, '***') } }
    $Texto
}

function Log([string]$Mensaje) {
    $linea = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), (Ocultar $Mensaje)
    Add-Content -LiteralPath $LogFile -Value $linea -Encoding UTF8
}

# Ejecuta un programa nativo, registra su salida (sin secretos) y devuelve
# @{ Codigo = <exit code>; Salida = <lineas> }. No lanza por escribir en stderr.
function Ejecutar([string]$Exe, [string[]]$Argumentos) {
    $previo = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $salida = @(& $Exe @Argumentos 2>&1 | ForEach-Object { "$_" })
        $codigo = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previo
    }
    foreach ($l in $salida) { if ($l.Trim()) { Log ('  ' + $l) } }
    @{ Codigo = $codigo; Salida = $salida }
}

function InvocarDocker([string[]]$Argumentos) {
    $r = Ejecutar 'docker' $Argumentos
    if ($r.Codigo -ne 0) {
        throw ('docker {0} ha fallado (codigo {1})' -f $Argumentos[0], $r.Codigo)
    }
    $r.Salida
}

function IdApp {
    $r = Ejecutar 'docker' @('compose', 'ps', '-q', 'app')
    if ($r.Codigo -ne 0) { throw 'docker compose ps ha fallado' }
    (($r.Salida | Where-Object { $_.Trim() }) -join '').Trim()
}

# Lee un valor de .env sin imprimirlo.
function LeerEnv([string]$Clave) {
    $ruta = Join-Path $Carpeta '.env'
    foreach ($l in Get-Content -LiteralPath $ruta) {
        if ($l -match ('^\s*{0}\s*=(.*)$' -f [regex]::Escape($Clave))) {
            return $Matches[1].Trim().Trim('"').Trim("'")
        }
    }
    return ''
}

# Cerrojo: un segundo arranque encuentra el fichero abierto y se va sin hacer nada.
# Windows lo libera solo si el proceso muere, asi que nunca queda un cerrojo huerfano.
$cerrojo = $null
try {
    $cerrojo = [System.IO.File]::Open((Join-Path $Carpeta 'actualizar.lock'),
        [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite,
        [System.IO.FileShare]::None)
} catch [System.IO.IOException] {
    Log 'Otra ejecucion sigue en curso; no se hace nada.'
    exit 0
}

$salida = 0
try {
    # Rotacion de 14 dias.
    Get-ChildItem -LiteralPath $DirLogs -Filter 'actualizar-*.log' -File |
        Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-14) } |
        Remove-Item -Force

    if (-not (Test-Path -LiteralPath (Join-Path $Carpeta '.env'))) {
        throw 'Falta el fichero .env junto a compose.yml (plantilla: entorno.ejemplo).'
    }
    $Secretos = @('SESSION_SECRET', 'POSTGRES_PASSWORD', 'SEED_PASSWORD') |
        ForEach-Object { LeerEnv $_ } | Where-Object { $_ }

    InvocarDocker @('info', '--format', '{{.ServerVersion}}') | Out-Null

    $antes = IdApp
    InvocarDocker @('compose', 'pull', '--quiet') | Out-Null
    InvocarDocker @('compose', 'up', '-d', '--remove-orphans') | Out-Null
    $despues = IdApp
    if (-not $despues) { throw 'El contenedor app no existe tras docker compose up -d.' }
    $recreado = ($antes -ne $despues)
    if ($recreado) { Log 'Contenedor app recreado: la entrada ejecuta las migraciones al arrancar.' }

    # Espera a que la app este sana (las migraciones van antes de que arranque el servidor).
    $limite = (Get-Date).AddMinutes(3)
    do {
        $estado = (InvocarDocker @('inspect', '-f', '{{.State.Health.Status}}', $despues) | Select-Object -First 1).Trim()
        if ($estado -eq 'healthy') { break }
        Start-Sleep -Seconds 3
    } while ((Get-Date) -lt $limite)
    if ($estado -ne 'healthy') { throw ('La app no esta sana (estado: {0}).' -f $estado) }

    # Primera instalacion: BD sin usuarios. Se comprueba en cada ejecucion para que
    # una siembra fallida se reintente sola en la siguiente vuelta.
    $n = (InvocarDocker @('compose', 'exec', '-T', 'db', 'psql', '-U', 'expedientes', '-d', 'expedientes',
            '-tA', '-c', 'SELECT count(*) FROM expedientes.usuarios') | Select-Object -First 1).Trim()
    if ($n -eq '0') {
        if (-not (LeerEnv 'SEED_PASSWORD')) { throw 'SEED_PASSWORD no esta definido en .env; no se siembra.' }
        Log 'BD vacia: primera instalacion, se ejecuta la siembra.'
        # SEED_PASSWORD llega al contenedor desde .env via compose; no viaja por la linea de ordenes.
        InvocarDocker @('compose', 'exec', '-T', '-e', 'ALLOW_DEV_SEED=1', 'app', 'node', 'dist/server/seed.js') | Out-Null
        Log 'Siembra terminada.'
    } elseif ($recreado) {
        Log 'Actualizado.'
    } else {
        Log 'Sin cambios.'
    }
} catch {
    Log ('ERROR: ' + $_.Exception.Message)
    $salida = 1
} finally {
    if ($cerrojo) { $cerrojo.Dispose() }
}
exit $salida
