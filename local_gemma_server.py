#!/usr/bin/env python3
"""
Local Offline Gemma 4 AI Model Server
=====================================
This Python script connects your downloaded Gemma 4 model (placed in the ./models/ folder)
to the Campus Ecosystem Web Application for 100% offline local AI execution.

How to Use:
1. Download a Gemma 4 or Gemma 2 GGUF model file (e.g. gemma-4-it.gguf or gemma-2-2b-it.gguf)
   from Hugging Face (https://huggingface.co/models?search=gemma+gguf) or Kaggle.
2. Place the downloaded .gguf file inside the `./models/` directory.
3. Install dependencies (if you want direct GPU/CPU GGUF inference):
   pip install llama-cpp-python
4. Run this server:
   python local_gemma_server.py
5. The web application will connect to http://localhost:8000 automatically!
"""

import os
import sys
import glob
import hmac
import json
from http.server import HTTPServer, BaseHTTPRequestHandler

# Configuration
PORT = 8000
MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")

# Global LLM instance
llm_instance = None
loaded_model_name = "None"

def load_local_model():
    global llm_instance, loaded_model_name
    
    if not os.path.exists(MODELS_DIR):
        os.makedirs(MODELS_DIR, exist_ok=True)
        print(f"[+] Created models directory at: {MODELS_DIR}")

    # Search for .gguf files or Hugging Face model folders inside models/
    gguf_files = glob.glob(os.path.join(MODELS_DIR, "*.gguf")) + glob.glob(os.path.join(MODELS_DIR, "**", "*.gguf"), recursive=True)
    
    if gguf_files:
        selected_model = gguf_files[0]
        loaded_model_name = os.path.basename(selected_model)
        print(f"\n[+] Found local Gemma GGUF model: {selected_model}")
        try:
            from llama_cpp import Llama
            print("[+] Loading model into memory with llama-cpp-python...")
            llm_instance = Llama(
                model_path=selected_model,
                n_ctx=4096,
                n_threads=os.cpu_count() or 4,
                verbose=False
            )
            print(f"[SUCCESS] Gemma 4 Model '{loaded_model_name}' successfully loaded and ready for offline inference!\n")
            return
        except ImportError:
            print("[!] 'llama-cpp-python' library not installed.")
            print("    To run true GPU/CPU GGUF offline inference, install it via: pip install llama-cpp-python")
        except Exception as e:
            print(f"[!] Error loading model with llama-cpp-python: {e}")
    else:
        print("\n" + "="*70)
        print(" [NOTICE] No .gguf model file detected in ./models/ folder.")
        print(" To run real offline Gemma 4 AI on your PC:")
        print("   1. Download a Gemma 4 or Gemma 2 GGUF file from Hugging Face.")
        print(f"   2. Save it directly to: {MODELS_DIR}")
        print("   3. Restart this script.")
        print("="*70 + "\n")

