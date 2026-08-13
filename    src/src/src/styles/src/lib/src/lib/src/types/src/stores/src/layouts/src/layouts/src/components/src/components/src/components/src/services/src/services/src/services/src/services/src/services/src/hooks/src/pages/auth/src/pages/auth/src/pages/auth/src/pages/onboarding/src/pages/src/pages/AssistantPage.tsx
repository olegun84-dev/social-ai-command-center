import { useRef, useState } from 'react';
import { Bot, Send, Loader2 } from 'lucide-react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { runAgent } from '@/services/ai.service';

interface Msg { role: 'user' | 'assistant'; content: string; }

export function AssistantPage() {
  const { company } = useActiveCompany();
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: "Hi! I'm your AI assistant. Ask me to plan content, rewrite captions, or analyze your strategy." },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const send = async () => {
    if (!input.trim() || !company) return;
    const userMsg = input.trim();
    setMessages((m) => [...m, { role: 'user', content: userMsg }]);
    setInput(''); setLoading(true);
    const res = await runAgent(company.id, 'chat', { message: userMsg });
    const reply = res.success ? (res.data?.reply ?? 'Something went wrong.') : `Error: ${res.message}`;
    setMessages((m) => [...m, { role: 'assistant', content: reply }]);
    setLoading(false);
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col">
      <div className="mb-4 flex items-center gap-2">
        <Bot className="text-primary" size={22} />
        <h1 className="text-2xl font-bold">AI Assistant</h1>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border bg-card p-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
              m.role === 'user' ? 'bg-primary text-white' : 'bg-muted'
            }`}>{m.content}</div>
          </div>
        ))}
        {loading && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={16} className="animate-spin" /> Thinking...</div>}
        <div ref={endRef} />
      </div>

      <div className="mt-3 flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder='e.g. "Create a 7-day Instagram plan."'
          className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
        <button onClick={send} disabled={loading || !input.trim()} className="rounded-lg bg-primary px-4 text-white hover:opacity-90 disabled:opacity-50">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}