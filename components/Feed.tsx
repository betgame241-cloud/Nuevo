
import React, { useState, useRef, useEffect } from 'react';
import { Post, ReactionType } from '../types';
import { suggestPostContent } from '../services/geminiService';

interface Props {
  posts: Post[];
  onAddPost: (content: string, media?: { type: 'image' | 'video', url: string, link?: string }) => void;
  onUpdatePost: (id: string, content: string) => void;
  onReaction: (id: string, type: ReactionType) => void;
  onDeletePost: (id: string) => void;
  onSharePost?: (originalPost: Post) => void;
  onComment: (id: string, text: string) => void; 
  onImageClick: (url: string) => void; 
  profilePic: string;
  isOwner: boolean;
  hasActiveStory?: boolean; // Nuevo prop
}

const REACTIONS: { type: ReactionType; label: string; icon: string; color: string }[] = [
    { type: 'like', label: 'Me gusta', icon: '👍', color: '#0866ff' },
    { type: 'love', label: 'Me encanta', icon: '❤️', color: '#f3425f' },
    { type: 'care', label: 'Me importa', icon: '🥰', color: '#f3425f' },
    { type: 'haha', label: 'Me divierte', icon: '😆', color: '#f7b125' },
    { type: 'wow', label: 'Me asombra', icon: '😮', color: '#f7b125' },
    { type: 'sad', label: 'Me entristece', icon: '😢', color: '#f7b125' },
    { type: 'angry', label: 'Me enoja', icon: '😡', color: '#e44d32' },
];

