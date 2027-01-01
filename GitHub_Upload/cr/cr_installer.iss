[Setup]
AppId={{F8FF23A9-330F-4498-8F80-4490FBAF3D93}
AppName=CR Sync
AppVersion=1.0
DefaultDirName={autopf}\CR Sync
PrivilegesRequired=lowest
OutputDir=.
OutputBaseFilename=CRSync_Setup
Compression=lzma2
SolidCompression=yes

[Files]
Source: "C:\E\CR Sync\dist\CR_Sync\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\CR Sync"; Filename: "{app}\CR_Sync.exe"
Name: "{autodesktop}\CR Sync"; Filename: "{app}\CR_Sync.exe"

[Run]
Filename: "{app}\CR_Sync.exe"; Description: "Open CR Sync"; Flags: nowait postinstall skipifsilent
