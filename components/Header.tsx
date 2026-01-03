
import React, { useState, useRef, useEffect } from 'react';
import { ProfileData, GlobalView } from '../types';

interface Props {
  profile: ProfileData;
  activeView: GlobalView;
  onNavigate: (view: GlobalView) => void;
  onLogout?: () => void;
  onRequestLogin?: () => void;
  isOwner?: boolean;
  onOpenStats?: () => void; // Nueva prop para abrir estadísticas
}

export default function Header({ profile, activeView, onNavigate, onLogout, onRequestLogin, isOwner, onOpenStats }: Props) {
  const [activeTab, setActiveTab] = useState<GlobalView>('profile');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showConfigMenu, setShowConfigMenu] = useState(false);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const configMenuRef = useRef<HTMLDivElement>(null);
  
  // Sincronizar tab con vista externa
  useEffect(() => {
    setActiveTab(activeView);
  }, [activeView]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Cerrar menú de usuario
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      // Cerrar menú de configuración
      if (configMenuRef.current && !configMenuRef.current.contains(event.target as Node)) {
        setShowConfigMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMessengerClick = () => {
      window.location.href = "mailto:martinezarmando55573@gmail.com";
  };

  const handleConfigOption = (option: string) => {
      if (option === 'Estadísticas' && onOpenStats) {
          onOpenStats();
      } else if (option === 'Cerrar sesión' && onLogout) {
          onLogout();
      } else if (option !== 'Cerrar sesión') {
          alert(`Has seleccionado: ${option}`);
      }
      setShowConfigMenu(false);
  };

  return (
    <header className="sticky top-0 z-[100] bg-white shadow-sm flex flex-col w-full h-14">
      {/* VISTA ESCRITORIO */}
      <div className="hidden md:flex items-center justify-between px-4 h-full w-full">
         {/* Izquierda */}
         <div className="flex items-center space-x-2">
            <svg onClick={() => onNavigate('home')} viewBox="0 0 36 36" className="w-10 h-10 text-[#0866ff] fill-current cursor-pointer" >
              <path d="M15 35.8C6.5 34.3 0 26.9 0 18 0 8.1 8.1 0 18 0s18 8.1 18 18c0 8.9-6.5 16.3-15 17.8l-1-.8h-4l-1 .8z"></path>
              <path className="text-white fill-current" d="M25 23l.8-5H21v-3.5c0-1.4.5-2.5 2.7-2.5H26V7.4c-1.3-.2-2.7-.4-4-.4-4.1 0-7 2.5-7 7v4h-4.5v5H15v12.7c1 .2 2 .3 3 .3s2-.1 3-.3V23h4z"></path>
           </svg>
           <div className="flex items-center bg-[#F0F2F5] rounded-full px-3 py-2.5 w-[240px]">
              <svg className="w-5 h-5 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input type="text" placeholder="Buscar en Facebook" className="bg-transparent outline-none text-[15px] w-full placeholder-gray-500" />
           </div>
         </div>
         {/* Centro - Iconos Desktop */}
         <div className="flex space-x-8">
            <div className="text-[#0866ff] border-b-2 border-[#0866ff] px-4 py-3"><svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.1L1 12h3v9h7v-6h2v6h7v-9h3L12 2.1zm0 2.69L19.5 12h-1.5v7h-5v-6h-2v6h-5v-7H4.5L12 4.79z"/></svg></div>
            <div className="text-gray-500 hover:bg-gray-100 px-4 py-3 rounded-lg"><svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg></div>
         </div>
         {/* Derecha */}
         <div className="flex items-center space-x-2 relative" ref={menuRef}>
            <div className="w-10 h-10 bg-[#e4e6eb] rounded-full flex items-center justify-center"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4V4zM4 10h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4z"/></svg></div>
            
            <div 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-10 h-10 rounded-full overflow-hidden cursor-pointer hover:opacity-90 transition relative"
            >
                <img src={profile.profilePic} className="w-full h-full object-cover" alt="profile" />
                {!isOwner && (
                    <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                        <div className="bg-white rounded-full p-0.5">
                            <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
                        </div>
                    </div>
                )}
            </div>

            {showUserMenu && (
                <div className="absolute top-12 right-0 w-[300px] bg-white rounded-lg shadow-xl border border-gray-100 p-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="flex items-center space-x-3 p-2 mb-2 shadow-sm rounded-lg hover:bg-gray-50 transition cursor-pointer" onClick={() => onNavigate('profile')}>
                        <img src={profile.profilePic} className="w-10 h-10 rounded-full object-cover" alt="" />
                        <div>
                            <p className="font-semibold text-[#050505]">{profile.name}</p>
                            <p className="text-sm text-gray-500">{isOwner ? 'Ver tu perfil' : 'Ver perfil'}</p>
                        </div>
                    </div>
                    <hr className="border-gray-200 my-1" />
                    
                    {isOwner ? (
                        <button onClick={() => { onLogout && onLogout(); setShowUserMenu(false); }} className="w-full text-left flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition">
                            <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            </div>
                            <span className="font-medium text-[#050505]">Cerrar sesión</span>
                        </button>
                    ) : (
                        <button onClick={() => { onRequestLogin && onRequestLogin(); setShowUserMenu(false); }} className="w-full text-left flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition">
                             <div className="w-9 h-9 bg-[#0866ff] rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                            </div>
                            <span className="font-medium text-[#050505]">Soy el dueño (Ingresar)</span>
                        </button>
                    )}
                </div>
            )}
         </div>
      </div>

      {/* VISTA MÓVIL (Replicando Paco Show) */}
      <div className="flex md:hidden h-14 items-center justify-between px-3 bg-white border-b border-gray-200">
         <div className="flex items-center space-x-4 overflow-hidden">
             <button className="p-1 -ml-2" onClick={() => onNavigate('home')}>
                 <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
             </button>
             
             {/* Nombre truncado como en la captura */}
             <h1 className="font-bold text-[18px] text-black truncate max-w-[150px]">
                 {profile.name.split(' ').slice(0, 2).join(' ')} ...
             </h1>
         </div>

         <div className="flex items-center space-x-3">
             {/* Enlace de Enviar mensaje con MAILTO - Siempre visible */}
             <span 
                onClick={handleMessengerClick}
                className="text-[#0866ff] text-[16px] font-normal cursor-pointer hover:underline"
             >
                 Enviar mensaje
             </span>

             {/* NUEVO: Botón de Menú (Configuración / Estadísticas) - SOLO PARA DUEÑO */}
             {isOwner && (
                 <div className="relative" ref={configMenuRef}>
                     <button onClick={() => setShowConfigMenu(!showConfigMenu)} className="p-1">
                        <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                     </button>
                     
                     {showConfigMenu && (
                         <div className="absolute top-full right-0 mt-2 w-56 bg-white shadow-xl border border-gray-200 rounded-lg z-50 animate-in fade-in zoom-in-95 py-1">
                             <button onClick={() => handleConfigOption('Configuración')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 text-sm text-[#050505] font-semibold border-b border-gray-100">
                                 <span>⚙️</span>
                                 <span>Configuración</span>
                             </button>
                             <button onClick={() => handleConfigOption('Estadísticas')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 text-sm text-[#050505] font-semibold border-b border-gray-100">
                                 <span>📊</span>
                                 <span>Estadísticas</span>
                             </button>
                             
                             {/* NUEVO: Botón de Cerrar Sesión en Menú Móvil */}
                             <button onClick={() => handleConfigOption('Cerrar sesión')} className="w-full text-left px-4 py-3 hover:bg-gray-100 flex items-center space-x-3 text-sm text-red-600 font-semibold">
                                 <span>🚪</span>
                                 <span>Cerrar sesión</span>
                             </button>
                         </div>
                     )}
                 </div>
             )}

             {/* Lupa de búsqueda - Siempre visible o solo dueño? Dejamos visible por estética, no es editable */}
             <button className="p-1">
                 <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
             </button>
             
             {/* Menú de usuario (Invisible/Pequeño en visitante, visible en dueño para salir) */}
             <button onClick={() => setShowUserMenu(!showUserMenu)} className="p-0">
                 {/* El icono del menú se omite visualmente en móvil si es visitante, o se deja transparente para funcionalidad oculta si se desea */}
             </button>
         </div>
         
         {/* Menu Movil Overlay (Usuario) */}
         {showUserMenu && (
             <div className="absolute top-14 right-2 w-64 bg-white shadow-xl border border-gray-200 rounded-lg p-2 z-50">
                 {isOwner ? (
                     <button onClick={() => { onLogout && onLogout(); setShowUserMenu(false); }} className="w-full flex items-center space-x-3 p-3 hover:bg-gray-100 rounded-lg">
                        <span className="font-bold">Cerrar sesión</span>
                     </button>
                 ) : (
                     <button onClick={() => { onRequestLogin && onRequestLogin(); setShowUserMenu(false); }} className="w-full flex items-center space-x-3 p-3 hover:bg-gray-100 rounded-lg">
                        <span className="font-bold text-[#0866ff]">Soy el dueño (Ingresar)</span>
                     </button>
                 )}
             </div>
         )}
      </div>
    </header>
  );
}
