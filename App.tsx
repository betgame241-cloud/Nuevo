
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import ProfileHeader from './components/ProfileHeader';
import Sidebar from './components/Sidebar';
import Feed from './components/Feed';
import ChatModal from './components/ChatModal';
import StoriesTray from './components/StoriesTray';
import Login from './components/Login'; 
import StatsModal from './components/StatsModal'; 
import { Post, ProfileData, Story, TabType, PrivacyLevel, Comment, ReactionType, GlobalView, StatsData, ContentItem } from './types';
import { getData, saveData } from './services/db';

// --- DATOS INICIALES (Paco Show) ---
const INITIAL_PROFILE: ProfileData = {
  name: "Paco Show Comediante",
  username: "pacoshowoficial",
  bio: "Comediante,Mexicano Con Varios Años En Este Medio Besos en El Llamamoscas",
  profilePic: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=800&auto=format&fit=crop", 
  coverPhoto: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1600&auto=format&fit=crop", 
  followers: "193 mil", 
  following: "2.7 mil",
  messengerLink: "pacoshow",
  intro: {
    category: "Página · Creador digital",
    rating: "",
    work: "", 
    education: "",
    location: "",
    status: "",
    joinedDate: "",
    website: "linktr.ee/fechaspacoshow"
  },
  friends: [
    { id: 'f1', name: "Fan 1", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop", active: true },
    { id: 'f2', name: "Fan 2", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop", active: true },
    { id: 'f3', name: "Fan 3", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop" }
  ],
  photos: [
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=500",
    "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=500",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=500",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=500"
  ]
};

const INITIAL_STORIES: Story[] = [];

const INITIAL_POSTS: Post[] = [
  {
    id: 'story_update_1',
    author: "Paco Show Comediante",
    avatar: INITIAL_PROFILE.profilePic,
    content: "",
    timestamp: "2 h",
    likes: 0,
    comments: 0,
    userReaction: null,
    isStoryUpdate: true,
    commentsList: []
  }
];

// Datos iniciales de estadísticas (incluyendo contenido mockeado inicial)
const INITIAL_STATS: StatsData = {
    reach: { value: "12,4 M", percentage: "+15%", trend: "up" },
    engagement: { value: "1,2 M", percentage: "+8%", trend: "up" },
    followers: { value: "12.5 K", percentage: "+2%", trend: "up" },
    videoViews: { value: "8,9 M", percentage: "-1.5%", trend: "down" },
    content: [
      {
        id: '1',
        image: 'https://images.unsplash.com/photo-1596838132731-3301c3fd4317?w=100&h=100&fit=crop',
        title: 'casino nuevo pagando bien ...',
        subtitle: '2 comentarios · 67 visualizaciones',
        date: '7 dic. 2025',
        privacy: 'public',
        type: 'image'
      },
      {
        id: '2',
        image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
        title: 'Sin contenido de texto',
        subtitle: '1 reacción',
        date: '15 nov. 2025',
        privacy: 'public',
        type: 'image'
      }
    ],
    audience: [
      { label: "35-44", percentage: "41.5%" },
      { label: "45-54", percentage: "23.4%" },
      { label: "Other", percentage: "21.9%" },
      { label: "25-34", percentage: "13.2%" }
    ],
    traffic: [
      { label: "Friends and followers", percentage: "90.0%" },
      { label: "Exploration", percentage: "3.0%" },
      { label: "Search", percentage: "3.0%" },
      { label: "Other", percentage: "2.0%" }
    ]
};

// --- VISTAS GLOBALES ---
const RightSidebar = ({ friends }: { friends: any[] }) => (
    <div className="hidden xl:block w-[300px] fixed right-0 top-14 bottom-0 p-4 overflow-y-auto hover:overflow-y-auto no-scrollbar pt-4">
        <h3 className="font-semibold text-gray-500 mb-2">Publicidad</h3>
        <div className="mb-4 cursor-pointer">
            <div className="flex items-center space-x-3 mb-2">
                 <img src="https://picsum.photos/100/100?random=1" className="w-24 h-24 rounded-lg object-cover" />
                 <div className="flex-1">
                     <p className="font-semibold text-sm">Tour 2025</p>
                     <p className="text-xs text-gray-500">pacoshow.com</p>
                 </div>
            </div>
        </div>
    </div>
);

const MarketplaceView = () => (
    <div className="pt-4 max-w-6xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-4 text-[#050505]">Marketplace</h2>
    </div>
);

const WatchView = () => (
    <div className="pt-4 max-w-[800px] mx-auto space-y-4">
        <div className="text-center">Video Feed</div>
    </div>
);

const GamingView = () => (
    <div className="pt-4 max-w-6xl mx-auto px-4">
        <div className="text-center">Gaming</div>
    </div>
);


const PhotosView = ({ photos, onPhotoClick }: { photos: string[], onPhotoClick: (url: string) => void }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 animate-fade-in">
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-bold text-[#050505]">Fotos</h2>
    </div>
    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1">
      {photos.map((url, i) => (
        <div key={i} onClick={() => onPhotoClick(url)} className="aspect-square bg-gray-100 overflow-hidden cursor-pointer hover:opacity-95 transition-opacity">
          <img src={url} className="w-full h-full object-cover" alt="gallery" />
        </div>
      ))}
      {photos.length === 0 && <p className="col-span-3 text-gray-500 p-4">No hay fotos para mostrar.</p>}
    </div>
  </div>
);

const FriendsView = ({ friends }: { friends: any[] }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 animate-fade-in">
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-bold text-[#050505]">Seguidos</h2>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {friends.map((friend) => (
        <div key={friend.id} className="flex items-center space-x-3 p-2 border border-gray-100 rounded-lg hover:shadow-md transition cursor-pointer">
          <img src={friend.avatar} className="w-20 h-20 rounded-lg object-cover bg-gray-200" alt={friend.name} />
          <div className="flex-1 min-w-0">
             <p className="font-bold text-[#050505] truncate">{friend.name}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const AboutView = ({ intro }: { intro: any }) => (
   <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-fade-in">
      <h2 className="text-xl font-bold text-[#050505] mb-6">Información</h2>
      <div className="space-y-4">
        {intro.category && (
            <div className="flex items-center gap-3">
                <span className="text-2xl text-gray-400">📂</span>
                <div><p className="text-[#050505] text-[15px]">{intro.category}</p></div>
            </div>
        )}
        {intro.website && (
            <div className="flex items-center gap-3">
                <span className="text-2xl text-gray-400">🔗</span>
                <div><a href={`https://${intro.website}`} target="_blank" rel="noreferrer" className="text-[#050505] font-semibold hover:underline text-[15px]">{intro.website}</a></div>
            </div>
        )}
        {intro.work && (
             <div className="flex items-center gap-3">
                <span className="text-2xl text-gray-400">💼</span>
                <div><p className="text-[#050505] text-[15px]">{intro.work}</p></div>
            </div>
        )}
        {intro.education && (
            <div className="flex items-center gap-3">
                <span className="text-2xl text-gray-400">🎓</span>
                <div><p className="text-[#050505] text-[15px]">{intro.education}</p></div>
            </div>
        )}
        {intro.location && (
            <div className="flex items-center gap-3">
                <span className="text-2xl text-gray-400">📍</span>
                <div><p className="text-[#050505] text-[15px]">{intro.location}</p></div>
            </div>
        )}
      </div>
   </div>
);

const VideosProfileView = ({ posts }: { posts: Post[] }) => {
  const videoPosts = posts.filter(p => p.video);
  
  return (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 animate-fade-in">
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-bold text-[#050505]">Videos</h2>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {videoPosts.length > 0 ? videoPosts.map((post) => (
        <div key={post.id} className="cursor-pointer group">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-gray-200">
             <video src={post.video} className="w-full h-full object-cover" />
             <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-transparent transition">
                <div className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </div>
             </div>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#050505] truncate">{post.content || "Video sin descripción"}</p>
        </div>
      )) : (
          <p className="col-span-3 text-gray-500 text-center py-8">No has subido ningún video aún.</p>
      )}
    </div>
  </div>
  );
};

const ReelsView = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 animate-fade-in">
    <h2 className="text-xl font-bold text-[#050505] mb-4">Reels</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="cursor-pointer group relative aspect-[9/16] bg-gray-800 rounded-lg overflow-hidden">
           <img src={`https://picsum.photos/seed/reel${i}/300/500`} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-500" alt="" />
           <div className="absolute bottom-2 left-2 flex items-center space-x-1 text-white text-xs font-bold drop-shadow-md">
               <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
               <span>12.5 K</span>
           </div>
        </div>
      ))}
    </div>
  </div>
);

