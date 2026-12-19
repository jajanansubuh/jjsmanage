Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\selamat\.gemini\antigravity\scratch\jjsmanage"

' Cek apakah port 3000 sudah berjalan (LISTENING)
intReturn = WshShell.Run("cmd /c ""netstat -ano | findstr :3000 | findstr LISTENING""", 0, True)

' Jika belum aktif (exit code != 0), jalankan server Next.js di background
If intReturn <> 0 Then
    WshShell.Run "cmd /c """"C:\Program Files\nodejs\node.exe"" --unhandled-rejections=warn node_modules\next\dist\bin\next start -H 0.0.0.0 -p 3000 > server.log 2> server_error.log""", 0, False
End If
