# JJS Manage - Live Server & Access Monitor
$Host.UI.RawUI.WindowTitle = "JJS Manage - Server & Access Monitor"

# Path ke active_users.json
$jsonPath = Join-Path $PSScriptRoot "active_users.json"

function Show-Monitor {
    Clear-Host
    $now = Get-Date
    $dateStr = $now.ToString("yyyy-MM-dd HH:mm:ss")
    
    # Cek port 3000
    $listenConn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    
    Write-Host "==========================================================================================" -ForegroundColor Cyan
    Write-Host "                         JJS MANAGE - SERVER & ACCESS MONITOR                             " -ForegroundColor Cyan
    Write-Host "==========================================================================================" -ForegroundColor Cyan
    Write-Host " Waktu Cek     : $dateStr"
    Write-Host " Local Address : http://192.168.100.11:3000 / http://localhost:3000"
    
    if ($listenConn) {
        $pidNum = $listenConn.OwningProcess
        $proc = Get-Process -Id $pidNum -ErrorAction SilentlyContinue
        $memMB = if ($proc) { [math]::Round($proc.WorkingSet64 / 1MB, 1) } else { 0 }
        
        Write-Host " Status Server : " -NoNewline
        Write-Host "[ ONLINE ]" -ForegroundColor Green
        Write-Host " Process ID    : $pidNum"
        Write-Host " Penggunaan RAM: $memMB MB"
    } else {
        Write-Host " Status Server : " -NoNewline
        Write-Host "[ OFFLINE / MATI ]" -ForegroundColor Red
        Write-Host " Server tidak terdeteksi berjalan di port 3000." -ForegroundColor Yellow
        Write-Host " Mengaktifkan server otomatis di background..." -ForegroundColor Cyan

        $vbsPath = Join-Path $PSScriptRoot "start-background.vbs"
        if (Test-Path $vbsPath) {
            Start-Process "wscript.exe" -ArgumentList "`"$vbsPath`"" -WindowStyle Hidden
            Write-Host " Perintah start terkirim. Menunggu proses Next.js online..." -ForegroundColor DarkCyan
        }
        Write-Host "==========================================================================================" -ForegroundColor Cyan
        return
    }
    
    # 1. BACA DATA USER YANG LOGIN DARI active_users.json
    $userRecords = @()
    $userByIp = @{}
    if (Test-Path $jsonPath) {
        try {
            $rawJson = Get-Content $jsonPath -Raw -ErrorAction SilentlyContinue
            if ($rawJson) {
                $userRecords = $rawJson | ConvertFrom-Json
                foreach ($u in $userRecords) {
                    if ($u.ip) {
                        $userByIp[$u.ip] = $u
                    }
                }
            }
        } catch {}
    }
    
    Write-Host "==========================================================================================" -ForegroundColor Cyan
    Write-Host " [1] PENGGUNA YANG SEDANG LOGIN / MENGAKSES WEBSITE (NAMA USER & ROLE):" -ForegroundColor Yellow
    Write-Host "------------------------------------------------------------------------------------------"
    
    if ($userRecords -and $userRecords.Count -gt 0) {
        Write-Host ("{0,-22} {1,-10} {2,-20} {3,-20} {4,-16}" -f "Nama User", "Role", "IP Pengakses", "Halaman Terakhir", "Terakhir Akses") -ForegroundColor Gray
        Write-Host ("-" * 90) -ForegroundColor DarkGray
        
        foreach ($u in $userRecords) {
            $lastSeenDate = [DateTimeOffset]::FromUnixTimeMilliseconds($u.lastSeen).LocalDateTime
            $diffSec = [math]::Round(($now - $lastSeenDate).TotalSeconds)
            
            $agoText = if ($diffSec -lt 5) {
                "Baru saja"
            } elseif ($diffSec -lt 60) {
                "$diffSec dtk lalu"
            } elseif ($diffSec -lt 3600) {
                "$([math]::Round($diffSec / 60)) mnt lalu"
            } else {
                "$([math]::Round($diffSec / 3600)) jam lalu"
            }
            
            $displayName = if ($u.name -and $u.name -ne "-") {
                if ($u.username -and $u.username -ne "-" -and $u.username -ne $u.name) {
                    "$($u.name) ($($u.username))"
                } else {
                    $u.name
                }
            } else {
                $u.username
            }
            
            if ($displayName.Length -gt 21) {
                $displayName = $displayName.Substring(0, 18) + "..."
            }
            
            $ipDisplay = if ($u.ip.Length -gt 19) { $u.ip.Substring(0, 16) + "..." } else { $u.ip }
            $pathDisplay = if ($u.path.Length -gt 19) { $u.path.Substring(0, 16) + "..." } else { $u.path }
            $roleDisplay = if ($u.role) { $u.role } else { "-" }
            
            # Warna
            $color = if ($diffSec -lt 120) { "Green" } elseif ($diffSec -lt 600) { "White" } else { "DarkGray" }
            
            Write-Host ("{0,-22} {1,-10} {2,-20} {3,-20} {4,-16}" -f $displayName, $roleDisplay, $ipDisplay, $pathDisplay, $agoText) -ForegroundColor $color
        }
    } else {
        Write-Host " Belum ada riwayat aktivitas user yang tercatat." -ForegroundColor DarkGray
        Write-Host " (Nama user akan otomatis muncul saat ada yang membuka menu)" -ForegroundColor DarkGray
    }
    
    # 2. KONEKSI JARINGAN TCP PORT 3000
    Write-Host "==========================================================================================" -ForegroundColor Cyan
    Write-Host " [2] KONEKSI JARINGAN DETIK INI (TCP PORT 3000):" -ForegroundColor Yellow
    Write-Host "------------------------------------------------------------------------------------------"
    
    $activeConns = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Where-Object { $_.State -ne 'Listen' }
    
    if ($activeConns -and $activeConns.Count -gt 0) {
        $grouped = $activeConns | Group-Object RemoteAddress
        Write-Host ("{0,-18} {1,-20} {2,-10} {3,-18} {4,-6} {5,-14}" -f "IP Pengakses", "Nama User", "Role", "Kategori", "Jml", "Status TCP") -ForegroundColor Gray
        Write-Host ("-" * 90) -ForegroundColor DarkGray
        
        $totalConns = 0
        foreach ($g in $grouped) {
            $ip = $g.Name
            $count = $g.Count
            $totalConns += $count
            $states = ($g.Group.State | Select-Object -Unique) -join ", "
            
            $kategori = "Client Eksternal"
            if ($ip -like "127.0.0.1" -or $ip -like "::1") {
                $kategori = "Lokal (PC ini)"
            } elseif ($ip -like "192.168.*" -or $ip -like "10.*") {
                $kategori = "WiFi / LAN Kantor"
            } elseif ($ip -like "172.64.*" -or $ip -like "172.67.*" -or $ip -like "104.21.*" -or $ip -like "104.28.*") {
                $kategori = "Cloudflare Proxy"
            }
            
            # Cek data user berdasarkan IP
            $userName = "-"
            $userRole = "-"
            if ($userByIp.ContainsKey($ip)) {
                $matched = $userByIp[$ip]
                $userName = if ($matched.name) { $matched.name } else { $matched.username }
                $userRole = if ($matched.role) { $matched.role } else { "-" }
            }
            
            if ($userName.Length -gt 19) { $userName = $userName.Substring(0, 16) + "..." }
            $ipDisp = if ($ip.Length -gt 17) { $ip.Substring(0, 14) + "..." } else { $ip }
            
            Write-Host ("{0,-18} {1,-20} {2,-10} {3,-18} {4,-6} {5,-14}" -f $ipDisp, $userName, $userRole, $kategori, $count, $states) -ForegroundColor Green
        }
        Write-Host ("-" * 90) -ForegroundColor DarkGray
        Write-Host " Total IP Aktif: $($grouped.Count) perangkat  |  Total Koneksi: $totalConns" -ForegroundColor White
    } else {
        Write-Host " Tidak ada koneksi aktif detik ini." -ForegroundColor DarkGray
    }
    
    Write-Host "==========================================================================================" -ForegroundColor Cyan
    Write-Host " [Auto-refresh setiap 3 detik]  |  Tekan Ctrl + C di keyboard untuk keluar." -ForegroundColor DarkCyan
}

# Infinite loop with 3 seconds refresh
try {
    while ($true) {
        Show-Monitor
        Start-Sleep -Seconds 3
    }
} catch {
    # Exit gracefully
}
