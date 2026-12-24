param(
    [Parameter(Mandatory=$true)]
    [ValidatePattern('^\d+-\d+$')]
    [string]$Chapter,
    [string]$Chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$work = New-Item -ItemType Directory -Force -Path (Join-Path $root "tmp\pdfs\$Chapter")
$builder = Join-Path $root 'build-chapter-books.cjs'
$pdfinfo = (Get-Command pdfinfo).Source
$pdftoppm = (Get-Command pdftoppm).Source
$manifestJson = & node -e 'global.window = {}; require(process.argv[1]); console.log(JSON.stringify(window.TEXTBOOK[process.argv[2]]?.pdf ?? null));' (Join-Path $root 'textbook.js') $Chapter
if ($LASTEXITCODE -ne 0) { throw "Could not read the chapter book manifest." }
$manifest = $manifestJson | ConvertFrom-Json
if (-not $manifest) { throw "Chapter $Chapter has no book files." }

function Get-Locations([string]$Pdf) {
    $locations = @{}
    foreach ($line in (& $pdfinfo -dests $Pdf)) {
        if ($line -match '^\s*(\d+).*?"([^"]+)"\s*$') {
            $locations[$Matches[2]] = [int]$Matches[1]
        }
    }
    if ($LASTEXITCODE -ne 0 -or $locations.Count -eq 0) {
        throw "Missing named destinations in $Pdf"
    }
    return $locations
}

function Print-Book([string]$Name, [string]$Destination) {
    $html = [uri]::new((Join-Path $work.FullName "$Name.html"))
    $profile = Join-Path $work.FullName 'chrome'
    $argsForBook = @(
        '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
        "--user-data-dir=`"$profile`"", "--print-to-pdf=`"$Destination`"",
        '--no-pdf-header-footer', $html.AbsoluteUri
    )
    $process = Start-Process -FilePath $Chrome -ArgumentList $argsForBook -WindowStyle Hidden -PassThru -Wait
    if ($process.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $Destination)) {
        throw "Chrome failed to print $Name"
    }
}

$names = @{}
foreach ($kind in @('notes', 'questions')) {
    if ($manifest.$kind -notmatch '^books/chapters/[a-zA-Z0-9_]+\.pdf$') {
        throw "Invalid chapter PDF location for $kind"
    }
    $names[$kind] = [IO.Path]::GetFileNameWithoutExtension($manifest.$kind)
}

& node $builder $work.FullName $Chapter
if ($LASTEXITCODE -ne 0) { throw 'First book pass failed' }
$pagination = @{}
foreach ($kind in @('notes', 'questions')) {
    $name = $names[$kind]
    $pdf = Join-Path $work.FullName "$name-first.pdf"
    Print-Book $name $pdf
    $pagination[$kind] = Get-Locations $pdf
}

$pageMap = Join-Path $work.FullName 'pagination.json'
$pagination | ConvertTo-Json | Set-Content -LiteralPath $pageMap -Encoding ASCII
& node $builder $work.FullName $Chapter $pageMap
if ($LASTEXITCODE -ne 0) { throw 'Numbered book pass failed' }

foreach ($kind in @('notes', 'questions')) {
    $name = $names[$kind]
    $pdf = Join-Path $work.FullName "$name.pdf"
    Print-Book $name $pdf
    $final = Get-Locations $pdf
    foreach ($anchor in $pagination[$kind].Keys) {
        if ($final[$anchor] -ne $pagination[$kind][$anchor]) {
            throw "Pagination changed for $anchor in $name"
        }
    }
    & $pdfinfo $pdf | Select-String 'Pages:|Tagged:|Page size:'
    & $pdftoppm -r 68 -png $pdf (Join-Path $work.FullName $name)
    if ($LASTEXITCODE -ne 0) { throw "Rendering failed for $name" }
}

foreach ($kind in @('notes', 'questions')) {
    $pdf = Join-Path $work.FullName "$($names[$kind]).pdf"
    Copy-Item -LiteralPath $pdf -Destination (Join-Path $root $manifest.$kind)
}
