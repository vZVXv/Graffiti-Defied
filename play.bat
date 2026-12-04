@echo off
chcp 65001 >nul
setlocal
title Graffiti Defied — Local Server
echo === Запуск Graffiti Defied (локальный сервер для levels\Levels.mrg и mods\) ===
echo Закройте это окно после окончания игры.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
"$root = (Resolve-Path '%~dp0').Path; ^
$listener = New-Object System.Net.HttpListener; ^
$port = 8088; ^
while ($port -lt 8120) { ^
  try { $listener = New-Object System.Net.HttpListener; $listener.Prefixes.Add('http://127.0.0.1:' + $port + '/'); $listener.Start(); break } ^
  catch { $port++ } ^
}; ^
$url = 'http://127.0.0.1:' + $port + '/'; ^
Write-Host ('Сервер запущен: ' + $url); ^
Start-Process $url; ^
$mime = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.mrg'='application/octet-stream'; '.mrgz'='application/octet-stream'; '.wasm'='application/wasm'; '.png'='image/png'; '.svg'='image/svg+xml'; '.ico'='image/x-icon' }; ^
try { ^
  while ($listener.IsListening) { ^
    $ctx = $listener.GetContext(); ^
    $reqPath = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/')); ^
    if ([string]::IsNullOrEmpty($reqPath)) { $reqPath = 'index.html' }; ^
    $full = [System.IO.Path]::GetFullPath((Join-Path $root ($reqPath -replace '/', '\'))); ^
    if ($full.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $full -PathType Leaf)) { ^
      $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant(); ^
      $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }; ^
      $ctx.Response.Headers.Add('Cache-Control', 'no-store'); ^
      $fs = [System.IO.File]::OpenRead($full); ^
      $ctx.Response.ContentLength64 = $fs.Length; ^
      try { $fs.CopyTo($ctx.Response.OutputStream) } finally { $fs.Close() }; ^
    } else { ^
      $ctx.Response.StatusCode = 404; ^
    }; ^
    $ctx.Response.Close(); ^
  } ^
} finally { $listener.Stop() }"
