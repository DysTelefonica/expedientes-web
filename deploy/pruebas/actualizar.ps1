# Actualiza el despliegue de pruebas: docker compose pull app + up -d y, solo en la
# primera instalacion (BD vacia), la siembra. La imagen de PostgreSQL solo se
# descarga en la primera instalacion o con -ActualizarDb. Pensado para el programador de
# tareas cada 2 minutos (ver registrar-tarea.ps1). Windows PowerShell 5.1.
# Codigos de salida: 0 = correcto o nada que hacer; 1 = error.
# El fichero es ASCII a proposito (PowerShell 5.1 lee sin BOM como ANSI).

param(
    [switch]$ActualizarDb,
    # Lo usa reiniciar-datos.ps1, que ya tiene el cerrojo: no se toma ni se suelta aqui.
    [switch]$CerrojoTomado
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2

$Carpeta = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $Carpeta

$DirLogs = Join-Path $Carpeta 'logs'
New-Item -ItemType Directory -Force -Path $DirLogs | Out-Null
$LogFile = Join-Path $DirLogs ('actualizar-{0}.log' -f (Get-Date -Format 'yyyyMMdd'))
$Secretos = @()
# Deben coincidir con POSTGRES_USER y POSTGRES_DB de compose.yml (los usa el psql de abajo).
$DbUsuario = 'expedientes'
$DbNombre = 'expedientes'
# Volumen de datos: <name>_pgdata de compose.yml.
$DbVolumen = 'expedientes-pruebas_pgdata'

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
if (-not $CerrojoTomado) {
    try {
        $cerrojo = [System.IO.File]::Open((Join-Path $Carpeta 'actualizar.lock'),
            [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite,
            [System.IO.FileShare]::None)
    } catch [System.IO.IOException] {
        Log 'Otra ejecucion sigue en curso; no se hace nada.'
        exit 0
    }
}

$codigoSalida = 0
try {
    # Rotacion de 14 dias.
    Get-ChildItem -LiteralPath $DirLogs -Filter 'actualizar-*.log' -File |
        Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-14) } |
        Remove-Item -Force

    if (-not (Test-Path -LiteralPath (Join-Path $Carpeta '.env'))) {
        throw 'Falta el fichero .env junto a compose.yml (plantilla: entorno.ejemplo).'
    }
    $Secretos = @('SESSION_SECRET', 'POSTGRES_PASSWORD', 'SEED_PASSWORD', 'SEED_ADMIN_PASSWORD') |
        ForEach-Object { LeerEnv $_ } | Where-Object { $_ }

    InvocarDocker @('info', '--format', '{{.ServerVersion}}') | Out-Null

    $antes = IdApp
    # Imagen que usa ahora el contenedor (para retirarla si la actualizacion la deja sin uso).
    $imagenAntes = ''
    if ($antes) {
        $imagenAntes = (InvocarDocker @('inspect', '-f', '{{.Image}}', $antes) | Select-Object -First 1).Trim()
    }
    # Pull rutinario solo de la app; la BD, en la primera instalacion (volumen inexistente) o con -ActualizarDb.
    $volumen = @(InvocarDocker @('volume', 'ls', '-q', '--filter', ('name=^{0}$' -f $DbVolumen)) | Where-Object { $_.Trim() })
    $servicios = @('app')
    if ($ActualizarDb -or $volumen.Count -eq 0) { $servicios = @('db', 'app') }
    InvocarDocker (@('compose', 'pull', '--quiet') + $servicios) | Out-Null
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

    # Retira la imagen anterior de la app (solo esa; nunca un prune global). Sin -f: si algo
    # aun la usa, docker se niega y solo se avisa en el log.
    if ($recreado -and $imagenAntes) {
        $imagenNueva = (InvocarDocker @('inspect', '-f', '{{.Image}}', $despues) | Select-Object -First 1).Trim()
        if ($imagenNueva -ne $imagenAntes) {
            $bytes = 0
            $t = Ejecutar 'docker' @('image', 'inspect', '-f', '{{.Size}}', $imagenAntes)
            if ($t.Codigo -eq 0) { $bytes = [int64](($t.Salida | Select-Object -First 1).Trim()) }
            $r = Ejecutar 'docker' @('rmi', $imagenAntes)
            if ($r.Codigo -eq 0) {
                Log ('Imagen anterior retirada: {0} MB liberados (como maximo).' -f [math]::Round($bytes / 1MB))
            } else {
                Log 'AVISO: no se pudo retirar la imagen anterior (sigue en uso o tiene otra etiqueta).'
            }
        }
    }

    # Primera instalacion: BD sin usuarios. Se comprueba en cada ejecucion para que
    # una siembra fallida se reintente sola en la siguiente vuelta.
    $n = (InvocarDocker @('compose', 'exec', '-T', 'db', 'psql', '-U', $DbUsuario, '-d', $DbNombre,
            '-tA', '-c', 'SELECT count(*) FROM expedientes.usuarios') | Select-Object -First 1).Trim()
    if ($n -eq '0') {
        $pwTramitadoras = LeerEnv 'SEED_PASSWORD'
        $pwAdmins = LeerEnv 'SEED_ADMIN_PASSWORD'
        if (-not $pwTramitadoras -or -not $pwAdmins) {
            throw 'SEED_PASSWORD y SEED_ADMIN_PASSWORD deben estar definidos en el fichero de entorno; no se siembra.'
        }
        Log 'BD vacia: primera instalacion, se ejecuta la siembra.'
        # Los valores solo existen en el entorno de este proceso durante la llamada; "-e NOMBRE" sin
        # valor los hereda, asi que ni viajan por la linea de ordenes ni quedan en el contenedor app.
        $env:SEED_PASSWORD = $pwTramitadoras
        $env:SEED_ADMIN_PASSWORD = $pwAdmins
        $argsSiembra = @('compose', 'exec', '-T', '-e', 'ALLOW_DEV_SEED=1', '-e', 'SEED_REQUIRE_PASSWORD=1', '-e', 'SEED_PASSWORD',
            '-e', 'SEED_ADMIN_PASSWORD')
        # Correos opcionales de la tramitadora y la administradora de demostracion.
        foreach ($nombre in 'SEED_TRAMITADORA_EMAIL', 'SEED_ADMIN_EMAIL') {
            $valor = LeerEnv $nombre
            if ($valor) {
                Set-Item -Path "Env:\$nombre" -Value $valor
                $argsSiembra += @('-e', $nombre)
            }
        }
        try {
            InvocarDocker ($argsSiembra + @('app', 'node', 'dist/server/seed.js')) | Out-Null
        } finally {
            Remove-Item Env:\SEED_PASSWORD, Env:\SEED_ADMIN_PASSWORD, Env:\SEED_TRAMITADORA_EMAIL, Env:\SEED_ADMIN_EMAIL -ErrorAction SilentlyContinue
        }
        Log 'Siembra terminada.'
    } elseif ($recreado) {
        Log 'Actualizado.'
    } else {
        Log 'Sin cambios.'
    }
} catch {
    Log ('ERROR: ' + $_.Exception.Message)
    $codigoSalida = 1
} finally {
    if ($cerrojo) { $cerrojo.Dispose() }
}
exit $codigoSalida
