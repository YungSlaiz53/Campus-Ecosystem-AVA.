# Offline Gemma 4 Model Directory

Place your downloaded **Gemma 4** or **Gemma 2** model file (`.gguf`) in this directory.

## Step-by-Step Offline Setup Guide

### 1. Download Gemma GGUF Model
Choose and download any Gemma GGUF quantized model file:
- **Gemma 4 / Gemma 2 2B / 9B GGUF** from Hugging Face:
  - Hugging Face Search: [https://huggingface.co/models?search=gemma+gguf](https://huggingface.co/models?search=gemma+gguf)
  - Recommended files: `gemma-2-2b-it-Q4_K_M.gguf` or `gemma-2-9b-it-Q4_K_M.gguf` or `gemma-4-it.gguf`.

### 2. Move File to this Directory
Move the downloaded `.gguf` file directly into this folder:
```
/models/
  └── gemma-2-2b-it-Q4_K_M.gguf   <-- Place file here
```

### 3. Run the Local Python Model Server
In your terminal, run:
```bash
python local_gemma_server.py
```

### 4. Install llama-cpp-python (Optional for GGUF Inference)
```bash
pip install llama-cpp-python
```

Once running, the Campus Ecosystem application automatically connects to `http://localhost:8000` or `http://localhost:11434` and uses your local Gemma 4 model with 100% offline privacy!
