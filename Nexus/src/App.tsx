import { useState, useEffect, useRef } from 'react';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/layout/Sidebar';
import { AIRouterPanel } from './components/layout/AIRouterPanel';
import { ChatArea } from './components/chat/ChatArea';
import { Paperclip, ArrowUp, Hash, X, FileText } from 'lucide-react';
import type { ChatMessageData } from './types';
import 'highlight.js/styles/github-dark.css';

interface LocalChat {
  id: string;
  title: string;
  messages: ChatMessageData[];
  updatedAt: number;
}

export default function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isRouterOpen, setRouterOpen] = useState(false);
  const [activeModel, setActiveModel] = useState('anthropic/claude-3.5-sonnet');
  const [input, setInput] = useState('');
  
  const [systemData, setSystemData] = useState('');

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
          const data = await res.json();
          if (data.current_weather) {
            setSystemData(`The user is currently at coordinates ${latitude}, ${longitude}. The current local temperature is ${data.current_weather.temperature}°C, wind ${data.current_weather.windspeed} km/h. Factor this explicitly into your responses where relevant.`);
          }
        } catch {}
      });
    }
  }, []);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachment, setAttachment] = useState<{name: string, data: string, type: 'text' | 'image'} | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result as string;
      setAttachment({ name: file.name, type: isImage ? 'image' : 'text', data: result });
    };

    if (isImage) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('nexus_theme') as 'dark' | 'light') || 'dark';
  });
  
  useEffect(() => {
    localStorage.setItem('nexus_theme', theme);
  }, [theme]);

  const [chats, setChats] = useState<LocalChat[]>(() => {
    const saved = localStorage.getItem('nexus_chats');
    if (saved) return JSON.parse(saved);
    return [];
  });
  
  const [currentChatId, setCurrentChatId] = useState<string>(() => Date.now().toString());

  const [messages, setMessages] = useState<ChatMessageData[]>([]);

  // Automatically save current messages into the active chat session context
  useEffect(() => {
    if (messages.length > 0) {
      setChats(prevChats => {
        const existingIdx = prevChats.findIndex(c => c.id === currentChatId);
        const firstUserMsg = messages.find(m => m.role === 'user')?.content || 'New Chat';
        const title = firstUserMsg.length > 30 ? firstUserMsg.substring(0, 30) + '...' : firstUserMsg;
        
        const updatedChat: LocalChat = { id: currentChatId, title, messages, updatedAt: Date.now() };
        
        if (existingIdx >= 0) {
          const updatedArray = [...prevChats];
          updatedArray[existingIdx] = updatedChat;
          return updatedArray;
        } else {
          return [updatedChat, ...prevChats];
        }
      });
    }
  }, [messages, currentChatId]);

  useEffect(() => {
    localStorage.setItem('nexus_chats', JSON.stringify(chats));
  }, [chats]);

  const handleNewChat = () => {
    setMessages([]);
    setCurrentChatId(Date.now().toString());
    setSidebarOpen(false); // Close sidebar automatically on mobile
  };

  const loadChat = (chatId: string) => {
    const target = chats.find(c => c.id === chatId);
    if (target) {
      setMessages(target.messages);
      setCurrentChatId(chatId);
      setSidebarOpen(false);
    }
  };

  const handleSend = async (overridePrompt?: string, overrideModel?: string) => {
    const textToSend = overridePrompt && typeof overridePrompt === 'string' ? overridePrompt : input;
    const modelToUse = overrideModel && typeof overrideModel === 'string' ? overrideModel : activeModel;

    if (!textToSend.trim() && !attachment) return;

    let finalPayload: any[] | undefined = undefined;
    let finalUIText = textToSend;

    if (attachment) {
        if (attachment.type === 'image') {
            finalPayload = [
                { type: "text", text: textToSend || "Analyze this image." },
                { type: "image_url", image_url: { url: attachment.data } }
            ];
            finalUIText = `![${attachment.name}](${attachment.data})\n\n${textToSend}`;
        } else {
            finalUIText = `📎 **Attached File:** \`${attachment.name}\`\n\n\`\`\`text\n${attachment.data.substring(0, 15000)}\n\`\`\`\n\n${textToSend}`;
        }
        setAttachment(null);
    }

    const userMsgId = Date.now().toString();
    const newUserMessage: ChatMessageData = {
      id: userMsgId,
      role: 'user',
      content: finalUIText,
      multimodalContent: finalPayload,
      createdAt: new Date(),
    };
    
    const assistantMsgId = (Date.now() + 1).toString();
    const newAssistantMessage: ChatMessageData = {
        id: assistantMsgId,
        role: 'assistant',
        model: modelToUse,
        content: '',
        createdAt: new Date(),
    };

    const updatedMessages = [...messages, newUserMessage, newAssistantMessage];
    setMessages(updatedMessages);
    
    if (textToSend === input) setInput('');
    
    const baseMessages = updatedMessages.slice(0, -1).map(m => ({ 
        role: m.role, 
        content: m.multimodalContent || m.content 
    }));
    
    const contextMessages = [
        { role: 'system', content: `Current System Time: ${new Date().toLocaleString()}. ${systemData}` },
        ...baseMessages
    ];

    try {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
                messages: contextMessages,
                model: modelToUse,
                stream: true
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || `Failed to generate response (HTTP ${response.status})`);
        }

        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const dataStr = line.slice(6);
                    if (dataStr.trim() === '[DONE]') continue;
                    try {
                        const parsed = JSON.parse(dataStr);
                        const contentChunk = parsed.choices[0]?.delta?.content || '';
                        if (contentChunk) {
                            setMessages(prev => prev.map(msg => msg.id === assistantMsgId ? { ...msg, content: msg.content + contentChunk } : msg));
                        }
                    } catch (e) {}
                }
            }
        }
    } catch (err: any) {
        console.error("Stream catch:", err);
        setMessages(prev => prev.map(msg => msg.id === assistantMsgId ? { ...msg, content: msg.content + `\n\n[Stream Interrupted: ${err.message}]` } : msg));
    }
  };

  return (
    <div className={`flex h-screen bg-background overflow-hidden ${theme} text-foreground`}>
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        chats={chats} 
        currentChatId={currentChatId} 
        onLoadChat={loadChat} 
      />
      
      {/* Main Content Area */}
      <div className={`flex flex-col flex-1 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'lg:ml-[260px]' : 'ml-0'}`}>
        <TopBar 
          activeModel={activeModel} 
          setActiveModel={setActiveModel}
          toggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
          toggleRouter={() => setRouterOpen(!isRouterOpen)}
          theme={theme}
          toggleTheme={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
          onNewChat={handleNewChat}
        />
        
        <div className="flex-1 bg-background relative z-0 flex flex-col min-h-0 w-full">
          <AIRouterPanel 
            isOpen={isRouterOpen} 
            onClose={() => setRouterOpen(false)}
            onSelectModel={(model, prompt) => {
                setActiveModel(model);
                if (prompt) handleSend(prompt, model);
            }}
          />
          
          {/* Overlay to close sidebar on mobile */}
          {isSidebarOpen && (
              <div 
                className="fixed inset-0 bg-background/80 backdrop-blur-sm z-20 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
          )}

          <main className="flex-1 flex flex-col items-center min-h-0 overflow-hidden w-full">
            <ChatArea messages={messages} />
          </main>

          {/* Sticky Input Area */}
          <div className="w-full relative px-4 pb-6 pt-2 bg-gradient-to-t from-background via-background to-transparent z-10 flex justify-center">
            <div className="w-full max-w-3xl relative">
                <div className="p-3 rounded-2xl border border-border bg-card shadow-xl shadow-background/20 flex flex-col gap-2 transition-all focus-within:ring-2 focus-within:ring-primary/20">
                    
                    {/* Attachment Preview Box */}
                    {attachment && (
                        <div className="relative flex items-center gap-3 p-3 mb-1 rounded-xl bg-background border border-border/50 animate-in fade-in slide-in-from-bottom-2">
                           {attachment.type === 'image' ? (
                               <img src={attachment.data} alt={attachment.name} className="w-12 h-12 rounded-lg object-cover border border-border" />
                           ) : (
                               <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                   <FileText className="w-6 h-6" />
                               </div>
                           )}
                           <div className="flex-1 min-w-0">
                               <p className="text-sm font-bold text-foreground truncate">{attachment.name}</p>
                               <p className="text-xs text-foreground/50 capitalize">{attachment.type} File attached</p>
                           </div>
                           <button onClick={() => setAttachment(null)} className="p-1.5 hover:bg-card-hover rounded-md text-foreground/50 hover:text-red-500 transition-colors">
                               <X className="w-5 h-5" />
                           </button>
                        </div>
                    )}

                    <textarea 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        className="w-full bg-transparent border-none outline-none text-xl placeholder:text-foreground/40 resize-none h-16 p-3 focus:ring-0 text-foreground" 
                        placeholder="Message Nexus..." 
                    />
                    <div className="flex items-center justify-between pl-3 pr-1 pb-1">
                        <div className="flex items-center gap-3">
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*,.txt,.md,.csv,.json,.ts,.js,.tsx,.py" />
                            <button onClick={() => fileInputRef.current?.click()} className="p-2 text-foreground/50 hover:text-foreground hover:bg-card-hover rounded-xl transition-colors cursor-pointer" title="Attach Files">
                                <Paperclip className="w-6 h-6" />
                            </button>
                            <button className="p-2 text-foreground/50 hover:text-foreground hover:bg-card-hover rounded-xl transition-colors cursor-pointer" title="Add Tag">
                                <Hash className="w-6 h-6" />
                            </button>
                            {(input.length > 0 || attachment) && <div className="text-base font-semibold text-foreground/40 px-2 transition-opacity">~{Math.ceil((input.length + (attachment?.data.length || 0)) / 4)} bytes</div>}
                        </div>
                        <button 
                            onClick={() => handleSend()}
                            disabled={!input.trim() && !attachment}
                            className="p-2.5 bg-[#facc15] text-black rounded-xl hover:bg-[#eab308] shadow-md cursor-pointer transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                            <ArrowUp className="w-5 h-5 stroke-[3]" />
                        </button>
                    </div>
                </div>
                <div className="text-center mt-3 text-xs text-foreground/40">Nexus can make mistakes. Verify important information.</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
