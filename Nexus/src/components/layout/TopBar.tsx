import { Menu, Plus, Settings, Sparkles, Sun, Moon, Brain, Cpu, Zap, Braces, Flame } from 'lucide-react';
import { cn } from '../../lib/utils';

const MODELS = [
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude', icon: Brain, color: 'text-amber-500' },
  { id: 'google/gemini-2.5-pro', name: 'Gemini', icon: Sparkles, color: 'text-blue-500' },
  { id: 'openai/gpt-4o', name: 'GPT-4o', icon: Cpu, color: 'text-green-500' },
  { id: 'x-ai/grok-3', name: 'Grok', icon: Zap, color: 'text-orange-500' },
  { id: 'meta-llama/llama-3.1-70b-instruct', name: 'LLaMA', icon: Braces, color: 'text-purple-500' },
  { id: 'mistralai/mistral-large', name: 'Mistral', icon: Flame, color: 'text-red-500' },
];

export function TopBar({ 
  activeModel, 
  setActiveModel, 
  toggleSidebar, 
  toggleRouter,
  theme,
  toggleTheme,
  onNewChat
}: any) {
  return (
    <header className="h-[52px] glass flex items-center justify-between px-4 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button onClick={toggleSidebar} className="p-2 hover:bg-card-hover rounded-md transition-colors text-foreground/80 cursor-pointer">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <img src="/nexus-logo.png" alt="Nexus Logo" className="w-8 h-8 rounded-full border-2 border-primary/20 shadow-sm" />
          <div className="font-bold text-xl tracking-tight text-foreground hidden sm:block">Nexus</div>
        </div>
      </div>

      <div className="hidden lg:flex items-center gap-1 bg-card/60 backdrop-blur-sm p-1 rounded-lg border border-border shadow-sm">
        {MODELS.map(model => (
          <button
            key={model.id}
            onClick={() => setActiveModel(model.id)}
            className={cn(
              "relative px-5 py-2.5 rounded-lg text-lg font-bold transition-all duration-200 cursor-pointer",
              activeModel === model.id 
                ? "bg-background shadow-sm text-foreground" 
                : "text-foreground/70 hover:text-foreground hover:bg-card-hover/50"
            )}
          >
            <div className="flex items-center gap-3">
              <model.icon className={cn("w-6 h-6", activeModel === model.id ? model.color : "text-foreground/50")} />
              {model.name}
            </div>
            {activeModel === model.id && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] rounded-t-full bg-primary" />
            )}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button 
          onClick={toggleRouter}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-primary/10 text-primary transition-colors text-sm font-medium border border-primary/20 cursor-pointer bg-primary/5"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">AI Router</span>
        </button>
        <button onClick={toggleTheme} className="p-2 hover:bg-card-hover rounded-md transition-colors text-foreground/80 cursor-pointer hidden sm:block">
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        <button className="p-2 hover:bg-card-hover rounded-md transition-colors text-foreground/80 cursor-pointer hidden sm:block">
          <Settings className="w-5 h-5" />
        </button>
        <button onClick={onNewChat} className="flex items-center gap-2 px-4 py-1.5 bg-foreground text-background rounded-md hover:opacity-90 transition-opacity text-sm font-medium ml-1 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Chat</span>
        </button>
      </div>
    </header>
  );
}
