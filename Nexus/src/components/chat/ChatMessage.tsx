import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import { Bot, User, Copy, ThumbsUp, MoreHorizontal, Brain, Sparkles, Cpu, Zap, Braces, Flame } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { ChatMessageData } from '../../types';

export function ChatMessage({ message }: { message: ChatMessageData }) {
  const isUser = message.role === 'user';

  const MODEL_INFO: Record<string, {name: string, icon: any, color: string}> = {
    'anthropic/claude-3.5-sonnet': { name: 'Claude 3.5 Sonnet', icon: Brain, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    'google/gemini-2.5-pro': { name: 'Gemini', icon: Sparkles, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    'openai/gpt-4o': { name: 'GPT-4o', icon: Cpu, color: 'text-green-500 bg-green-500/10 border-green-500/20' },
    'x-ai/grok-3': { name: 'Grok', icon: Zap, color: 'text-orange-500 bg-orange-500/10 border-orange-500/20' },
    'meta-llama/llama-3.1-70b-instruct': { name: 'LLaMA', icon: Braces, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
    'mistralai/mistral-large': { name: 'Mistral', icon: Flame, color: 'text-red-500 bg-red-500/10 border-red-500/20' }
  };

  return (
    <div className={cn(
      "w-full py-6 px-4 md:px-0 transition-colors",
      isUser ? "bg-background" : "bg-card/50 border-y border-border shadow-sm"
    )}>
      <div className="max-w-3xl mx-auto flex gap-4 md:gap-6">
        <div className={cn(
          "w-8 h-8 flex items-center justify-center shrink-0 mt-0.5 shadow-sm",
          isUser ? "bg-foreground text-background rounded-full" : cn("rounded-xl border", MODEL_INFO[message.model || '']?.color || "bg-card text-foreground")
        )}>
          {isUser ? <User className="w-5 h-5" /> : (
            MODEL_INFO[message.model || '']?.icon 
              ? (() => { const Icon = MODEL_INFO[message.model || ''].icon; return <Icon className="w-5 h-5" />; })()
              : <Bot className="w-5 h-5" />
          )}
        </div>

        <div className="flex-1 space-y-2 overflow-hidden">
          <div className="flex items-center justify-between mt-1">
            <span className="font-bold text-lg text-foreground">
              {isUser ? 'You' : (message.model ? MODEL_INFO[message.model]?.name || 'Assistant' : 'Nexus Assistant')}
            </span>
            {message.tokenCount && (
              <span className="text-base text-foreground/60 font-mono bg-card px-2.5 py-0.5 rounded-full border border-border">
                ~{message.tokenCount} tokens
              </span>
            )}
          </div>
          <div className="prose prose-lg md:prose-xl dark:prose-invert max-w-none prose-pre:bg-black/90 prose-pre:border prose-pre:border-border prose-pre:p-6 prose-p:leading-relaxed prose-a:text-primary">
            <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
