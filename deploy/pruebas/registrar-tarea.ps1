# Registra (o con -Quitar elimina) la tarea programada que ejecuta actualizar.ps1
# cada 2 minutos. Windows PowerShell 5.1. ASCII a proposito.
#
# Decision: la tarea corre como el usuario actual y SOLO con la sesion iniciada
# (LogonType Interactive). Docker Desktop es una aplicacion de sesion de usuario:
# sin sesion no hay motor, asi que "tanto si inicia sesion como si no" no aporta
# nada y obligaria a guardar la contrasena de Windows en el programador. Si el
# equipo se reinicia, hay que iniciar sesion (y Docker Desktop debe arrancar con ella).
param(
    [switch]$Quitar
)

$ErrorActionPreference = 'Stop'
$Nombre = 'Expedientes web - Actualizar pruebas'

if ($Quitar) {
    if (Get-ScheduledTask -TaskName $Nombre -ErrorAction SilentlyContinue) {
        Unregister-ScheduledTask -TaskName $Nombre -Confirm:$false
        Write-Host "Tarea eliminada: $Nombre"
    } else {
        Write-Host "La tarea no existe: $Nombre"
    }
    exit 0
}

$script = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'actualizar.ps1'
if (-not (Test-Path -LiteralPath $script)) { throw "No encuentro $script" }

$accion = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument (
    '-NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "{0}"' -f $script)
$disparador = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 2)
$usuario = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $usuario -LogonType Interactive -RunLevel Limited
$ajustes = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable `
    -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 10)

Register-ScheduledTask -TaskName $Nombre -Action $accion -Trigger $disparador `
    -Principal $principal -Settings $ajustes -Force | Out-Null
Write-Host "Tarea registrada: $Nombre (cada 2 minutos, usuario $usuario, con la sesion iniciada)"
