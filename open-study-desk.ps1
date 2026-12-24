$ErrorActionPreference = 'Stop'
$url = 'http://127.0.0.1:47831'

function Test-StudyDesk {
    try {
        return (Invoke-RestMethod "$url/api/health" -TimeoutSec 1).app -eq 'MPSC Study Desk'
    } catch {
        return $false
    }
}

if (-not (Test-StudyDesk)) {
    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    if (-not $node) { throw 'Node.js is required to open the persistent Study Desk.' }
    $process = Start-Process -FilePath $node.Source -ArgumentList ('"{0}"' -f (Join-Path $PSScriptRoot 'study-server.cjs')) -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru
    for ($attempt = 0; $attempt -lt 30 -and -not (Test-StudyDesk); $attempt++) {
        if ($process.HasExited) { throw 'The Study Desk server could not start on port 47831.' }
        Start-Sleep -Milliseconds 150
    }
    if (-not (Test-StudyDesk)) { throw 'The Study Desk did not start.' }
}
Start-Process $url
