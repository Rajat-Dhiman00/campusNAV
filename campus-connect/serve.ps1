param([int]$Port = 5173, [string]$Root = "c:\game\lpu-campus-connect\campus-connect")

$ip = [System.Net.IPAddress]::Loopback
$listener = $null

foreach ($p in @($Port, 8080, 3000, 5000)) {
    try {
        $listener = New-Object System.Net.Sockets.TcpListener($ip, $p)
        $listener.Start()
        $Port = $p
        break
    } catch {
        $listener = $null
    }
}

if ($null -eq $listener) {
    Write-Error "Could not bind to any port."
    exit 1
}

Write-Host "CAMPUS_CONNECT_SERVER_STARTED_PORT_$Port"

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".htm"  = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".ico"  = "image/x-icon"
    ".json" = "application/json; charset=utf-8"
}

$rootPath = [System.IO.Path]::GetFullPath($Root)

while ($true) {
    try {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $line = $reader.ReadLine()
        if (-not $line) {
            $client.Close()
            continue
        }

        # Parse GET /path HTTP/1.1
        $parts = $line.Split(' ')
        $reqPath = if ($parts.Length -ge 2) { $parts[1] } else { "/" }
        $urlPath = $reqPath.Split('?')[0].TrimStart('/')
        if ([string]::IsNullOrEmpty($urlPath) -or $urlPath -eq "/") {
            $urlPath = "index.html"
        }

        $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $urlPath))

        if ($fullPath.StartsWith($rootPath) -and (Test-Path $fullPath -PathType Leaf)) {
            $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
            $mime = $mimeTypes[$ext]
            if (!$mime) { $mime = "application/octet-stream" }
            $header = "HTTP/1.1 200 OK`r`nContent-Type: $mime`r`nContent-Length: $($bytes.Length)`r`nAccess-Control-Allow-Origin: *`r`nConnection: close`r`n`r`n"
            $hdrBytes = [System.Text.Encoding]::UTF8.GetBytes($header)
            $stream.Write($hdrBytes, 0, $hdrBytes.Length)
            $stream.Write($bytes, 0, $bytes.Length)
        } else {
            $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain`r`nContent-Length: $($notFound.Length)`r`nConnection: close`r`n`r`n"
            $hdrBytes = [System.Text.Encoding]::UTF8.GetBytes($header)
            $stream.Write($hdrBytes, 0, $hdrBytes.Length)
            $stream.Write($notFound, 0, $notFound.Length)
        }

        $stream.Flush()
        $client.Close()
    } catch {
        # ignore client disconnects
    }
}
