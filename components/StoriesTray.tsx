
import React, { useState, useEffect, useRef } from 'react';
import { Story, ProfileData, PrivacyLevel } from '../types';

interface Props {
  stories: Story[];
  profile: ProfileData;
  onStorySelect: (file: File) => void; 
  onUpdateStoryPrivacy: (id: string, privacy: PrivacyLevel) => void;
  onAddPost?: (content: string, media?: { type: 'image' | 'video', url: string }) => void; 
  isOwner: boolean;
  viewingStory: Story | null; 
  onCloseStory: () => void; 
  onViewStory: (story: Story) => void; 
  onDeleteStory?: (id: string) => void; // Nueva prop
}

export default function StoriesTray({ stories, profile, onStorySelect, onUpdateStoryPrivacy, isOwner, viewingStory, onCloseStory, onViewStory, onDeleteStory }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showStoryOptions, setShowStoryOptions] = useState(false); // Estado para menú de 3 puntos
  const optionsMenuRef = useRef<HTMLDivElement>(null);

  // Filtrar mis historias y las de amigos
  const myStories = stories.filter(s => s.userName === profile.name);
  const myActiveStory = myStories.length > 0 ? myStories[myStories.length - 1] : null; // Mostrar la última
  
  // Agrupar historias por usuario
  const friendStoriesMap = new Map();
  stories.filter(s => s.userName !== profile.name).forEach(story => {
      if (!friendStoriesMap.has(story.userName)) {
          friendStoriesMap.set(story.userName, story);
      }
  });
  const friendStories = Array.from(friendStoriesMap.values());

  // Efecto para manejar la reproducción de video cuando se abre el visor
  useEffect(() => {
    if (viewingStory && viewingStory.mediaType === 'video' && videoRef.current) {
        // Resetear estados
        setIsMuted(false);
        setIsPlaying(true);
        
        const playPromise = videoRef.current.play();
        
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Autoplay con sonido bloqueado, intentando muted:", error);
                // Si falla el autoplay con sonido, intentar muted
                if (videoRef.current) {
                    videoRef.current.muted = true;
                    setIsMuted(true);
                    videoRef.current.play().catch(e => console.error("Error reproduciendo video:", e));
                }
            });
        }
    }
  }, [viewingStory]);
  
  // Cerrar menú de opciones al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(event.target as Node)) {
        setShowStoryOptions(false);
      }
    };
    if (showStoryOptions) {
        document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showStoryOptions]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onStorySelect(file);
      e.target.value = '';
    }
  };

  const togglePlay = () => {
      if (videoRef.current) {
          if (videoRef.current.paused) {
              videoRef.current.play();
              setIsPlaying(true);
          } else {
              videoRef.current.pause();
              setIsPlaying(false);
          }
      }
  };

  const toggleMute = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (videoRef.current) {
          videoRef.current.muted = !videoRef.current.muted;
          setIsMuted(videoRef.current.muted);
      }
  };

  const handleDelete = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (myActiveStory && onDeleteStory) {
          if (window.confirm("¿Seguro que quieres eliminar esta historia?")) {
              onDeleteStory(myActiveStory.id);
              setShowStoryOptions(false);
          }
      }
  };

  return (
    <div className="flex space-x-2 overflow-x-auto pb-4 pt-2 no-scrollbar px-1">
      
      {/* TARJETA 1: CREAR HISTORIA / TU HISTORIA */}
      <div 
        className="relative min-w-[110px] w-[110px] h-[200px] md:min-w-[140px] md:w-[140px] md:h-[250px] bg-white rounded-xl shadow-sm border border-gray-200 cursor-pointer overflow-hidden flex flex-col group shrink-0 transition-transform active:scale-95"
        onClick={() => {
            if (myActiveStory && !isOwner) {
                onViewStory(myActiveStory);
            } else if (myActiveStory && isOwner && !showStoryOptions) {
                // Si es dueño y tiene historia, ver historia (a menos que toque opciones)
                 onViewStory(myActiveStory);
            } else if (!myActiveStory && isOwner) {
                fileInputRef.current?.click();
            }
        }}
      >
        <div className="h-[65%] w-full overflow-hidden relative">
            {myActiveStory ? (
                 myActiveStory.mediaType === 'video' ? (
                     <video src={myActiveStory.imageUrl} className="w-full h-full object-cover" muted autoPlay loop playsInline />
                 ) : (
                     <img src={myActiveStory.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="story" />
                 )
            ) : (
                <img src={profile.profilePic} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="profile" />
            )}
            {myActiveStory && <div className="absolute inset-0 bg-black/10"></div>}
            
            {/* BOTÓN DE OPCIONES (3 Puntos) - Solo si hay historia activa y es dueño */}
            {myActiveStory && isOwner && (
                <div className="absolute top-2 right-2 z-20" ref={optionsMenuRef}>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowStoryOptions(!showStoryOptions);
                        }}
                        className="bg-black/40 hover:bg-black/60 text-white rounded-full p-1 transition backdrop-blur-sm"
                    >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
                    </button>
                    
                    {showStoryOptions && (
                        <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-xl py-1 w-32 animate-in fade-in z-30">
                            <button 
                                onClick={handleDelete}
                                className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm text-red-600 font-semibold flex items-center space-x-2"
                            >
                                <span>🗑️</span>
                                <span>Eliminar</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>

        <div className="flex-1 bg-white relative flex flex-col justify-end items-center pb-3">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-[#0866ff] rounded-full p-1 border-[4px] border-white flex items-center justify-center">
                {myActiveStory ? (
                   <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                ) : (
                   <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                )}
            </div>
            <span className="font-semibold text-[13px] text-[#050505] text-center leading-tight">
                {myActiveStory ? "Tu historia" : "Crear historia"}
            </span>
        </div>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
      </div>

      {/* TARJETAS DE AMIGOS */}
      {friendStories.map((story) => (
        <div 
            key={story.id} 
            onClick={() => onViewStory(story)} 
            className="relative min-w-[110px] w-[110px] h-[200px] md:min-w-[140px] md:w-[140px] md:h-[250px] bg-gray-100 rounded-xl shadow-sm border border-gray-200 cursor-pointer overflow-hidden shrink-0 group transition-transform active:scale-95"
        >
            {story.mediaType === 'video' ? (
                <video src={story.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" muted autoPlay loop playsInline />
            ) : (
                <img src={story.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="story" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none"></div>
            <div className="absolute top-3 left-3 w-10 h-10 rounded-full border-[4px] border-[#0866ff] overflow-hidden bg-white z-10 shadow-sm">
                <img src={story.userAvatar} className="w-full h-full object-cover" alt="avatar" />
            </div>
            <p className="absolute bottom-3 left-3 right-3 text-white text-[13px] font-bold leading-tight truncate drop-shadow-md z-10">
                {story.userName}
            </p>
        </div>
      ))}

      {/* VISOR DE HISTORIAS (FULL SCREEN) */}
      {viewingStory && (
        <div className="fixed inset-0 z-[200] bg-black flex items-center justify-center animate-fade-in">
          <button onClick={onCloseStory} className="absolute top-4 right-4 text-white hover:bg-white/10 p-2 rounded-full transition z-50">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <div className="relative w-full h-full md:w-auto md:max-w-[450px] md:h-full md:max-h-[850px] bg-[#222] md:rounded-xl overflow-hidden shadow-2xl flex items-center justify-center" onClick={togglePlay}>
            {/* Barra de Progreso */}
            <div className="absolute top-2 left-2 right-2 flex space-x-1 z-20 pointer-events-none">
              <div className="h-1 flex-grow bg-white/30 rounded-full overflow-hidden"><div className="h-full bg-white animate-progress"></div></div>
            </div>
            
            {/* Info del Usuario */}
            <div className="absolute top-6 left-4 flex items-center space-x-3 z-20 pointer-events-none">
               <img src={viewingStory.userAvatar} className="w-10 h-10 rounded-full border-2 border-white shadow-lg" alt="av" />
               <div className="text-white">
                  <p className="font-bold text-sm shadow-black drop-shadow-md">{viewingStory.userName}</p>
                  <div className="flex items-center space-x-1 text-xs text-white/80">
                      <span>Justo ahora</span><span>•</span><span>{viewingStory.privacy === 'public' ? '🌎' : '👥'}</span>
                  </div>
               </div>
            </div>

            {/* Contenido (Video o Imagen) */}
            {viewingStory.mediaType === 'video' ? (
                  <>
                  <video 
                    ref={videoRef}
                    key={viewingStory.id} // Cambiar key fuerza re-mount
                    src={viewingStory.imageUrl} 
                    className="w-full h-full object-contain bg-black" 
                    playsInline 
                    webkit-playsinline="true"
                    loop 
                    muted={false}
                  />
                  {/* Botón de Mute si se activó por autoplay policy */}
                  {isMuted && (
                      <button 
                        onClick={toggleMute} 
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/50 p-4 rounded-full text-white backdrop-blur-sm z-30"
                      >
                         <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                      </button>
                  )}
                  </>
            ) : (
                <img src={viewingStory.imageUrl} className="w-full h-full object-contain bg-black" alt="viewer" />
            )}

            {/* ENLACE (Botón prominente) */}
            {viewingStory.link && (
                <div className="absolute bottom-24 left-0 right-0 flex justify-center z-[100] pointer-events-auto">
                    <a 
                        href={viewingStory.link} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white/90 hover:bg-white text-black font-bold py-3 px-8 rounded-full shadow-lg border-2 border-blue-500 flex items-center space-x-2 transform hover:scale-105 transition animate-bounce"
                    >
                        <span>Ver enlace</span>
                        <svg className="w-5 h-5 ml-1 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                    </a>
                </div>
            )}
            
            {/* Barra de Respuesta */}
             <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent flex items-center space-x-3 z-20 pb-8 md:pb-4" onClick={(e) => e.stopPropagation()}>
               <input type="text" placeholder="Enviar mensaje..." className="bg-transparent border border-white/50 rounded-full px-4 py-2.5 text-white placeholder-white/70 w-full outline-none focus:border-white focus:bg-white/10 transition" />
               <button className="text-white text-3xl active:scale-90 transition transform hover:scale-110">❤️</button>
               <button className="text-white text-3xl active:scale-90 transition transform hover:scale-110">👍</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
