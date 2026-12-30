; Actualización ligera de Armonía para Windows: solo cambia la app (app.asar), no el motor Electron.
; Se genera con:  makensis -DVER=8.2.0 -DASAR=build/Armonia/resources/app.asar updater.nsi
Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"

!ifndef VER
  !define VER "8.2.0"
!endif
!ifndef ASAR
  !define ASAR "build\Armonia\resources\app.asar"
!endif
!ifndef OUTFILE
  !define OUTFILE "build\Armonia-${VER}-Actualizacion-Windows.exe"
!endif

!define APP "Armonía"
!define REGUN "Software\Microsoft\Windows\CurrentVersion\Uninstall\ArmoniaEstudio"

Name "${APP} ${VER} (actualización)"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\Armonia"
InstallDirRegKey HKCU "Software\Armonia" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${APP} ${VER}"
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "FileDescription" "Actualización de ${APP} a ${VER}"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"

!define MUI_ICON "app\icon.ico"
!define MUI_WELCOMEPAGE_TITLE "Actualizar ${APP} a ${VER}"
!define MUI_WELCOMEPAGE_TEXT "Esta actualización pequeña cambia solo la aplicación; tus canciones, ritmos y ajustes se conservan.$\r$\n$\r$\nNecesitas tener Armonía ya instalada. Si no la tienes, usa el instalador completo."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Armonia.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir Armonía"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_LANGUAGE "Spanish"

Function .onInit
  ${IfNot} ${FileExists} "$INSTDIR\Armonia.exe"
    MessageBox MB_ICONEXCLAMATION "No encuentro Armonía instalada en este equipo.$\r$\nInstálala primero con el instalador completo."
    Abort
  ${EndIf}
FunctionEnd

Section "Actualizar"
  ; cerrar Armonía si está abierta
  nsExec::Exec 'taskkill /IM Armonia.exe /F'
  Sleep 800
  SetOutPath "$INSTDIR\resources"
  File "${ASAR}"
  ; voz con IA: instaladores .bat, motor y clon (sin tocar lo ya descargado)
  SetOutPath "$INSTDIR\resources\ia"
  File /r "build\Armonia\resources\ia\*"
  WriteRegStr HKCU "${REGUN}" "DisplayVersion" "${VER}"
SectionEnd
