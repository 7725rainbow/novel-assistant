import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, User, Loader2 } from 'lucide-react';
import { streamContent } from '../services/gemini';
import ReactMarkdown from 'react-markdown';
import { ChatMessage } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AIAssistantProps {
  context: string; // Current chapter content or summary
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ context }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: "你好！我是你的写作助手。我可以帮你构思情节、描写角色，或者续写故事。随时吩咐！",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Construct prompt with context
      const fullPrompt = `
上下文 (当前章节内容或大纲数据):
"""
${context.slice(-3000)} 
"""
(注意: 以上仅提供了最后 3000 个字符的上下文。)

用户请求: ${input}

请协助用户进行小说创作。请用中文回答，保持富有创意、乐于助人且简洁。
`;

      let responseText = '';
      const modelMessageId = uuidv4();
      
      // Optimistic update for stream
      setMessages(prev => [...prev, {
        id: modelMessageId,
        role: 'model',
        content: '',
        timestamp: Date.now()
      }]);

      const stream = await streamContent(fullPrompt);
      
      for await (const chunk of stream) {
        responseText += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === modelMessageId ? { ...msg, content: responseText } : msg
        ));
      }

    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, {
        id: uuidv4(),
        role: 'model',
        content: "抱歉，我遇到了一些问题。请重试。",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    setInput(action);
    // Optionally auto-send
  };

  return (
    <div className="w-80 bg-white border-l border-stone-200 h-full flex flex-col shadow-xl z-10">
      <div className="p-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
        <h2 className="font-semibold text-stone-700 flex items-center gap-2">
          <Sparkles size={16} className="text-indigo-500" />
          AI 助手
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/50">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' ? 'bg-stone-200 text-stone-600' : 'bg-indigo-100 text-indigo-600'
            }`}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
              msg.role === 'user' 
                ? 'bg-stone-800 text-white rounded-tr-none' 
                : 'bg-white border border-stone-200 text-stone-800 rounded-tl-none shadow-sm'
            }`}>
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <Bot size={14} />
            </div>
            <div className="bg-white border border-stone-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-stone-400" />
              <span className="text-xs text-stone-400">思考中...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-stone-200 bg-white">
        {messages.length < 3 && (
          <div className="flex gap-2 mb-3 overflow-x-auto pb-2 scrollbar-hide">
            <button 
              onClick={() => handleQuickAction("从这里续写故事...")}
              className="whitespace-nowrap px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-xs text-stone-600 rounded-full transition-colors border border-stone-200"
            >
              续写故事
            </button>
            <button 
              onClick={() => handleQuickAction("描写一下当前的场景...")}
              className="whitespace-nowrap px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-xs text-stone-600 rounded-full transition-colors border border-stone-200"
            >
              场景描写
            </button>
            <button 
              onClick={() => handleQuickAction("给我一个剧情反转...")}
              className="whitespace-nowrap px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-xs text-stone-600 rounded-full transition-colors border border-stone-200"
            >
              剧情反转
            </button>
            <button 
              onClick={() => handleQuickAction("请帮我检查一下当前内容的拼写错误和语病，并给出修改建议。")}
              className="whitespace-nowrap px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-xs text-stone-600 rounded-full transition-colors border border-stone-200"
            >
              校对纠错
            </button>
          </div>
        )}
        
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="向 AI 提问..."
            className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-4 pr-10 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none"
            rows={1}
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 bottom-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
