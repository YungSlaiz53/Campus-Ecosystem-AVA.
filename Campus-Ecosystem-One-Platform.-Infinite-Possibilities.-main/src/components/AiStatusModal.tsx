import React, { useState } from 'react';
import { X, Bot, Check, Server, RefreshCw, Cpu, ShieldCheck } from 'lucide-react';
import { AiConfig } from '../types';
import { saveAiConfig, checkAiHealth } from '../services/aiService';

interface AiStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  aiConfig: AiConfig;
  onConfigChange: (config: AiConfig) => void;
}

export const AiStatusModal: React.FC<AiStatusModalProps> = ({
  isOpen,
  onClose,
  aiConfig,
  onConfigChange
}) => {
  const [ollamaUrl, setOllamaUrl] = useState(aiConfig.ollamaUrl || 'http://localhost:11434');
  const [modelName, setModelName] = useState(aiConfig.modelName || 'gemma4');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSaveAndTest = async () => {
    setIsTesting(true);
    setTestResult(null);

    const updated: AiConfig = {
      ...aiConfig,
      ollamaUrl,
      modelName,
      provider: 'ollama'
    };

    saveAiConfig(updated);
    onConfigChange(updated);

    const health = await checkAiHealth();
    setIsTesting(false);
    if (health.online) {
      setTestResult(`Successfully connected to ${health.provider}! Models available: ${health.models.map((m: any) => m.name).join(', ')}`);
    } else {
      setTestResult(`Ollama not detected at ${ollamaUrl}. Seamlessly falling back to Gemma 4 Local Offline Engine.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#141821] border border-[#2A2E35] w-full max-w-lg rounded-2xl p-6 shadow-2xl relative text-white">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#9CA3AF] hover:text-white p-1 rounded-lg hover:bg-[#2A2E35] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 rounded-xl bg-[#F5C518]/15 text-[#F5C518] border border-[#F5C518]/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Offline Local AI Engine Setup</h3>
            <p className="text-xs text-[#9CA3AF]">Configure Ollama & Gemma 4 on localhost:11434</p>
          </div>
        </div>

        {/* Status Badge */}
        <div className="p-4 rounded-xl bg-[#0B0D11] border border-[#2A2E35] mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Server className="w-5 h-5 text-[#F5C518]" />
            <div>
              <div className="text-xs font-semibold text-white">{aiConfig.activeProviderName}</div>
              <div className="text-[11px] text-[#9CA3AF]">Privacy-first zero-cloud data processing</div>
            </div>
          </div>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Active
          </span>
        </div>

        {/* Ollama Form Settings */}
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">
              Ollama Local Host Endpoint
            </label>
            <input
              type="text"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              placeholder="http://localhost:11434"
              className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F5C518] font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] mb-1">
              Target Local LLM Model
            </label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full bg-[#0B0D11] border border-[#2A2E35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F5C518]"
            >
              <option value="gemma4">Gemma 4 (Recommended for Campus Super App)</option>
              <option value="gemma:2b">Gemma 2B (Lightweight)</option>
              <option value="llama3">Llama 3</option>
              <option value="mistral">Mistral 7B</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] leading-relaxed flex items-start gap-2">
            <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-purple-400" />
            <span>
              <strong>Python Offline Gemma Server:</strong> Run <code className="bg-[#0B0D11] px-1 py-0.5 rounded text-[#F5C518]">python local_gemma_server.py</code> on your PC after placing your downloaded Gemma 4 <code className="text-[#F5C518]">.gguf</code> model file in the <code className="bg-[#0B0D11] px-1 py-0.5 rounded text-[#F5C518]">./models/</code> directory for 100% offline model execution!
            </span>
          </div>

          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px] leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-blue-400" />
            <span>
              If local Python or Ollama is not active on your machine, Campus Ecosystem seamlessly uses the built-in local Gemma 4 Offline Engine so all quizzes, complaints, and navigation continue working instantly without internet.
            </span>
          </div>

          {testResult && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] leading-relaxed">
              {testResult}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-[#2A2E35]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#2A2E35] hover:bg-[#343A42] text-xs font-semibold text-white transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleSaveAndTest}
            disabled={isTesting}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#F5C518] hover:bg-[#D4A017] text-[#0B0D11] font-bold text-xs transition-all shadow-lg shadow-[#F5C518]/20 disabled:opacity-50"
          >
            {isTesting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Testing Local Connection...
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                Save & Test Ollama
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
