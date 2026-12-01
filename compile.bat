dism /Mount-Image /ImageFile:C:\Users\benj3\Desktop\ARDMX\WinPE\media\sources\boot.wim /index:1 /MountDir:C:\Users\benj3\Desktop\ARDMX\WinPE\mount
dotnet publish C:\Users\benj3\Desktop\ARDMX\ardmx_controller\ardmx_controller.csproj -c Release -r win-x64 --self-contained true -o C:\Users\benj3\Desktop\ARDMX\WinPE\mount\ARDMX
dism /Unmount-Image /MountDir:C:\Users\benj3\Desktop\ARDMX\WinPE\mount /commit
del C:\Users\benj3\Desktop\ARDMX\WinPE.iso
cmd /c "call "C:\Program Files (x86)\Windows Kits\10\Assessment and Deployment Kit\Deployment Tools\DandISetEnv.bat" && MakeWinPEMedia /ISO C:\Users\benj3\Desktop\ARDMX\WinPE C:\Users\benj3\Desktop\ARDMX\WinPE.iso"
powershell /c Stop-VM -Name MyVM2 -Force
powershell /c Remove-VMDvdDrive -VMName MyVM2 -ControllerNumber 1 -ControllerLocation 0
powershell /c Add-VMDvdDrive -VMName MyVM2 -ControllerNumber 1 -Path C:\Users\benj3\Desktop\ARDMX\WinPE.iso
powershell /c Start-VM -Name MyVM2
vmconnect localhost MyVM2