const ImageViewer = ({ url, onClose }: { url: string, onClose: () => void }) => (
    <div className="fixed inset-0 z-[300] bg-black/95 flex items-center justify-center animate-fade-in" onClick={onClose}>
        <button onClick={onClose} className="absolute top-4 right-4 text-white p-2 bg-white/10 rounded-full hover:bg-white/20 transition z-50">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <img src={url} className="max-w-full max-h-[90vh] object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} alt="Full screen" />
    </div>
);


// Estados de la app
type AuthState = 'loading' | 'guest' | 'owner' | 'login_screen';

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('loading');
  
  // Estado de seguridad para evitar sobrescribir DB antes de cargar
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const [profile, setProfile] = useState<ProfileData>(INITIAL_PROFILE);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [stories, setStories] = useState<Story[]>(INITIAL_STORIES);
  
  // ESTADO DE ESTADÍSTICAS
  const [stats, setStats] = useState<StatsData>(INITIAL_STATS);
  const [isStatsOpen, setIsStatsOpen] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  
  const [activeTab, setActiveTab] = useState<TabType>('posts'); 
  const [globalView, setGlobalView] = useState<GlobalView>('profile');
  
  // Estados de visualización
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [viewingStory, setViewingStory] = useState<Story | null>(null);

  // Estados para Creador de Historias Centralizado
  const [isStoryCreatorOpen, setIsStoryCreatorOpen] = useState(false);
  const [storyPreviewFile, setStoryPreviewFile] = useState<string | null>(null);
  const [storyPreviewType, setStoryPreviewType] = useState<'image' | 'video'>('image');
  const [storyLink, setStoryLink] = useState('');
  const [storyPrivacy, setStoryPrivacy] = useState<PrivacyLevel>('public');
  const [shareStoryToFeed, setShareStoryToFeed] = useState(true);

  useEffect(() => {
    // 1. CARGA INICIAL
    const loadData = async () => {
      try {
        const savedProfile = await getData('profile');
        const savedPosts = await getData('posts');
        const savedStories = await getData('stories');
        const savedStats = await getData('stats'); 

        // Solo usar valores por defecto si NO hay nada en DB
        if (savedProfile) {
            setProfile(savedProfile);
        } else {
            // Guardar iniciales solo si la DB está vacía
            saveData('profile', INITIAL_PROFILE);
        }

        if (savedPosts && Array.isArray(savedPosts) && savedPosts.length > 0) {
            setPosts(savedPosts);
        } else {
            saveData('posts', INITIAL_POSTS);
            setPosts(INITIAL_POSTS);
        }

        if (savedStories && Array.isArray(savedStories) && savedStories.length > 0) {
            setStories(savedStories);
        } else {
            setStories(INITIAL_STORIES);
            saveData('stories', INITIAL_STORIES);
        }

        if (savedStats) {
            setStats({...INITIAL_STATS, ...savedStats});
        } else {
            saveData('stats', INITIAL_STATS);
        }

        // Marcar que los datos están cargados para habilitar el guardado automático
        setIsDataLoaded(true);

        // 2. AUTH - Verificar login real
        const hasAuth = localStorage.getItem('fb_clone_auth');
        if (hasAuth === 'true') {
            setAuthState('owner');
        } else {
            setAuthState('login_screen');
        }

      } catch (err) {
        console.error("Error loading DB", err);
        setAuthState('login_screen');
        setIsDataLoaded(true); // Permitir app funcionar aunque falle DB
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (authState !== 'loading') document.title = globalView === 'profile' ? `${profile.name} | Facebook` : 'Facebook';
  }, [profile.name, authState, globalView]);

  // Persistencia INTELIGENTE: Solo guarda si los datos ya fueron cargados inicialmente
  useEffect(() => { if (isDataLoaded && authState !== 'loading') saveData('profile', profile); }, [profile, authState, isDataLoaded]);
  useEffect(() => { if (isDataLoaded && authState !== 'loading') saveData('posts', posts); }, [posts, authState, isDataLoaded]);
  useEffect(() => { if (isDataLoaded && authState !== 'loading') saveData('stories', stories); }, [stories, authState, isDataLoaded]);
  useEffect(() => { if (isDataLoaded && authState !== 'loading') saveData('stats', stats); }, [stats, authState, isDataLoaded]); 

  // Logout lleva a la pantalla de LOGIN
  const handleLogout = () => {
    localStorage.removeItem('fb_clone_auth');
    setAuthState('login_screen'); 
    window.history.replaceState(null, '', window.location.pathname);
  };

  const handleLoginSuccess = () => {
      setAuthState('owner');
  };

  const handleGuestView = () => {
      setAuthState('guest');
  };
  
  const requestLogin = () => {
      setAuthState('login_screen');
  };

  const handleToggleOwnerMode = () => {
    setAuthState(current => current === 'owner' ? 'guest' : 'owner');
  };

  // Determinar si es dueño para pasar a componentes
  const isOwner = authState === 'owner';

  const updateProfile = (newData: Partial<ProfileData>) => {
    if (!isOwner) return; 
    setProfile(prev => ({ ...prev, ...newData }));
  };

  const handleAddPost = (content: string, media?: { type: 'image' | 'video', url: string, link?: string }) => {
    if (!isOwner) return;
    const newPostId = Date.now().toString();
    
    // Crear el Post normal
    const newPost: Post = {
      id: newPostId,
      author: profile.name,
      avatar: profile.profilePic,
      content: content,
      timestamp: "Justo ahora",
      likes: 0,
      comments: 0,
      userReaction: null,
      image: media?.type === 'image' ? media.url : undefined,
      video: media?.type === 'video' ? media.url : undefined,
      actionLink: media?.link, 
      commentsList: []
    };
    setPosts([newPost, ...posts]);

    // AGREGAR AL CONTENIDO DE ESTADÍSTICAS SI TIENE IMAGEN O VIDEO
    if (media && media.url) {
        // Formato fecha: 7 dic. 2025
        const dateStr = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
        
        const newContentItem: ContentItem = {
            id: newPostId,
            image: media.url,
            title: content ? content : "Sin contenido de texto",
            subtitle: "0 visualizaciones", // Inicialmente 0
            date: dateStr,
            privacy: 'public',
            type: media.type
        };

        setStats(prev => ({
            ...prev,
            content: [newContentItem, ...(prev.content || [])]
        }));
    }
  };

  const handleUpdateProfileImage = (type: 'profile' | 'cover', url: string) => {
    if (!isOwner) return;
    const field = type === 'profile' ? 'profilePic' : 'coverPhoto';
    setProfile(prev => ({ ...prev, [field]: url }));
    const content = type === 'profile' ? "actualizó su foto de perfil." : "actualizó su foto de portada.";
    const newPostId = Date.now().toString();
    const newPost: Post = {
      id: newPostId,
      author: profile.name,
      avatar: type === 'profile' ? url : profile.profilePic, 
      content: content,
      timestamp: "Justo ahora",
      likes: 0,
      comments: 0,
      userReaction: null,
      image: url, 
      commentsList: []
    };
    setPosts([newPost, ...posts]);
    
    // Agregar cambio de foto de perfil/portada a estadísticas
    const dateStr = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
    const newContentItem: ContentItem = {
        id: newPostId,
        image: url,
        title: content,
        subtitle: "0 reacciones",
        date: dateStr,
        privacy: 'public',
        type: 'image'
    };
    setStats(prev => ({
        ...prev,
        content: [newContentItem, ...(prev.content || [])]
    }));
  };

  const handleSharePostToFeed = (originalPost: Post) => {
      const newPost: Post = {
        id: Date.now().toString(),
        author: profile.name,
        avatar: profile.profilePic,
        content: "", 
        timestamp: "Justo ahora",
        likes: 0,
        comments: 0,
        userReaction: null,
        sharedPost: originalPost,
        commentsList: []
      };
      setPosts([newPost, ...posts]);
  };
  
  const handlePostComment = (postId: string, text: string) => {
      const newComment: Comment = {
          id: Date.now().toString(),
          author: isOwner ? profile.name : "Visitante",
          avatar: isOwner ? profile.profilePic : "https://cdn-icons-png.flaticon.com/512/149/149071.png",
          text: text,
          timestamp: "Justo ahora"
      };
      setPosts(prevPosts => prevPosts.map(post => {
          if (post.id === postId) {
              return {
                  ...post,
                  comments: post.comments + 1,
                  commentsList: [...(post.commentsList || []), newComment]
              };
          }
          return post;
      }));
  };

  const handleReaction = (postId: string, type: ReactionType) => {
    setPosts(prevPosts => prevPosts.map(post => {
        if (post.id === postId) {
            if (post.userReaction === type) {
                return { ...post, userReaction: null, likes: Math.max(0, post.likes - 1) };
            }
            return { ...post, userReaction: type, likes: post.likes + 1 };
        }
        return post;
    }));
  };

  // --- Lógica del Creador de Historias Centralizado ---
  const handleStoryFileSelection = (file: File) => {
      if (file.size > 25 * 1024 * 1024) { 
          alert("El archivo es demasiado grande (Máx 25MB).");
          return;
      }
      const reader = new FileReader();
      const isVideo = file.type.startsWith('video/');
      reader.onloadend = () => {
         setStoryPreviewFile(reader.result as string);
         setStoryPreviewType(isVideo ? 'video' : 'image');
         setStoryLink('');
         setStoryPrivacy('public');
         setShareStoryToFeed(true);
         setIsStoryCreatorOpen(true);
      };
      reader.readAsDataURL(file);
  };

  const publishStory = () => {
    if (!isOwner || !storyPreviewFile) return;
    
    // Validar enlace si existe
    let finalLink = storyLink.trim();
    if (finalLink && !finalLink.startsWith('http')) {
        finalLink = 'https://' + finalLink;
    }

    // Añadir historia
    const newStory: Story = {
      id: Date.now().toString(),
      imageUrl: storyPreviewFile,
      mediaType: storyPreviewType,
      userName: profile.name,
      userAvatar: profile.profilePic,
      timestamp: Date.now(),
      privacy: storyPrivacy,
      link: finalLink || undefined
    };
    setStories([newStory, ...stories]);

    // Opcional: Compartir en feed
    if (shareStoryToFeed) {
         const newPost: Post = {
            id: Date.now().toString(),
            author: profile.name,
            avatar: profile.profilePic,
            content: "",
            timestamp: "Justo ahora",
            likes: 0,
            comments: 0,
            userReaction: null,
            isStoryUpdate: true,
            commentsList: []
         };
         setPosts([newPost, ...posts]);
    }

    setIsStoryCreatorOpen(false);
    setStoryPreviewFile(null);
  };
  
  const updateStoryPrivacy = (id: string, privacy: PrivacyLevel) => {
    if (!isOwner) return;
    setStories(prevStories => prevStories.map(story => 
        story.id === id ? { ...story, privacy: privacy } : story
    ));
  };
  
  // Nueva función para eliminar historias
  const handleDeleteStory = (storyId: string) => {
      if (!isOwner) return;
      setStories(prevStories => prevStories.filter(s => s.id !== storyId));
  };

  const myActiveStory = stories.find(s => s.userName === profile.name) || null;
  const allPhotos = [...profile.photos];
  posts.forEach(p => {
      if (p.image && !allPhotos.includes(p.image)) {
          allPhotos.unshift(p.image);
      }
  });

  if (authState === 'login_screen') {
      return <Login onLogin={handleLoginSuccess} onGuestAccess={handleGuestView} />;
  }

  if (authState === 'loading') {
     return (
        <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-[#0866ff] rounded-full animate-spin mb-4"></div>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] pb-10 font-sans">
      <Header 
        profile={profile} 
        activeView={globalView} 
        onNavigate={(view) => {
            if (view === 'home') {
                setGlobalView('profile'); 
                setActiveTab('posts');
            } else {
                setGlobalView(view);
            }
        }}
        onLogout={handleLogout}
        isOwner={isOwner}
        onRequestLogin={requestLogin}
        onOpenStats={() => setIsStatsOpen(true)} // Pasar prop
      />
      
      <RightSidebar friends={profile.friends} />

      {globalView === 'profile' && (
        <main className="max-w-[1250px] mx-auto pt-0 md:pr-[300px]">
            <ProfileHeader 
            profile={profile} 
            onUpdate={updateProfile}
            onUpdateImage={handleUpdateProfileImage} 
            onOpenChat={() => setIsChatOpen(true)}
            onStorySelect={handleStoryFileSelection} 
            hasStories={stories.length > 0}
            myStory={myActiveStory}
            onViewStory={setViewingStory}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isOwner={isOwner}
            />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4 px-0 md:px-4">
            
            {activeTab === 'posts' && (
                <>
                <div className="lg:col-span-5 xl:col-span-5 space-y-4 px-2 md:px-0 order-2 lg:order-1">
                    <Sidebar 
                    profile={profile} 
                    onUpdate={updateProfile} 
                    setActiveTab={setActiveTab} 
                    isOwner={isOwner}
                    onPhotoClick={setViewingImage}
                    onToggleOwnerMode={handleToggleOwnerMode}
                    />
                </div>

                <div className="lg:col-span-7 xl:col-span-7 space-y-4 px-2 md:px-0 order-1 lg:order-2">
                    <StoriesTray 
                    stories={stories} 
                    profile={profile} 
                    onStorySelect={handleStoryFileSelection}
                    onUpdateStoryPrivacy={updateStoryPrivacy}
                    isOwner={isOwner}
                    onAddPost={handleAddPost} 
                    viewingStory={viewingStory}
                    onCloseStory={() => setViewingStory(null)}
                    onViewStory={setViewingStory}
                    onDeleteStory={handleDeleteStory} // Pasar la función de eliminar
                    />
                    <Feed 
                    posts={posts} 
                    onAddPost={handleAddPost}
                    onUpdatePost={(id, c) => setPosts(prev => prev.map(p => p.id === id ? {...p, content: c} : p))}
                    onReaction={handleReaction}
                    onDeletePost={(id) => setPosts(prev => prev.filter(p => p.id !== id))}
                    onSharePost={handleSharePostToFeed}
                    onComment={handlePostComment}
                    onImageClick={setViewingImage}
                    profilePic={profile.profilePic}
                    isOwner={isOwner}
                    />
                </div>
                </>
            )}

            {activeTab === 'photos' && <div className="col-span-12 px-2 md:px-0"><PhotosView photos={allPhotos} onPhotoClick={setViewingImage} /></div>}
            {activeTab === 'friends' && <div className="col-span-12 px-2 md:px-0"><FriendsView friends={profile.friends} /></div>}
            {activeTab === 'about' && <div className="col-span-12 px-2 md:px-0"><AboutView intro={profile.intro} /></div>}
            {activeTab === 'videos' && <div className="col-span-12 px-2 md:px-0"><VideosProfileView posts={posts} /></div>}
            {activeTab === 'reels' && <div className="col-span-12 px-2 md:px-0"><ReelsView /></div>}

            </div>
        </main>
      )}

      {globalView === 'marketplace' && <MarketplaceView />}
      {globalView === 'watch' && <WatchView />}
      {globalView === 'gaming' && <GamingView />}
      {globalView === 'groups' && <div className="text-center mt-10 text-gray-500 font-bold text-xl">Grupos (Próximamente)</div>}

      {viewingImage && <ImageViewer url={viewingImage} onClose={() => setViewingImage(null)} />}
      {isChatOpen && <ChatModal profile={profile} onClose={() => setIsChatOpen(false)} />}
      
      {/* MODAL DE ESTADÍSTICAS */}
      {isStatsOpen && (
          <StatsModal 
              stats={stats} 
              onUpdateStats={setStats} 
              onClose={() => setIsStatsOpen(false)} 
          />
      )}

      {/* --- CREADOR DE HISTORIAS MODAL --- */}
      {isStoryCreatorOpen && storyPreviewFile && (
         <div className="fixed inset-0 z-[300] bg-black flex items-center justify-center md:bg-black/90 md:p-4">
             <div className="relative w-full h-full md:max-w-[400px] md:h-[85vh] bg-black md:rounded-xl overflow-hidden shadow-2xl flex flex-col">
                <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
                   <button onClick={() => setIsStoryCreatorOpen(false)} className="text-white bg-black/40 p-2 rounded-full backdrop-blur-md hover:bg-black/60 transition">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                   </button>
                   <span className="text-white font-bold drop-shadow-md">Crear historia</span>
                   <div className="w-10"></div>
                </div>

                <div className="flex-1 relative flex items-center justify-center bg-[#181818]">
                   {storyPreviewType === 'video' ? (
                      <video src={storyPreviewFile} className="max-h-full max-w-full object-contain" controls autoPlay playsInline webkit-playsinline="true" loop muted />
                   ) : (
                      <img src={storyPreviewFile} className="max-h-full max-w-full object-contain" alt="preview" />
                   )}
                </div>

                <div className="bg-white p-4 space-y-4 z-20 rounded-t-2xl animate-in slide-in-from-bottom">
                    <div className="flex items-center justify-between">
                         <label className="text-xs font-bold text-gray-500 uppercase">Visibilidad</label>
                         <div className="relative">
                            <select value={storyPrivacy} onChange={(e) => setStoryPrivacy(e.target.value as PrivacyLevel)} className="appearance-none bg-gray-100 text-[#050505] font-semibold text-sm px-4 py-2 rounded-lg outline-none pr-8 cursor-pointer hover:bg-gray-200 transition">
                                <option value="public">🌎 Público</option>
                                <option value="friends">👥 Amigos</option>
                                <option value="private">🔒 Solo yo</option>
                            </select>
                         </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-bold text-gray-700 flex items-center">
                            <span className="mr-2 text-xl">🔗</span> Añadir enlace
                        </label>
                        <div className="flex items-center bg-gray-100 rounded-lg px-3 py-3 border border-gray-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                             <input 
                                type="url" 
                                placeholder="Ej: youtube.com/mivideo" 
                                className="bg-transparent w-full outline-none text-[15px] text-black placeholder-gray-500 font-medium" 
                                value={storyLink} 
                                onChange={(e) => setStoryLink(e.target.value)} 
                             />
                        </div>
                    </div>

                    <div className="flex flex-col py-2 border-t border-gray-100 mt-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-[#050505] flex items-center cursor-pointer select-none">
                                <span className="mr-2">Compartir también en Noticias</span>
                            </label>
                            <input 
                                type="checkbox" 
                                checked={shareStoryToFeed} 
                                onChange={(e) => setShareStoryToFeed(e.target.checked)}
                                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                        </div>
                        <span className="text-xs text-gray-500 mt-1">Se guardará automáticamente en tu perfil.</span>
                    </div>
                    
                    <button onClick={publishStory} className="w-full bg-[#0866ff] text-white font-bold py-3 rounded-lg hover:bg-blue-600 transition flex items-center justify-center space-x-2 active:scale-95 shadow-md">
                       <span>Compartir ahora</span>
                       <span className="text-xs bg-white/20 px-2 py-0.5 rounded uppercase">{storyPrivacy === 'public' ? 'Público' : storyPrivacy === 'friends' ? 'Amigos' : 'Privado'}</span>
                    </button>
                </div>
             </div>
         </div>
      )}
    </div>
  );
}
