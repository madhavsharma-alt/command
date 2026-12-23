# Show one screen full-screen on Windows. $env:POS = "1920,0" picks a display by its top-left corner; $env:MODE = "factory" shows the factory line (1 to 4).
param([Parameter(Mandatory)][ValidateRange(0, 99)][int]$Seq, [string]$Server = "http://localhost:8050")
$b = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LocalAppData\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $b) { throw "Chrome or Edge not found" }
$page = if ($Seq -eq 0) { if ($env:MODE) { $env:MODE } else { "wall" } } else { "?seq=$Seq" + $(if ($env:MODE) { "&mode=$env:MODE" }) }  # 0 = all screens on one page
$pos = if ($env:POS) { $env:POS } else { "0,0" }
Start-Process $b -ArgumentList "--kiosk", "--no-first-run", "--no-default-browser-check", "--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows", "`"--user-data-dir=$env:TEMP\santa2050-$env:MODE$Seq-$(Get-Random)`"", "--window-position=$pos", "$Server/$page"
