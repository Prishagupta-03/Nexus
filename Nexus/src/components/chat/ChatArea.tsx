import { useEffect, useRef } from 'react';
import { ChatMessage } from './ChatMessage';
import type { ChatMessageData } from '../../types';

export function ChatArea({ messages }: { messages: ChatMessageData[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center pt-20">
        <div className="text-center space-y-4 animate-fade-in">
          <div className="w-16 h-16 bg-card border border-border rounded-2xl mx-auto flex items-center justify-center shadow-lg">
            <span className="text-2xl font-bold bg-gradient-to-br from-primary to-purple-500 bg-clip-text text-transparent">N</span>
          </div>
          <h1 className="text-2xl font-semibold text-foreground">How can I help you today?</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto w-full" ref={scrollRef}>
      <div className="flex flex-col pb-36 pt-4 space-y-2">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
      </div>
    </div>
  );
}
