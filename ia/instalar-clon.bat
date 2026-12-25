@echo off
rem Armonia - instala "tu voz clonada" (Seed-VC, GPL-3.0) en %LOCALAPPDATA%\Armonia\ia\clon
rem Gratis. Se puede volver a ejecutar: salta lo que ya este hecho.
setlocal EnableExtensions
if not defined SystemRoot set "SystemRoot=C:\Windows"
set "PATH=%SystemRoot%\System32;%SystemRoot%;%SystemRoot%\System32\WindowsPowerShell\v1.0;%SystemRoot%\System32\Wbem;%PATH%"
chcp 65001 >nul
rem no mezclar con paquetes del Python del usuario
set "PYTHONNOUSERSITE=1"
title Armonia - instalando tu voz clonada
set "SRC=%~dp0"
set "CL=%LOCALAPPDATA%\Armonia\ia\clon"
set "PY=%CL%\python\python.exe"
set "PYVER=3.11.9"
set "LOGF=%USERPROFILE%\Downloads\armonia-clon-instalacion.txt"
if not exist "%USERPROFILE%\Downloads" set "LOGF=%CL%\instalacion.txt"
if not exist "%CL%" mkdir "%CL%"
cd /d "%CL%"

echo ==================================================================
echo   Armonia - tu voz clonada (gratis, en tu PC)
echo ==================================================================
echo   Se instala en: %CL%
echo   Registro:      %LOGF%
echo   La primera vez descarga unos 5 GB. Deja esta ventana abierta.
echo.
echo [%date% %time%] Instalacion del clon de voz > "%LOGF%"

where curl.exe >nul 2>&1 || (call :fallo "Este Windows no tiene curl.exe." & goto :fin)

echo [1/5] Python %PYVER% propio para el clon...
if exist "%PY%" goto :py_ok
curl.exe -L --fail --retry 3 -o "%CL%\python.zip" "https://www.python.org/ftp/python/%PYVER%/python-%PYVER%-embed-amd64.zip" >> "%LOGF%" 2>&1 || (call :fallo "No se pudo descargar Python." & goto :fin)
if not exist "%CL%\python" mkdir "%CL%\python"
tar -xf "%CL%\python.zip" -C "%CL%\python" >> "%LOGF%" 2>&1 || powershell -NoProfile -Command "Expand-Archive -Force '%CL%\python.zip' '%CL%\python'" >> "%LOGF%" 2>&1
del /q "%CL%\python.zip" >nul 2>&1
powershell -NoProfile -Command "$f=Get-ChildItem '%CL%\python\python*._pth' | Select-Object -First 1; (Get-Content $f.FullName) -replace '^#\s*import site','import site' | Set-Content -Encoding ascii $f.FullName" >> "%LOGF%" 2>&1
curl.exe -L --fail --retry 3 -o "%CL%\get-pip.py" "https://bootstrap.pypa.io/get-pip.py" >> "%LOGF%" 2>&1 || (call :fallo "No se pudo descargar pip." & goto :fin)
"%PY%" "%CL%\get-pip.py" --no-warn-script-location >> "%LOGF%" 2>&1 || (call :fallo "No se pudo instalar pip." & goto :fin)
del /q "%CL%\get-pip.py" >nul 2>&1
:py_ok
if not exist "%PY%" (call :fallo "Python no quedo instalado." & goto :fin)
echo       OK

echo [2/5] PyTorch para tu tarjeta grafica (descarga grande, paciencia)...
set "TORCHIDX=https://download.pytorch.org/whl/cpu"
where nvidia-smi >nul 2>&1 && set "TORCHIDX=https://download.pytorch.org/whl/cu128"
echo       %TORCHIDX%
nvidia-smi --query-gpu=name,driver_version --format=csv,noheader >> "%LOGF%" 2>&1
"%PY%" -m pip install --no-warn-script-location torch==2.8.0 torchaudio==2.8.0 --index-url %TORCHIDX% >> "%LOGF%" 2>&1 || (call :fallo "No se pudo instalar PyTorch." & goto :fin)
echo       OK

echo [3/5] Librerias del clon de voz...
"%PY%" -m pip install --no-warn-script-location "numpy==1.26.4" "scipy>=1.10" "librosa==0.10.2.post1" "soundfile>=0.12.1" "pydub>=0.25.1" "huggingface-hub>=0.28.1,<1.0" "einops>=0.7" "munch>=4.0.0" "transformers==4.47.1" "accelerate>=0.33,<1.5" "PyYAML>=6.0" tqdm matplotlib onnxruntime >> "%LOGF%" 2>&1 || (call :fallo "No se pudieron instalar las librerias." & goto :fin)
"%PY%" -m pip install --no-warn-script-location --no-deps "seed-vc==0.4.3" >> "%LOGF%" 2>&1 || (call :fallo "No se pudo instalar Seed-VC." & goto :fin)
rem librerias que Seed-VC usa (sus audiotools) pero no declara
"%PY%" -m pip install --no-warn-script-location flatten-dict julius ffmpy importlib-resources rich tensorboard randomname argbind pyloudnorm markdown2 >> "%LOGF%" 2>&1 || (call :fallo "No se pudieron instalar las librerias extra de Seed-VC." & goto :fin)
copy /y "%SRC%clon\comprobar_clon.py" "%CL%\" >nul
"%PY%" "%CL%\comprobar_clon.py" >> "%LOGF%" 2>&1 || (call :fallo "Falta alguna libreria de Seed-VC (mira el registro)." & goto :fin)
echo       OK

echo [4/5] Motor del clon...
copy /y "%SRC%clon\armonia_clon.py" "%CL%\" >nul || (call :fallo "No encuentro armonia_clon.py junto al instalador." & goto :fin)
copy /y "%SRC%clon\LICENCIA-GPL3.txt" "%CL%\" >nul 2>&1
"%PY%" -c "import torch;print('torch',torch.__version__,'cuda',torch.version.cuda,'gpu',torch.cuda.is_available() and torch.cuda.get_device_name(0))" >> "%LOGF%" 2>&1
"%PY%" -c "import torch;print('      GPU:', torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'ninguna (usara el procesador)')"
echo       OK

echo [5/5] Descargando los modelos de voz (unos 2 GB)...
"%PY%" "%CL%\armonia_clon.py" --descargar >> "%LOGF%" 2>&1 || (call :fallo "No se pudieron cargar los modelos del clon." & goto :fin)
echo ok > "%CL%\instalado.txt"
echo [%date% %time%] Clon instalado bien >> "%LOGF%"
type "%CL%\armonia-clon.log" >> "%LOGF%" 2>nul
echo.
echo ==================================================================
echo   Listo. Vuelve a Armonia: Componer ^> Voz ^> "Tu voz clonada".
echo   Graba 10-30 s de tu voz y pulsa "Cantar mi cancion con IA".
echo ==================================================================
goto :fin

:fallo
echo.
echo   *** ERROR: %~1
echo   El detalle esta en: %LOGF%
echo   ^(Puedes volver a ejecutar este instalador: sigue donde se quedo.^)
echo [%date% %time%] ERROR: %~1 >> "%LOGF%"
type "%CL%\armonia-clon.log" >> "%LOGF%" 2>nul
exit /b 1

:fin
echo.
pause
endlocal
