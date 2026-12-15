# Reinicia los datos del despliegue de pruebas conservando las respuestas del catalogo
# (expedientes.catalogo_respuestas y expedientes.catalogo_cierres), que son datos reales:
#   1. toma el cerrojo de actualizar.ps1 y lo mantiene hasta acabar la importacion (la tarea
#      programada no puede reiniciar la app ni sembrar mientras tanto) y para la app;
#   2. exporta el catalogo a respaldos\catalogo-AAAAMMDD-HHMMSS.json (junto a este script) con un
#      contenedor de un solo uso, y lo comprueba con el esquema real; si algo falla, vuelve a
#      arrancar la app y se detiene SIN borrar nada;
#   3. docker compose down -v y .\actualizar.ps1 -CerrojoTomado (levanta, migra y siembra);
#   4. importa el respaldo sin pisar datos mas recientes y muestra los recuentos.
# Con -SoloImportar <fichero> solo hace el paso 4 (para reintentarlo). Los respaldos no se borran.
# Windows PowerShell 5.1. Codigos de salida: 0 = correcto; 1 = error.
# El fichero es ASCII a proposito (PowerShell 5.1 lee sin BOM como ANSI).

param(
    [string]$SoloImportar
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2

$Carpeta = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $Carpeta
$DirRespaldos = Join-Path $Carpeta 'respaldos'
$Cli = 'dist/server/catalogo-respaldo-cli.js'
$Respaldo = $null
$Destruido = $false
$AppParada = $false
$Cerrojo = $null

# Ejecuta un programa nativo, muestra su salida y devuelve @{ Codigo; Salida }. No lanza por escribir en stderr.
function Ejecutar([string]$Exe, [string[]]$Argumentos) {
    $previo = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $salida = @(& $Exe @Argumentos 2>&1 | ForEach-Object { "$_" })
        $codigo = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previo
    }
    foreach ($l in $salida) { if ($l.Trim()) { Write-Host ('  ' + $l) } }
    @{ Codigo = $codigo; Salida = $salida }
}

function InvocarDocker([string[]]$Argumentos) {
    $r = Ejecutar 'docker' $Argumentos
    if ($r.Codigo -ne 0) { throw ('docker {0} ha fallado (codigo {1})' -f $Argumentos[0], $r.Codigo) }
    $r.Salida
}

# Ejecuta la orden del CLI en un contenedor de un solo uso (mismo entorno que la app, sin tocar la app
# ni su entrada, que migraria y arrancaria el servidor) con la carpeta del fichero montada en /respaldos.
# Devuelve los dos recuentos (respuestas, cierres) que imprime el CLI; nunca se muestra el contenido.
function EjecutarCli([string]$Orden, [string]$Ruta, [bool]$Escribir) {
    $carpeta = Split-Path -Parent $Ruta
    $montaje = if ($Escribir) { '{0}:/respaldos' -f $carpeta } else { '{0}:/respaldos:ro' -f $carpeta }
    $salida = InvocarDocker @('compose', 'run', '--rm', '--no-deps', '-T', '--entrypoint', 'node',
        '-v', $montaje, 'app', $Cli, $Orden, ('/respaldos/' + (Split-Path -Leaf $Ruta)))
    $linea = $salida | Where-Object { $_ -match '^respaldo: \w+ (\d+) respuestas y (\d+) cierres' } | Select-Object -First 1
    if (-not $linea) { throw ('El CLI ({0}) no ha devuelto recuentos.' -f $Orden) }
    $null = $linea -match '(\d+) respuestas y (\d+) cierres'
    '{0}/{1}' -f $Matches[1], $Matches[2]
}

