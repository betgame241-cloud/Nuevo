
import React, { useState, useRef, useEffect } from 'react';
import { ProfileData } from '../types';

interface Props {
  profile: ProfileData;
  onClose: () => void;
}

export default function ChatModal({ profile, onClose }: Props) {
  const [messages, setMessages] = useState<{ text: string, sender: 'me' | 'them' }[]>([
    { text: `¡Hola! Soy un bot del perfil de ${profile.name}. ¿En qué puedo ayudarte hoy?`, sender: 'them' }
  ]);
  const [input, setInput] = useState("");
  const [replyCount, setReplyCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    // Limpieza al desmontar
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const responses = [
    "¡Qué bien! Déjame ver si puedo darte más información sobre eso.",
    "Entiendo perfectamente. Dame un momento para avisar al dueño del perfil.",
    `Oye, mejor escríbeme directamente a mi cuenta real para responderte yo mismo ahora mismo: https://m.me/${profile.messengerLink || profile.name.replace(/\s+/g, '').toLowerCase()}. ¡Te espero allá!`
  ];

  const send = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim()) {
      setMessages(prev => [...prev, { text: input, sender: 'me' }]);
      setInput("");
      
      if (replyCount < 3) {
        // Guardamos el timer ID para poder limpiarlo
        timerRef.current = window.setTimeout(() => {
          setMessages(prev => [...prev, { text: responses[replyCount], sender: 'them' }]);
          setReplyCount(prev => prev + 1);
        }, 1200);
      }
    }
  };

  return (
    <div className="fixed bottom-0 right-0 sm:right-4 w-full sm:w-[330px] h-[75vh] sm:h-auto bg-white shadow-2xl rounded-t-xl flex flex-col z-[100] border border-gray-300 animate-in slide-in-from-bottom">
      <div className="bg-white border-b border-gray-100 p-3 flex justify-between items-center rounded-t-xl">
        <div className="flex items-center space-x-2">
          <img src={profile.profilePic} className="w-8 h-8 rounded-full object-cover" />
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-[14px] text-[#050505]">{profile.name}</span>
            <span className="text-[11px] text-green-600 font-medium italic">Respuesta rápida</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition text-gray-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
      
      <div ref={scrollRef} className="flex-grow overflow-y-auto p-3 flex flex-col space-y-2 bg-[#f0f2f5]/20">
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] px-3 py-2 rounded-2xl text-[14px] ${m.sender === 'me' ? 'bg-[#0084ff] text-white self-end rounded-br-none' : 'bg-white border border-gray-100 text-[#050505] self-start rounded-bl-none shadow-sm'}`}>
            {m.text.includes('http') ? (
              <a href={m.text} target="_blank" rel="noopener noreferrer" className="underline font-bold text-blue-600 break-all">{m.text}</a>
            ) : m.text}
          </div>
        ))}
      </div>

      <form onSubmit={send} className="p-2 border-t border-gray-100 flex items-center bg-white">
        <input type="text" placeholder="Escribe un mensaje..." value={input} onChange={(e) => setInput(e.target.value)} className="bg-[#f0f2f5] hover:bg-[#e4e6eb] rounded-full px-4 py-2 w-full text-[14px] outline-none" />
        <button type="submit" className="ml-2 p-1.5 text-[#0084ff] hover:bg-blue-50 rounded-full transition">
          <svg className="w-6 h-6 rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"/></svg>
        </button>
      </form>
    </div>
  );
}
