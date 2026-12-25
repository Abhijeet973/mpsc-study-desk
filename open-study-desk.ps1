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
    $nodePath = Join-Path $PSScriptRoot 'runtime\node.exe'
    if (-not (Test-Path -LiteralPath $nodePath -PathType Leaf)) {
        $node = Get-Command node.exe -ErrorAction SilentlyContinue
        if (-not $node) { throw 'Use the Windows portable ZIP from GitHub Releases, or install Node.js to run the source download.' }
        $nodePath = $node.Source
    }
    $process = Start-Process -FilePath $nodePath -ArgumentList ('"{0}"' -f (Join-Path $PSScriptRoot 'study-server.cjs')) -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru
    for ($attempt = 0; $attempt -lt 30 -and -not (Test-StudyDesk); $attempt++) {
        if ($process.HasExited) { throw 'The Study Desk server could not start on port 47831.' }
        Start-Sleep -Milliseconds 150
    }
    if (-not (Test-StudyDesk)) { throw 'The Study Desk did not start.' }
}
Start-Process $url
