# Complete Installation Script for RAG Chatbot
# Run this after activating virtual environment

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Installing RAG Chatbot Dependencies" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Upgrade pip
Write-Host "[1/6] Upgrading pip..." -ForegroundColor Yellow
python.exe -m pip install --upgrade pip

# Step 2: Install PyTorch (CPU version - more compatible)
Write-Host ""
Write-Host "[2/6] Installing PyTorch (CPU version)..." -ForegroundColor Yellow
Write-Host "This may take 5-10 minutes..." -ForegroundColor Gray
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu

# Step 3: Install Transformers and related
Write-Host ""
Write-Host "[3/6] Installing Transformers..." -ForegroundColor Yellow
pip install transformers accelerate

# Step 4: Install ChromaDB and vector search
Write-Host ""
Write-Host "[4/6] Installing ChromaDB and embeddings..." -ForegroundColor Yellow
pip install chromadb sentence-transformers

# Step 5: Install web search
Write-Host ""
Write-Host "[5/6] Installing web search..." -ForegroundColor Yellow
pip install duckduckgo-search

# Step 6: Install other dependencies
Write-Host ""
Write-Host "[6/6] Installing remaining dependencies..." -ForegroundColor Yellow
pip install python-dotenv

# Verify installation
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Verifying Installation..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

python -c "import torch; print('✅ PyTorch:', torch.__version__)"
python -c "import transformers; print('✅ Transformers:', transformers.__version__)"
python -c "import chromadb; print('✅ ChromaDB: Installed')"
python -c "import sentence_transformers; print('✅ Sentence Transformers: Installed')"
python -c "from duckduckgo_search import DDGS; print('✅ DuckDuckGo Search: Installed')"

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Installation Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: py main.py" -ForegroundColor White
Write-Host "2. Look for: ✅ Conversation Manager initialized" -ForegroundColor White
Write-Host "3. Look for: ✅ RAG Agent initialized successfully" -ForegroundColor White
Write-Host "4. Look for: 🦙 Loading Llama 3.2 3B model..." -ForegroundColor White
Write-Host ""
