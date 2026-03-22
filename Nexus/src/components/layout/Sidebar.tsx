import { useState } from 'react';
import { Search, MessageSquare, PanelLeftClose } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Sidebar({ isOpen, onClose, chats = [], currentChatId, onLoadChat }: any) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChats = chats.filter((chat: any) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return chat.title.toLowerCase().includes(q) || 
           chat.messages.some((m: any) => m.content.toLowerCase().includes(q));
  });
  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 z-30 w-[260px] bg-card border-r border-border transform transition-transform duration-300 ease-in-out flex flex-col shadow-lg lg:shadow-none",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="p-4 flex items-center justify-between border-b border-border h-[52px]">
        <div className="flex items-center gap-2 font-medium text-foreground/80">
          <MessageSquare className="w-4 h-4" />
          Nexus History
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-card-hover rounded-md text-foreground/60 transition-colors cursor-pointer">
          <PanelLeftClose className="w-5 h-5" />
        </button>
      </div>

      <div className="p-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-foreground/40" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search keyword or tag..." 
            className="w-full bg-background border border-border rounded-md py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all text-foreground"
          />
        </div>
        <div className="flex gap-2 mt-3 overflow-x-auto pb-2 scrollbar-hide">
          {["React", "Research", "Docs", "Refactoring"].map(tag => (
            <button 
              key={tag} 
              onClick={() => setSearchQuery(prev => prev === tag ? '' : tag)}
              className={cn(
                  "px-2.5 py-1 text-xs font-medium border rounded-full whitespace-nowrap transition-all cursor-pointer shadow-sm",
                  searchQuery === tag 
                      ? "bg-primary text-background border-primary" 
                      : "bg-primary/10 text-primary border-primary/10 hover:bg-primary/20"
              )}>
              #{tag}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-6">
        <div>
          <h3 className="text-xs font-semibold text-foreground/50 mb-2 uppercase tracking-wider px-2">Local History (Anonymous)</h3>
          <div className="space-y-1">
            {filteredChats.length === 0 ? (
                <div className="px-2 py-3 text-xs text-foreground/40 italic">
                  {searchQuery ? "No chats found matching your search." : "No previous chats exist yet. Use the prompt box to start one."}
                </div>
            ) : filteredChats.map((chat: any) => (
               <button 
                key={chat.id}
                onClick={() => onLoadChat(chat.id)}
                className={cn(
                  "w-full text-left p-2 rounded-md transition-colors group cursor-pointer relative",
                  chat.id === currentChatId ? "bg-card-hover" : "hover:bg-card-hover"
                )}>
                 <div className="flex items-center justify-between text-sm">
                  <span className={cn("truncate pr-2 font-medium", chat.id === currentChatId ? "text-primary font-bold" : "text-foreground")}>{chat.title}</span>
                  <span className="text-[10px] text-foreground/40 shrink-0">{new Date(chat.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                   <span className="text-[10px] bg-foreground/5 text-foreground/60 px-1.5 rounded uppercase font-semibold truncate max-w-[120px]">
                      {chat.messages.length} messages
                   </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

    </aside>
  );
}
