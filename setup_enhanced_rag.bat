@echo off
echo ========================================
echo JobSphere Enhanced RAG Setup Script
echo ========================================
echo.

cd /d "%~dp0"

echo [1/6] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found. Please install Python 3.10+ first.
    pause
    exit /b 1
)
echo ✅ Python found

echo.
echo [2/6] Creating virtual environment...
if exist "venv" (
    echo Virtual environment already exists
) else (
    python -m venv venv
    echo ✅ Virtual environment created
)

echo.
echo [3/6] Activating virtual environment...
call venv\Scripts\activate.bat
echo ✅ Virtual environment activated

echo.
echo [4/6] Upgrading pip...
python -m pip install --upgrade pip
echo ✅ Pip upgraded

echo.
echo [5/6] Installing enhanced requirements...
echo Installing core dependencies...
pip install fastapi uvicorn python-multipart pydantic

echo Installing AI/ML libraries...
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

echo Installing quantization support...
pip install bitsandbytes accelerate transformers

echo Installing RAG components...
pip install chromadb sentence-transformers

echo Installing remaining dependencies...
pip install -r backend\requirements_enhanced.txt

echo ✅ All dependencies installed

echo.
echo [6/6] Setting up environment...
cd backend

if not exist ".env" (
    echo Creating .env file...
    echo HUGGINGFACE_TOKEN=your_token_here > .env
    echo ⚠️  Please add your Hugging Face token to backend\.env
) else (
    echo .env file already exists
)

echo.
echo ========================================
echo Setup Complete! 🎉
echo ========================================
echo.
echo Next steps:
echo 1. Add your Hugging Face token to backend\.env
echo 2. Start the backend: cd backend ^&^& python main.py
echo 3. Run tests: python test_enhanced_rag.py
echo 4. Start frontend: cd frontend ^&^& npm run dev
echo.
echo Features enabled:
echo ✅ 4-bit Quantized Llama 3.2 3B
echo ✅ Conversation Memory
echo ✅ Bias Filtering
echo ✅ Vector Search (ChromaDB)
echo ✅ Web Search Integration
echo ✅ RAG Pipeline
echo.
pause