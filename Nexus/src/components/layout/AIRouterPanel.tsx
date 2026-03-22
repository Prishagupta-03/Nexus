import { useState } from 'react';
import { Sparkles, ArrowRight, Bot, Zap, X, Loader2, Brain, Cpu, Braces, Flame } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

interface RouterResult {
  recommended_model: string;
  reason: string;
  confidence: number;
}

const MODEL_INFO: Record<string, {name: string, icon: any, color: string}> = {
  'anthropic/claude-3.5-sonnet': { name: 'Claude 3.5 Sonnet', icon: Brain, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
  'google/gemini-2.5-pro': { name: 'Gemini', icon: Sparkles, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
  'openai/gpt-4o': { name: 'GPT-4o', icon: Cpu, color: 'text-green-500 bg-green-500/10 border-green-500/20' },
  'x-ai/grok-3': { name: 'Grok', icon: Zap, color: 'text-orange-500 bg-orange-500/10 border-orange-500/20' },
  'meta-llama/llama-3.1-70b-instruct': { name: 'LLaMA', icon: Braces, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
  'mistralai/mistral-large': { name: 'Mistral', icon: Flame, color: 'text-red-500 bg-red-500/10 border-red-500/20' }
};

export function AIRouterPanel({ isOpen, onClose, onSelectModel }: { isOpen: boolean, onClose: () => void, onSelectModel: (model: string, prompt: string) => void }) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RouterResult | null>(null);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleRoute = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const { data, error } = await supabase.functions.invoke('router', {
        body: { prompt }
      });
      
      if (error) throw error;
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to route prompt');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = () => {
    if (result?.recommended_model) {
      onSelectModel(result.recommended_model, prompt);
      setPrompt("");
      setResult(null);
      onClose();
    }
  };

  return (
    <div className="absolute top-0 pt-[52px] left-0 w-full z-10 animate-slide-down origin-top pointer-events-none">
      <div className="bg-card/95 backdrop-blur-xl border-b border-border shadow-2xl pointer-events-auto relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-foreground/50 hover:text-foreground hover:bg-card-hover rounded-md transition-colors cursor-pointer">
          <X className="w-5 h-5" />
        </button>
        <div className="max-w-3xl mx-auto p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-xl border border-primary/20 shadow-inner">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">AI Router</h2>
                <p className="text-sm text-foreground/60 mt-0.5">Describe your task. We'll find the best model for the job.</p>
              </div>
            </div>
          </div>

          <div className="relative group flex flex-col gap-2">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Help me refactor this 500-line React component down to 200 lines..."
              className="w-full bg-background border-2 border-border/50 rounded-xl p-5 pr-[140px] text-sm focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 resize-none h-32 transition-all shadow-sm placeholder:text-foreground/30 text-foreground"
            />
            {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
            <button 
              onClick={handleRoute}
              disabled={loading || !prompt.trim()}
              className="absolute bottom-5 right-5 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-primary-hover focus:ring-0 disabled:opacity-50 transition-all cursor-pointer">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Routing...</>
              ) : (
                <>Find Match <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>

          {result && (
            <div className="mt-6 p-5 rounded-xl bg-card border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm relative overflow-hidden animate-fade-in">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
              <div className="flex items-start gap-4 pl-2">
                <div className={cn("w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 shadow-inner", MODEL_INFO[result.recommended_model]?.color || 'bg-foreground/10 text-foreground')}>
                  {MODEL_INFO[result.recommended_model]?.icon ? (
                    (() => { const Icon = MODEL_INFO[result.recommended_model].icon; return <Icon className="w-6 h-6" />; })()
                  ) : <Bot className="w-6 h-6" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                      <p className="text-base font-bold text-foreground">{MODEL_INFO[result.recommended_model]?.name || result.recommended_model}</p>
                      <span className="px-2 py-0.5 bg-green-500/10 text-green-500 rounded text-[10px] font-bold tracking-wider uppercase flex items-center gap-1">
                          <Zap className="w-3 h-3"/> {Math.round((result.confidence || 1) * 100)}% Match
                      </span>
                  </div>
                  <p className="text-sm text-foreground/70 leading-relaxed max-w-xl">{result.reason}</p>
                </div>
              </div>
              <button onClick={handleSelect} className="w-full sm:w-auto text-sm font-bold text-background bg-foreground px-5 py-2.5 rounded-lg hover:opacity-90 transition-opacity shadow-sm cursor-pointer whitespace-nowrap">
                Open in Model
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