class LocalGemmaHandler(BaseHTTPRequestHandler):
    MAX_BODY_BYTES = 1_048_576  # 1 MB limit

    def _send_cors_headers(self):
        allowed_origin = os.environ.get("LOCAL_GEMMA_ALLOWED_ORIGIN", "http://localhost:3000")
        self.send_header("Access-Control-Allow-Origin", allowed_origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Vary", "Origin")

    def _is_authorized(self) -> bool:
        expected_key = os.environ.get("LOCAL_GEMMA_API_KEY", "").strip()
        if not expected_key:
            return True
        auth_header = self.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return False
        provided = auth_header[7:].strip()
        return hmac.compare_digest(provided, expected_key)

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        self._send_cors_headers()
        if not self._is_authorized():
            self.send_response(401)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Unauthorized"}).encode("utf-8"))
            return
        if self.path == "/api/health" or self.path == "/health" or self.path == "/api/tags":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            status = {
                "online": True,
                "provider": "Python Gemma 4 Local Server",
                "model_loaded": loaded_model_name,
                "models": [{"name": loaded_model_name if loaded_model_name != "None" else "gemma4"}]
            }
            self.wfile.write(json.dumps(status).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()

    def do_POST(self):
        self._send_cors_headers()
        if not self._is_authorized():
            self.send_response(401)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Unauthorized"}).encode("utf-8"))
            return
        if self.path == "/api/generate" or self.path == "/v1/chat/completions":
            try:
                content_length = int(self.headers.get("Content-Length", 0))
            except ValueError:
                self.send_response(400)
                self.end_headers()
                return

            if content_length < 0 or content_length > self.MAX_BODY_BYTES:
                self.send_response(413)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Request body too large"}).encode("utf-8"))
                return

            body_bytes = self.rfile.read(content_length)
            
            try:
                payload = json.loads(body_bytes.decode("utf-8"))
            except Exception:
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Invalid JSON body"}).encode("utf-8"))
                return

            prompt = payload.get("prompt", "")
            system_instruction = payload.get("systemInstruction", "")
            json_mode = payload.get("jsonMode", False)

            if not prompt and "messages" in payload:
                # OpenAI format
                messages = payload.get("messages", [])
                prompt = "\n".join([f"{m.get('role')}: {m.get('content')}" for m in messages])

            full_prompt = f"<|im_start|>system\n{system_instruction or 'You are Gemma 4, an AI assistant for Campus Ecosystem.'}<|im_end|>\n<|im_start|>user\n{prompt}<|im_end|>\n<|im_start|>assistant\n"

            res_text = ""

            if llm_instance is not None:
                try:
                    output = llm_instance(
                        full_prompt,
                        max_tokens=1024,
                        stop=["<|im_end|>", "User:", "\n\nUser:"],
                        echo=False
                    )
                    res_text = output["choices"][0]["text"].strip()
                except Exception as err:
                    print(f"[!] Error during inference: {err}")
                    res_text = "Gemma 4 Local Model inference error. Check local server logs."
            else:
                # Rule-based offline generator fallback if model file hasn't been placed in models/ directory yet
                res_text = generate_offline_fallback(prompt, json_mode)

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()

            response_data = {
                "response": res_text,
                "text": res_text,
                "source": f"Python Gemma 4 Local Model ({loaded_model_name})"
            }
            self.wfile.write(json.dumps(response_data).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()

def generate_offline_fallback(prompt: str, json_mode: bool) -> str:
    p_lower = prompt.lower()
    if json_mode or "quiz" in p_lower or "json" in p_lower:
        if "quiz" in p_lower or "lecture" in p_lower:
            return json.dumps({
                "summary": "Local Python Gemma 4 engine processed this material offline.",
                "keyConcepts": ["System Architecture", "Offline Execution", "Gemma 4 Local Model"],
                "quizzes": [
                    {
                        "id": "q1",
                        "question": "What is the primary advantage of connecting your local Gemma 4 model in Python?",
                        "options": [
                            "Zero internet dependency & maximum privacy",
                            "High cloud hosting costs",
                            "Requires constant internet streaming",
                            "Data is shared with third parties"
                        ],
                        "correctAnswerIndex": 0,
                        "explanation": "Local Python models process all data on your CPU/GPU with zero cloud telemetry."
                    }
                ]
            })
    return "Hello! I am Gemma 4 running through local_gemma_server.py. Place your downloaded .gguf model in the ./models/ directory to unlock full local AI capabilities!"

def main():
    load_local_model()
    bind_host = os.environ.get("LOCAL_GEMMA_HOST", "127.0.0.1")
    bind_port = int(os.environ.get("LOCAL_GEMMA_PORT", str(PORT)))
    server_address = (bind_host, bind_port)
    httpd = HTTPServer(server_address, LocalGemmaHandler)
    print(f"[+] Python Gemma 4 Offline Server listening on http://{bind_host}:{bind_port}")
    print(f"[+] Local API endpoint: http://{bind_host}:{bind_port}/api/generate")
    print("[+] Press Ctrl+C to stop the server.\n")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[-] Shutting down local Gemma server.")

if __name__ == "__main__":
    main()
