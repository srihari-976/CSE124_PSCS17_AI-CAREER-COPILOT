@echo off
echo Installing RAG Agent Dependencies...
echo ===================================
echo.

echo Step 1: Installing ChromaDB...
.\venv\Scripts\pip install chromadb

echo.
echo Step 2: Installing Sentence Transformers...
.\venv\Scripts\pip install sentence-transformers

echo.
echo Step 3: Installing DuckDuckGo Search...
.\venv\Scripts\pip install duckduckgo-search

echo.
echo Step 4: Installing LangChain...
.\venv\Scripts\pip install langchain langchain-community

echo.
echo ===================================
echo Installation Complete!
echo.
echo Next steps:
echo 1. Restart the backend server
echo 2. Run: python backend/populate_vectors.py
echo 3. Test the RAG agent
echo.
pause