# Cerrojo de actualizar.ps1: mientras se tiene, la tarea programada no hace nada (no reinicia la app).
function TomarCerrojo {
    $limite = (Get-Date).AddMinutes(3)
    while ($true) {
        try {
            return [System.IO.File]::Open((Join-Path $Carpeta 'actualizar.lock'),
                [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite,
                [System.IO.FileShare]::None)
        } catch [System.IO.IOException] {
            if ((Get-Date) -gt $limite) { throw 'actualizar.ps1 sigue en curso; vuelve a intentarlo en unos minutos.' }
            Start-Sleep -Seconds 5
        }
    }
}

function Importar([string]$Ruta) {
    EjecutarCli 'comprobar' $Ruta $false | Out-Null
    EjecutarCli 'importar' $Ruta $false | Out-Null
}

try {
    if ($SoloImportar) {
        $Respaldo = (Resolve-Path -LiteralPath $SoloImportar).Path
        if (-not (Test-Path -LiteralPath $Respaldo) -or (Get-Item -LiteralPath $Respaldo).Length -eq 0) {
            throw 'El respaldo no existe o esta vacio.'
        }
        Write-Host ('Importando {0} ...' -f $Respaldo)
        Importar $Respaldo
        Write-Host 'Importacion terminada.'
        exit 0
    }

    # 1. Cerrojo y parada de la app: nadie puede guardar respuestas entre la exportacion y el borrado.
    #    La base de datos sigue en marcha para exportar.
    $Cerrojo = TomarCerrojo
    New-Item -ItemType Directory -Force -Path $DirRespaldos | Out-Null
    $Respaldo = Join-Path $DirRespaldos ('catalogo-{0}.json' -f (Get-Date -Format 'yyyyMMdd-HHmmss'))
    Write-Host 'Parando la app ...'
    $AppParada = $true
    InvocarDocker @('compose', 'stop', 'app') | Out-Null

    # 2. Exportar y comprobar con el esquema real, antes de cualquier paso destructivo.
    Write-Host 'Exportando el catalogo ...'
    $exportado = EjecutarCli 'exportar' $Respaldo $true
    if (-not (Test-Path -LiteralPath $Respaldo) -or (Get-Item -LiteralPath $Respaldo).Length -eq 0) {
        throw 'El respaldo no existe o esta vacio.'
    }
    $comprobado = EjecutarCli 'comprobar' $Respaldo $false
    if ($exportado -ne $comprobado) {
        throw ('El respaldo no coincide con lo exportado (exportado {0}, leido {1}).' -f $exportado, $comprobado)
    }
    Write-Host ('Respaldo guardado en {0}' -f $Respaldo)

    # 3. Reinicio, siempre con el cerrojo tomado (hasta el final de la importacion).
    Write-Host 'Borrando los datos y volviendo a sembrar ...'
    $Destruido = $true
    InvocarDocker @('compose', 'down', '-v') | Out-Null
    & (Join-Path $Carpeta 'actualizar.ps1') -CerrojoTomado
    if ($LASTEXITCODE -ne 0) { throw 'actualizar.ps1 ha fallado (mira logs\actualizar-AAAAMMDD.log).' }

    # La siembra ya ha terminado si hay usuarios; si otra ejecucion de la tarea programada
    # tenia el cerrojo, actualizar.ps1 no ha hecho nada y hay que esperarla.
    $limite = (Get-Date).AddMinutes(5)
    $n = ''
    do {
        $r = Ejecutar 'docker' @('compose', 'exec', '-T', 'db', 'psql', '-U', 'expedientes', '-d', 'expedientes',
            '-tA', '-c', 'SELECT count(*) FROM expedientes.usuarios')
        if ($r.Codigo -eq 0) { $n = ($r.Salida | Select-Object -First 1).Trim() }
        if ($n -and $n -ne '0') { break }
        Start-Sleep -Seconds 5
    } while ((Get-Date) -lt $limite)
    if (-not $n -or $n -eq '0') { throw 'La base no tiene usuarios tras la siembra.' }

    # 4. Importar.
    Write-Host 'Restaurando el catalogo ...'
    Importar $Respaldo
    Write-Host 'Reinicio terminado.'
    exit 0
} catch {
    Write-Host ('ERROR: ' + $_.Exception.Message)
    if ($AppParada -and -not $Destruido) {
        # Fallo antes de borrar: no se ha tocado ningun dato; se deja la app como estaba.
        Write-Host 'No se ha borrado nada. Arrancando la app de nuevo ...'
        Ejecutar 'docker' @('compose', 'start', 'app') | Out-Null
    }
    if ($Respaldo -and ($Destruido -or $SoloImportar) -and (Test-Path -LiteralPath $Respaldo)) {
        Write-Host ('Tu respaldo esta a salvo en {0}' -f $Respaldo)
        Write-Host ('Para reintentar solo la importacion: .\reiniciar-datos.ps1 -SoloImportar "{0}"' -f $Respaldo)
    }
    exit 1
}
finally {
    if ($Cerrojo) { $Cerrojo.Dispose() }
}
