; Instalador de Armonía para Windows (x64). Se genera con:  makensis -DVER=6.7.0 -DSRC=build/Armonia installer.nsi
; Instala por usuario (sin permisos de administrador) en %LOCALAPPDATA%\Programs\Armonia.
Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "FileFunc.nsh"

!ifndef VER
  !define VER "6.7.0"
!endif
!ifndef SRC
  !define SRC "build\Armonia"
!endif
!ifndef OUTFILE
  !define OUTFILE "build\Armonia-${VER}-Instalador-Windows.exe"
!endif

!define APP "Armonía"
!define EXE "Armonia.exe"
!define REGUN "Software\Microsoft\Windows\CurrentVersion\Uninstall\ArmoniaEstudio"

Name "${APP} ${VER}"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\Armonia"
InstallDirRegKey HKCU "Software\Armonia" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText "${APP} ${VER}"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=3082 "ProductName" "${APP}"
VIAddVersionKey /LANG=3082 "FileDescription" "Instalador de ${APP}"
VIAddVersionKey /LANG=3082 "FileVersion" "${VER}"
VIAddVersionKey /LANG=3082 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=3082 "LegalCopyright" "Armonía"

!define MUI_ICON "app\icon.ico"
!define MUI_UNICON "app\icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Bienvenido a ${APP} ${VER}"
!define MUI_WELCOMEPAGE_TEXT "Estudio de guitarra para aprender armonía y componer: escalas, 775 progresiones, acordes prestados, círculo de quintas, afinador, compositor de canciones y editor de tablaturas, arpegios y rasgueos.$\r$\n$\r$\nSi ya tienes una versión anterior instalada, se actualizará y tus canciones, ritmos y tablaturas se conservan.$\r$\n$\r$\nPulsa Siguiente para continuar."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir ${APP} ahora"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Armonía necesita Windows de 64 bits (10 u 11)."
    Abort
  ${EndIf}
FunctionEnd

Section "Armonía (obligatorio)" SecApp
  SectionIn RO
  ; cerrar la app si está abierta, para poder actualizar
  nsExec::Exec 'taskkill /F /IM ${EXE} /T'
  Sleep 600
  SetOutPath "$INSTDIR"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  File /r "${SRC}\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "Software\Armonia" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${REGUN}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${REGUN}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${REGUN}" "Publisher" "Armonía"
  WriteRegStr HKCU "${REGUN}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${REGUN}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGUN}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegStr HKCU "${REGUN}" "QuietUninstallString" '"$INSTDIR\Desinstalar.exe" /S'
  WriteRegDWORD HKCU "${REGUN}" "NoModify" 1
  WriteRegDWORD HKCU "${REGUN}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${REGUN}" "EstimatedSize" "$0"
  ; menú Inicio
  CreateDirectory "$SMPROGRAMS\Armonía"
  CreateShortcut "$SMPROGRAMS\Armonía\Armonía.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  CreateShortcut "$SMPROGRAMS\Armonía\Desinstalar Armonía.lnk" "$INSTDIR\Desinstalar.exe"
  !ifdef MANUAL
    File "/oname=$INSTDIR\Manual de Armonía.pdf" "${MANUAL}"
    CreateShortcut "$SMPROGRAMS\Armonía\Manual de Armonía.lnk" "$INSTDIR\Manual de Armonía.pdf"
  !endif
SectionEnd

Section "Acceso directo en el escritorio" SecDesk
  CreateShortcut "$DESKTOP\Armonía.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
SectionEnd

Section "Abrir archivos .armonia con doble clic" SecAssoc
  WriteRegStr HKCU "Software\Classes\.armonia" "" "Armonia.Cancion"
  WriteRegStr HKCU "Software\Classes\Armonia.Cancion" "" "Canción o tablatura de Armonía"
  WriteRegStr HKCU "Software\Classes\Armonia.Cancion\DefaultIcon" "" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "Software\Classes\Armonia.Cancion\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd

LangString DESC_App ${LANG_SPANISH} "Los archivos del programa."
LangString DESC_Desk ${LANG_SPANISH} "Pone un icono de Armonía en el escritorio."
LangString DESC_Assoc ${LANG_SPANISH} "Las canciones y tablaturas que te envíen por correo o WhatsApp se abren directamente en Armonía."
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecApp} $(DESC_App)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesk} $(DESC_Desk)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecAssoc} $(DESC_Assoc)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM ${EXE} /T'
  Sleep 500
  Delete "$DESKTOP\Armonía.lnk"
  RMDir /r "$SMPROGRAMS\Armonía"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${REGUN}"
  DeleteRegKey HKCU "Software\Armonia"
  ReadRegStr $0 HKCU "Software\Classes\.armonia" ""
  StrCmp $0 "Armonia.Cancion" 0 +2
    DeleteRegKey HKCU "Software\Classes\.armonia"
  DeleteRegKey HKCU "Software\Classes\Armonia.Cancion"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  ; los datos del usuario (canciones, ritmos) quedan en %APPDATA%\Armonía por si reinstala
SectionEnd