export default function Feed({ posts, onAddPost, onUpdatePost, onReaction, onDeletePost, onSharePost, onComment, onImageClick, profilePic, isOwner, hasActiveStory }: Props) {
  const [newPostContent, setNewPostContent] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  
  // Estado para comentarios abiertos y menú de compartir
  const [openComments, setOpenComments] = useState<{[key: string]: boolean}>({});
  const [commentInputs, setCommentInputs] = useState<{[key: string]: string}>({});
  const [shareMenuOpen, setShareMenuOpen] = useState<string | null>(null); // ID del post con menú abierto
  
  const mediaInputRef = useRef<HTMLInputElement>(null);

  // Cerrar menús al hacer clic fuera
  useEffect(() => {
      const handleClickOutside = () => setShareMenuOpen(null);
      if (shareMenuOpen) {
          window.addEventListener('click', handleClickOutside);
      }
      return () => window.removeEventListener('click', handleClickOutside);
  }, [shareMenuOpen]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (newPostContent.trim() || linkUrl.trim()) {
      let finalLink = linkUrl.trim();
      if (finalLink && !finalLink.startsWith('http')) {
          finalLink = 'https://' + finalLink;
      }

      const media = finalLink ? { type: 'image' as const, url: '', link: finalLink } : undefined;

      onAddPost(newPostContent, media);
      
      setNewPostContent("");
      setLinkUrl("");
      setShowLinkInput(false);
    }
  };

  const handleFilePost = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      const type = isVideo ? 'video' : 'image';
      
      const reader = new FileReader();
      reader.onloadend = () => {
         const url = reader.result as string;
         onAddPost(newPostContent.trim(), { type, url });
         setNewPostContent("");
         setLinkUrl("");
         setShowLinkInput(false);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const toggleComments = (id: string) => {
    setOpenComments(prev => ({...prev, [id]: !prev[id]}));
  };

  const handlePostComment = (id: string) => {
      if (commentInputs[id]?.trim()) {
          onComment(id, commentInputs[id]);
          setCommentInputs(prev => ({...prev, [id]: ""}));
      }
  };

  const toggleShareMenu = (e: React.MouseEvent, postId: string) => {
      e.stopPropagation();
      setShareMenuOpen(shareMenuOpen === postId ? null : postId);
  };

  const handleCopyLink = (e: React.MouseEvent, postId: string) => {
      e.stopPropagation();
      // Generar enlace simulado al post específico
      const baseUrl = window.location.origin + window.location.pathname;
      const postUrl = `${baseUrl}?view=public&post_id=${postId}`;
      
      // Intentar copiar al portapapeles
      if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(postUrl).then(() => {
              alert(`¡Enlace copiado!\n\n${postUrl}`);
          }).catch(() => {
              // Fallback si falla
              prompt("Copia este enlace manualmente:", postUrl);
          });
      } else {
          // Fallback para navegadores antiguos o contextos no seguros
          prompt("Copia este enlace manualmente:", postUrl);
      }
      setShareMenuOpen(null);
  };

  const handleShareToFeed = (e: React.MouseEvent, post: Post) => {
      e.stopPropagation();
      if (onSharePost) {
          onSharePost(post);
          alert("¡Publicación compartida en tu perfil!");
      }
      setShareMenuOpen(null);
  };
  
  const handleLive = () => {
      alert("Iniciando configuración de video en vivo...");
  };

  const getReactionButton = (reaction: ReactionType) => {
      const r = REACTIONS.find(r => r.type === reaction);
      if (r) {
          return { text: r.label, color: r.color, icon: r.icon };
      }
      return { text: 'Me gusta', color: '#65676b', icon: null };
  };

  const renderTextWithLinks = (text: string) => {
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      const parts = text.split(urlRegex);
      return parts.map((part, i) => 
          part.match(urlRegex) ? (
              <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">{part}</a>
          ) : (
              <span key={i}>{part}</span>
          )
      );
  };

  const getHostname = (url: string) => {
      try {
          return new URL(url).hostname;
      } catch (e) {
          return url;
      }
  };

  return (
    <div className="space-y-4">
      {/* Creador de Post - Solo visible si es dueño */}
      {isOwner && (
        <div className="bg-white p-3 md:p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex space-x-3 mb-3 border-b border-gray-100 pb-3 items-start">
            <div className={`relative rounded-full p-[2px] ${hasActiveStory ? 'bg-[#0866ff]' : 'bg-transparent'}`}>
                <div className="bg-white rounded-full p-[2px]">
                   <img src={profilePic} className="w-10 h-10 rounded-full object-cover shadow-sm cursor-pointer hover:brightness-95" alt="me" />
                </div>
            </div>
            
            <div className="flex-1 flex flex-col space-y-2">
                <div className="bg-[#F0F2F5] rounded-2xl px-4 py-2.5">
                    <input 
                    type="text" 
                    placeholder="¿Qué estás pensando?" 
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    className="bg-transparent w-full outline-none text-[15px] text-[#050505] placeholder-gray-500"
                    onKeyPress={(e) => e.key === 'Enter' && !showLinkInput && handleSubmit()}
                    />
                </div>
                
                {showLinkInput && (
                    <div className="flex items-center space-x-2 bg-blue-50 rounded-lg px-3 py-2 border border-blue-100 animate-in">
                        <span className="text-xl">🔗</span>
                        <input 
                           type="url" 
                           placeholder="https://..." 
                           value={linkUrl}
                           onChange={(e) => setLinkUrl(e.target.value)}
                           className="bg-transparent w-full outline-none text-sm text-blue-800 placeholder-blue-300"
                           autoFocus
                        />
                        <button onClick={() => setShowLinkInput(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                    </div>
                )}
            </div>
          </div>

          <div className="flex justify-between items-center px-1 overflow-x-auto no-scrollbar gap-1">
             <button onClick={handleLive} className="flex items-center space-x-2 px-2 py-2 hover:bg-gray-100 rounded-lg transition whitespace-nowrap">
               <svg className="w-6 h-6 text-[#f02849]" fill="currentColor" viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4zM14 13h-3v3H9v-3H6v-2h3V8h2v3h3v2z"/></svg>
               <span className="font-semibold text-gray-500 text-[15px] hidden sm:inline">Video en vivo</span>
             </button>
             
             <button onClick={() => mediaInputRef.current?.click()} className="flex items-center space-x-2 px-2 py-2 hover:bg-gray-100 rounded-lg transition whitespace-nowrap">
               <svg className="w-6 h-6 text-[#45bd62]" fill="currentColor" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
               <span className="font-semibold text-gray-500 text-[15px] hidden sm:inline">Foto/video</span>
             </button>
             
             <button onClick={() => setShowLinkInput(!showLinkInput)} className="flex items-center space-x-2 px-2 py-2 hover:bg-gray-100 rounded-lg transition whitespace-nowrap">
                <svg className="w-6 h-6 text-[#f7b928]" fill="currentColor" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>
                <span className="font-semibold text-gray-500 text-[15px] hidden sm:inline">Sentimiento</span>
             </button>
             
             <button onClick={handleSubmit} className={`bg-[#0866ff] text-white font-bold px-4 py-1.5 rounded-md ml-auto text-sm ${(newPostContent || linkUrl) ? 'opacity-100' : 'opacity-50 cursor-not-allowed'}`} disabled={!newPostContent && !linkUrl}>
                 Publicar
             </button>
          </div>
          <input type="file" ref={mediaInputRef} className="hidden" accept="image/*,video/*" onChange={handleFilePost} />
        </div>
      )}

      {/* Lista de Posts */}
      {posts.map(post => {
        // CASO ESPECIAL: "Agregó contenido a su historia" (Estilo compacto sin reacciones)
        if (post.isStoryUpdate) {
            return (
                <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center justify-between">
                    <div className="font-semibold text-[#050505] text-[15px]">
                        {post.author} <span className="font-normal">agregó contenido a su historia</span>
                    </div>
                    <button className="p-2 text-gray-500 rounded-full hover:bg-gray-100">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
                    </button>
                </div>
            );
        }

        const reactionBtn = getReactionButton(post.userReaction);

        return (
        <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-visible animate-fade-in relative z-0">
          <div className="p-3 md:px-4 md:py-3 flex justify-between items-start">
            <div className="flex space-x-2 items-center">
              <div className="relative cursor-pointer">
                 <img src={post.avatar} className="w-10 h-10 rounded-full object-cover border border-gray-100" alt={post.author} />
                 {post.sharedPost && (
                     <div className="absolute bottom-0 right-0 bg-[#0866ff] rounded-full p-[3px] border border-white flex items-center justify-center">
                         <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                     </div>
                 )}
              </div>
              <div className="ml-2">
                <div className="flex flex-col">
                   <p className="font-semibold text-[#050505] hover:underline cursor-pointer text-[15px] leading-tight">
                       {post.author}
                       {post.sharedPost && <span className="text-gray-500 font-normal ml-1">compartió una publicación.</span>}
                       {post.actionLink && !post.image && !post.video && <span className="text-gray-500 font-normal ml-1">compartió un enlace.</span>}
                   </p>
                   <div className="flex items-center space-x-1 text-[13px] text-gray-500 font-normal mt-0.5">
                        <span>{post.timestamp}</span>
                        <span>•</span>
                        <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 16 16"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0ZM4.5 7.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5Zm0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5Z"/></svg>
                   </div>
                </div>
              </div>
            </div>
            
            {/* Opciones del Post (Solo para Owner) */}
            <div className="relative group">
               <button className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z"/></svg>
               </button>
               {isOwner && (
                 <div className="hidden group-hover:block absolute right-0 top-8 bg-white border border-gray-200 shadow-xl rounded-lg py-2 w-52 z-20">
                    <button onClick={() => { setEditingPostId(post.id); setEditContent(post.content); }} className="w-full text-left px-4 py-2 hover:bg-gray-100 text-[#050505] font-semibold flex items-center space-x-3">
                      <span>✏️</span>
                      <span>Editar publicación</span>
                    </button>
                    <button onClick={() => onDeletePost(post.id)} className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 font-semibold flex items-center space-x-3">
                      <span>🗑️</span>
                      <span>Mover a la papelera</span>
                    </button>
                 </div>
               )}
            </div>
          </div>
          
          <div className="px-4 pb-3">
            {editingPostId === post.id ? (
              <div className="space-y-2 mb-2">
                <textarea className="w-full border border-blue-500 rounded-lg p-3 text-gray-900 outline-none transition bg-blue-50 text-[15px]" rows={3} value={editContent} onChange={(e) => setEditContent(e.target.value)} />
                <div className="flex justify-end space-x-2">
                  <button onClick={() => setEditingPostId(null)} className="px-4 py-1.5 bg-gray-100 rounded-md font-semibold text-sm hover:bg-gray-200">Cancelar</button>
                  <button onClick={() => { onUpdatePost(post.id, editContent); setEditingPostId(null); }} className="px-4 py-1.5 bg-[#0866ff] text-white rounded-md font-semibold text-sm hover:brightness-105">Guardar</button>
                </div>
              </div>
            ) : (
              <p className="text-[#050505] text-[15px] leading-snug whitespace-pre-wrap">{renderTextWithLinks(post.content)}</p>
            )}
          </div>

          {!post.sharedPost && post.image && (
            <div className="bg-gray-50 border-y border-gray-100 cursor-pointer" onClick={() => onImageClick(post.image!)}>
              <img src={post.image} className="w-full h-auto object-cover mx-auto" alt="post content" />
            </div>
          )}

          {!post.sharedPost && post.video && (
            <div className="bg-black border-y border-gray-100 cursor-pointer group">
              <video 
                src={post.video} 
                controls 
                playsInline 
                className="w-full h-auto max-h-[700px] mx-auto bg-black" 
                poster={post.avatar}
              />
            </div>
          )}
          
          {post.actionLink && !post.image && !post.video && !post.sharedPost && (
             <div className="bg-[#f0f2f5] border border-gray-200 mx-4 mb-3 rounded-lg overflow-hidden hover:bg-gray-200 transition">
                <a href={post.actionLink} target="_blank" rel="noopener noreferrer" className="block">
                    <div className="h-32 bg-gray-300 flex items-center justify-center text-4xl text-gray-500">
                        🔗
                    </div>
                    <div className="p-3 bg-gray-100">
                        <p className="text-xs text-gray-500 uppercase font-bold truncate">{getHostname(post.actionLink)}</p>
                        <h3 className="font-bold text-[#050505] truncate">Enlace compartido</h3>
                        <p className="text-sm text-gray-500 truncate">{post.actionLink}</p>
                    </div>
                </a>
             </div>
          )}
          
          {post.sharedPost && (
             <div className="mx-3 mb-3 border border-gray-300 rounded-lg overflow-hidden">
                <div className="p-3 flex items-center space-x-2 bg-white">
                   <img src={post.sharedPost.avatar} className="w-8 h-8 rounded-full border border-gray-100" alt="" />
                   <div>
                      <p className="font-semibold text-sm text-[#050505]">{post.sharedPost.author}</p>
                      <p className="text-xs text-gray-500">{post.sharedPost.timestamp}</p>
                   </div>
                </div>
                {post.sharedPost.content && (
                    <div className="px-3 pb-2 text-sm text-[#050505]">{post.sharedPost.content}</div>
                )}
                {post.sharedPost.image && (
                    <img src={post.sharedPost.image} className="w-full h-auto object-cover cursor-pointer" onClick={() => onImageClick(post.sharedPost!.image!)} alt="" />
                )}
                {post.sharedPost.video && (
                    <video src={post.sharedPost.video} controls playsInline className="w-full h-auto max-h-[500px] bg-black" />
                )}
             </div>
          )}

          {post.actionLink && (post.image || post.video) && (
            <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
               <a href={post.actionLink} target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-[#0866ff] hover:bg-[#0054d6] text-white font-bold py-2.5 rounded-lg transition">Abrir enlace</a>
            </div>
          )}

          <div className="px-4 py-2 flex justify-between items-center text-[#65676b] text-[15px]">
             <div className="flex items-center space-x-1.5 cursor-pointer hover:underline">
                {post.likes > 0 && (
                  <div className="flex -space-x-1">
                    <div className="w-[18px] h-[18px] rounded-full bg-[#0866ff] flex items-center justify-center ring-2 ring-white z-20 text-[10px]">👍</div>
                    {post.likes > 1 && <div className="w-[18px] h-[18px] rounded-full bg-[#f3425f] flex items-center justify-center ring-2 ring-white z-10 text-[10px]">❤️</div>}
                  </div>
                )}
                <span className="text-[15px] ml-1">{post.likes > 0 ? post.likes.toLocaleString() : "Sé el primero en reaccionar"}</span>
             </div>
             <div className="flex space-x-3 text-[15px]">
                <span onClick={() => toggleComments(post.id)} className="hover:underline cursor-pointer">{post.comments} comentarios</span>
                <span onClick={(e) => toggleShareMenu(e, post.id)} className="hover:underline cursor-pointer">Compartir</span>
             </div>
          </div>

          <div className="border-t border-gray-200 mx-4 flex justify-between items-center py-1 mb-1 relative">
             <div className="flex-1 relative group">
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:flex bg-white shadow-xl rounded-full p-2 gap-2 border border-gray-200 animate-in slide-in-from-bottom-2 z-50 transition-all">
                    {REACTIONS.map((r) => (
                        <button 
                          key={r.type} 
                          onClick={() => onReaction(post.id, r.type)} 
                          className="w-10 h-10 hover:scale-125 transition text-2xl flex items-center justify-center rounded-full hover:bg-gray-100"
                          title={r.label}
                        >
                            {r.icon}
                        </button>
                    ))}
                </div>

                <button 
                    onClick={() => onReaction(post.id, 'like')} 
                    className="w-full flex items-center justify-center space-x-2 py-1.5 hover:bg-gray-100 rounded-md transition"
                    style={{ color: reactionBtn.color }}
                >
                    <div className="w-5 h-5 flex items-center justify-center text-lg">
                        {reactionBtn.icon || (
                            <svg className="w-6 h-6 text-[#65676b]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.704a2 2 0 011.94 2.445l-1.2 6A2 2 0 0117.505 20H8.83a2 2 0 01-1.93-1.447l-1.4-4.8a2 2 0 011.93-2.753H7V5a2 2 0 012-2h1.341a2 2 0 011.94 2.445l-.482 2.41A2 2 0 0011.738 10H14z"/></svg>
                        )}
                    </div>
                    <span className={`font-semibold text-[15px] ${!post.userReaction ? 'text-[#65676b]' : ''}`}>{reactionBtn.text}</span>
                </button>
             </div>

             <button onClick={() => toggleComments(post.id)} className="flex-1 flex items-center justify-center space-x-2 py-1.5 hover:bg-gray-100 rounded-md text-[#65676b] transition">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                <span className="font-semibold text-[15px]">Comentar</span>
             </button>
             <div className="relative flex-1">
                <button onClick={(e) => toggleShareMenu(e, post.id)} className="w-full flex items-center justify-center space-x-2 py-1.5 hover:bg-gray-100 rounded-md text-[#65676b] transition">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                    <span className="font-semibold text-[15px]">Compartir</span>
                </button>
                
                {/* Menú de compartir desplegable */}
                {shareMenuOpen === post.id && (
                    <div className="absolute bottom-full right-0 mb-2 w-64 bg-white shadow-xl border border-gray-200 rounded-lg py-2 z-50 animate-in slide-in-from-bottom-2">
                        <button onClick={(e) => handleCopyLink(e, post.id)} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 transition">
                            <span className="text-xl">🔗</span>
                            <div className="flex flex-col">
                                <span className="font-semibold text-[#050505]">Copiar enlace</span>
                                <span className="text-xs text-gray-500">Copiar enlace a esta publicación</span>
                            </div>
                        </button>
                        {isOwner && (
                            <button onClick={(e) => handleShareToFeed(e, post)} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 transition">
                                <span className="text-xl">📣</span>
                                <div className="flex flex-col">
                                    <span className="font-semibold text-[#050505]">Compartir ahora (Público)</span>
                                    <span className="text-xs text-gray-500">Publicar en tu perfil</span>
                                </div>
                            </button>
                        )}
                        {!isOwner && (
                            <button onClick={(e) => handleCopyLink(e, post.id)} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 transition">
                                <span className="text-xl">📩</span>
                                <div className="flex flex-col">
                                    <span className="font-semibold text-[#050505]">Enviar por Messenger</span>
                                    <span className="text-xs text-gray-500">Enviar a un amigo</span>
                                </div>
                            </button>
                        )}
                    </div>
                )}
             </div>
          </div>

          {openComments[post.id] && (
              <div className="px-4 py-2 border-t border-gray-100 bg-gray-50/50 rounded-b-xl animate-fade-in">
                  {post.commentsList?.map((c, i) => (
                      <div key={i} className="flex space-x-2 mb-2 animate-in">
                          <img src={c.avatar} className="w-8 h-8 rounded-full object-cover" alt="" />
                          <div className="bg-[#f0f2f5] px-3 py-2 rounded-2xl max-w-[85%]">
                              <p className="font-bold text-[13px] text-[#050505]">{c.author}</p>
                              <p className="text-[15px] text-[#050505] leading-snug">{c.text}</p>
                          </div>
                      </div>
                  ))}
                  <div className="flex space-x-2 items-center mt-3 pb-2">
                      <img src={isOwner ? profilePic : "https://cdn-icons-png.flaticon.com/512/149/149071.png"} className="w-8 h-8 rounded-full object-cover" alt="" />
                      <div className="flex-1 bg-[#f0f2f5] rounded-full flex items-center px-4 py-2">
                          <input 
                            type="text" 
                            placeholder="Escribe un comentario..." 
                            className="bg-transparent w-full outline-none text-[15px] text-gray-900 placeholder-gray-500"
                            value={commentInputs[post.id] || ""}
                            onChange={(e) => setCommentInputs(prev => ({...prev, [post.id]: e.target.value}))}
                            onKeyPress={(e) => e.key === 'Enter' && handlePostComment(post.id)}
                          />
                          <button onClick={() => handlePostComment(post.id)} className="text-[#0866ff] hover:bg-blue-100 p-1 rounded-full transition">
                              <svg className="w-4 h-4 rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"/></svg>
                          </button>
                      </div>
                  </div>
              </div>
          )}
        </div>
      );
      })}
    </div>
  );
}
