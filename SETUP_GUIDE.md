# Quick Setup Guide - Installing RAG Dependencies

## Current Status
Your backend is running in **fallback mode** without RAG features because dependencies are missing.

## What You Need to Install

### Option 1: Install Everything (Recommended for Full Features)
```powershell
# Stop the running backend first (Ctrl+C in the terminal where it's running)

# Install all dependencies (this will take 10-15 minutes)
pip install --no-cache-dir torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
pip install --no-cache-dir chromadb sentence-transformers duckduckgo-search
pip install --no-cache-dir transformers bitsandbytes accelerate
```

### Option 2: Test Without Llama Model (Faster, Limited Features)
```powershell
# Just install these for basic RAG features
pip install --no-cache-dir chromadb sentence-transformers duckduckgo-search

# This gives you:
# ✅ Conversation memory
# ✅ Bias filtering
# ✅ Vector search
# ✅ Web search
# ❌ Llama 3.2 3B model (will use fallback responses)
```

## After Installation

1. **Restart the backend:**
   ```powershell
   py main.py
   ```

2. **Look for these success messages:**
   ```
   ✅ Conversation Manager initialized
   ✅ RAG Agent initialized successfully with bias filtering
   ```

3. **If you installed torch:**
   ```
   🦙 Loading Llama 3.2 3B model with 4-bit quantization...
   ✅ SUCCESS: Llama 3.2 3B model loaded with 4-bit quantization
   📊 Memory footprint: ~2.5GB (75% reduction from full precision)
   ```

## Testing Without Full Installation

Even without torch/Llama, you can test:
- ✅ **Conversation Memory** - The session tracking will work
- ✅ **Bias Filtering** - Sensitive queries will be filtered
- ⚠️ **Responses** - Will use fallback responses (not Llama-generated)

## Troubleshooting

### Permission Errors
If you get permission errors:
```powershell
pip install --no-cache-dir --user <package-name>
```

### Slow Downloads
PyTorch is ~2.7GB, so it takes time. Be patient!

### Check What's Installed
```powershell
pip list | Select-String "torch|chroma|sentence"
```

## Current Installation Progress

You're currently installing:
- chromadb
- sentence-transformers  
- duckduckgo-search

This should complete in a few minutes. After this, you'll still need to install torch for the Llama model.

## Quick Test (After chromadb installs)

1. Restart backend: `py main.py`
2. Check logs for: `✅ Conversation Manager initialized`
3. If you see that, conversation memory is working!
4. Test in frontend - ask multiple related questions

## Full Features Require

- ✅ chromadb (installing now)
- ✅ sentence-transformers (installing now)
- ✅ duckduckgo-search (installing now)
- ❌ torch (~2.7GB download)
- ❌ transformers
- ❌ bitsandbytes
- ❌ accelerate

**Recommendation:** Test with what's installing now, then decide if you want to install torch (takes ~15 minutes).
