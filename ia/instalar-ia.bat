@echo off
rem Armonia - instala la voz con IA (Python + DiffSinger + voz CHiAKi) en %LOCALAPPDATA%\Armonia\ia
rem Todo es gratuito. Se puede volver a ejecutar: salta lo que ya este hecho.
setlocal EnableExtensions
if not defined SystemRoot set "SystemRoot=C:\Windows"
set "PATH=%SystemRoot%\System32;%SystemRoot%;%SystemRoot%\System32\WindowsPowerShell\v1.0;%SystemRoot%\System32\Wbem;%PATH%"
chcp 65001 >nul
title Armonia - instalando la voz con IA
set "SRC=%~dp0"
set "IA=%LOCALAPPDATA%\Armonia\ia"
set "PY=%IA%\python\python.exe"
set "PYVER=3.11.9"
set "VOZURL=https://huggingface.co/chiakic/chiaki-diffsinger/resolve/main/Chiaki.zip?download=true"
set "LOGF=%USERPROFILE%\Downloads\armonia-ia-instalacion.txt"
if not exist "%USERPROFILE%\Downloads" set "LOGF=%IA%\instalacion.txt"
if not exist "%IA%" mkdir "%IA%"
cd /d "%IA%"

echo ==================================================================
echo   Armonia - voz con IA que canta tu letra (gratis, en tu PC)
echo ==================================================================
echo   Se instala en: %IA%
echo   Registro:      %LOGF%
echo   La primera vez descarga unos 2-3 GB. Deja esta ventana abierta.
echo.
echo [%date% %time%] Instalacion de la voz con IA > "%LOGF%"
echo Carpeta: %IA% >> "%LOGF%"
ver >> "%LOGF%"

where curl.exe >nul 2>&1 || (call :fallo "Este Windows no tiene curl.exe. Necesitas Windows 10 o 11 actualizado." & goto :fin)

rem ---------------------------------------------------------------- 1. Python
echo [1/6] Python %PYVER% (privado, no toca tu sistema)...
if exist "%PY%" goto :py_ok
curl.exe -L --fail --retry 3 -o "%IA%\python.zip" "https://www.python.org/ftp/python/%PYVER%/python-%PYVER%-embed-amd64.zip" >> "%LOGF%" 2>&1 || (call :fallo "No se pudo descargar Python. Revisa la conexion a internet." & goto :fin)
if not exist "%IA%\python" mkdir "%IA%\python"
tar -xf "%IA%\python.zip" -C "%IA%\python" >> "%LOGF%" 2>&1 || powershell -NoProfile -Command "Expand-Archive -Force '%IA%\python.zip' '%IA%\python'" >> "%LOGF%" 2>&1
del /q "%IA%\python.zip" >nul 2>&1
powershell -NoProfile -Command "$f=Get-ChildItem '%IA%\python\python*._pth' | Select-Object -First 1; (Get-Content $f.FullName) -replace '^#\s*import site','import site' | Set-Content -Encoding ascii $f.FullName" >> "%LOGF%" 2>&1
curl.exe -L --fail --retry 3 -o "%IA%\get-pip.py" "https://bootstrap.pypa.io/get-pip.py" >> "%LOGF%" 2>&1 || (call :fallo "No se pudo descargar pip." & goto :fin)
"%PY%" "%IA%\get-pip.py" --no-warn-script-location >> "%LOGF%" 2>&1 || (call :fallo "No se pudo instalar pip." & goto :fin)
del /q "%IA%\get-pip.py" >nul 2>&1
:py_ok
if not exist "%PY%" (call :fallo "Python no quedo instalado." & goto :fin)
echo       OK

rem ---------------------------------------------------------------- 2. librerias
echo [2/6] Librerias basicas...
"%PY%" -m pip install --no-warn-script-location --upgrade numpy pyyaml >> "%LOGF%" 2>&1 || (call :fallo "No se pudieron instalar numpy y pyyaml." & goto :fin)
echo       OK

rem ---------------------------------------------------------------- 3. motor de IA para tu GPU
echo [3/6] Motor de IA para tu tarjeta grafica...
copy /y "%SRC%armonia_voz.py" "%IA%\" >nul
copy /y "%SRC%g2p-es.zip" "%IA%\" >nul
copy /y "%SRC%LICENCIA-OpenUtau.txt" "%IA%\" >nul 2>&1
copy /y "%SRC%comprobar_gpu.py" "%IA%\" >nul
set "GPU=ninguna"
where nvidia-smi >nul 2>&1 && set "GPU=nvidia"
if "%GPU%"=="nvidia" (
  nvidia-smi --query-gpu=name,driver_version --format=csv,noheader >> "%LOGF%" 2>&1
  echo       Tarjeta NVIDIA detectada: usare CUDA. Es una descarga grande, paciencia...
  "%PY%" -m pip uninstall -y onnxruntime onnxruntime-directml >> "%LOGF%" 2>&1
  "%PY%" -m pip install --no-warn-script-location --upgrade "onnxruntime-gpu[cuda,cudnn]" >> "%LOGF%" 2>&1
  "%PY%" "%IA%\comprobar_gpu.py" cuda >> "%LOGF%" 2>&1 && goto :gpu_ok
  echo       CUDA no funciona con el driver de esta tarjeta: uso DirectML, que tambien usa la GPU.
  echo       ^(Si actualizas el driver de NVIDIA y vuelves a ejecutar esto, ira mas rapido.^)
  "%PY%" -m pip uninstall -y onnxruntime-gpu >> "%LOGF%" 2>&1
)
"%PY%" -m pip install --no-warn-script-location --upgrade onnxruntime-directml >> "%LOGF%" 2>&1 || "%PY%" -m pip install --no-warn-script-location --upgrade onnxruntime >> "%LOGF%" 2>&1
"%PY%" "%IA%\comprobar_gpu.py" >> "%LOGF%" 2>&1 || (call :fallo "El motor de IA no arranca." & goto :fin)
:gpu_ok
"%PY%" "%IA%\comprobar_gpu.py" nombre
echo       OK

rem ---------------------------------------------------------------- 4. voz
echo [4/6] Voz CHiAKi (gratis, de su web oficial)...
if exist "%IA%\voz\*" (
  dir /s /b "%IA%\voz\dsconfig.yaml" >nul 2>&1 && goto :voz_ok
)
curl.exe -L --fail --retry 3 -o "%IA%\Chiaki.zip" "%VOZURL%" || (call :fallo "No se pudo descargar la voz CHiAKi." & goto :fin)
if not exist "%IA%\voz" mkdir "%IA%\voz"
tar -xf "%IA%\Chiaki.zip" -C "%IA%\voz" >> "%LOGF%" 2>&1 || powershell -NoProfile -Command "Expand-Archive -Force '%IA%\Chiaki.zip' '%IA%\voz'" >> "%LOGF%" 2>&1
dir /s /b "%IA%\voz\dsconfig.yaml" >nul 2>&1 || (call :fallo "La voz descargada no se pudo descomprimir." & goto :fin)
del /q "%IA%\Chiaki.zip" >nul 2>&1
:voz_ok
echo       OK

rem ---------------------------------------------------------------- 5. prueba
echo [5/6] Probando: la IA canta una frase...
if exist "%IA%\prueba.wav" del /q "%IA%\prueba.wav"
"%PY%" "%IA%\armonia_voz.py" --prueba >> "%LOGF%" 2>&1
if not exist "%IA%\prueba.wav" (call :fallo "La voz no consiguio cantar la prueba." & goto :fin)
echo       OK - abriendo prueba.wav para que la oigas
start "" "%IA%\prueba.wav"

rem ---------------------------------------------------------------- 6. listo
echo [6/6] Listo.
echo [%date% %time%] Instalacion terminada bien >> "%LOGF%"
type "%IA%\armonia-ia.log" >> "%LOGF%" 2>nul
echo.
echo ==================================================================
echo   La voz con IA esta instalada. Vuelve a Armonia:
echo   Componer ^> Voz ^> "Cantar mi cancion con IA".
echo   Voz: CHiAKi (DiffSinger) - credito: "Vocal: CHiAKi (DiffSinger)"
echo ==================================================================
goto :fin

:fallo
echo.
echo   *** ERROR: %~1
echo   El detalle esta en: %LOGF%
echo   ^(Puedes volver a ejecutar este instalador: sigue donde se quedo.^)
echo [%date% %time%] ERROR: %~1 >> "%LOGF%"
type "%IA%\armonia-ia.log" >> "%LOGF%" 2>nul
exit /b 1

:fin
echo.
pause
endlocal
