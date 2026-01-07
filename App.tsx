import React, { useState, useEffect, useRef } from 'react';
import { Search, MoreHorizontal, CheckCircle, Image as ImageIcon, Plus, X, MapPin, Eye, Loader2, Camera, Bell, MessageCircle, LogOut, Heart, ThumbsUp, MessageSquare, Share2, Briefcase, Home, GraduationCap, WifiOff } from 'lucide-react';
import { ProfileData, Story, Post } from './types';
import PostCard from './components/PostCard';
import CreatePost from './components/CreatePost';
import StoryViewer from './components/StoryViewer';

// Firebase Imports
import { db, storage } from './firebaseConfig';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, doc, getDoc, setDoc, getDocs, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Datos iniciales por defecto (Solo se usan mientras carga)
const INITIAL_PROFILE: ProfileData = {
  name: "Cargando usuario...",
  verified: false,
  followers: "0",
  following: 0,
  bio: "...",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=loading", 
  cover: "https://picsum.photos/id/193/1000/500", 
  tags: [],
  reviews: { percentage: 0, count: 0 },
  friendStatus: 'none'
};

export const App: React.FC = () => {
  // Estado de Navegación y Datos
  const [activeTab, setActiveTab] = useState('Publicaciones');
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [viewingStoryIndex, setViewingStoryIndex] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Perfil e Identidad
  const [profile, setProfile] = useState<ProfileData>(INITIAL_PROFILE);
  const [profileId, setProfileId] = useState('user');
  const [isOwner, setIsOwner] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Buscador
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<ProfileData[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Estado de la Base de Datos
  const [dbConnectionError, setDbConnectionError] = useState(false);

  // Modales
  const [showEditModal, setShowEditModal] = useState(false);
  const [tempProfile, setTempProfile] = useState<ProfileData>(INITIAL_PROFILE);
  const [showShareModal, setShowShareModal] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Refs para inputs de archivos
  const storyInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // 1. INICIALIZACIÓN Y SEGURIDAD
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    
    // Gestión de IDs
    let currentId = params.get('id');
    if (!currentId) {
        currentId = 'usuario_principal'; // ID fijo para el dueño por defecto
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set('id', currentId);
        window.history.replaceState(null, '', newUrl.toString());
    }
    setProfileId(currentId);

    // Lógica de Dueño vs Visitante
    const viewParam = params.get('view');
    if (viewParam === 'guest') {
        setIsOwner(false);
    } else {
        setIsOwner(true); // Si no dice ?view=guest, asumimos que es el dueño editando
    }

    // Cargar perfil desde Firebase
    const fetchProfile = async () => {
        setLoadingProfile(true);
        try {
            const docRef = doc(db, "users", currentId!);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data() as ProfileData;
                setProfile({ ...data, id: docSnap.id });
                setDbConnectionError(false);
            } else {
                // Si no existe y soy el dueño, lo creo
                if (viewParam !== 'guest') {
                    const newProfile: ProfileData = {
                        name: "Doris Jocelyn", // Nombre por defecto
                        verified: true,
                        followers: "12M",
                        following: 150,
                        bio: "Creadora de contenido | Maquillaje y Terror 👻💄",
                        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Doris",
                        cover: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=2070&auto=format&fit=crop",
                        tags: ["Creador digital", "Artista"],
                        reviews: { percentage: 98, count: 5430 },
                        friendStatus: 'none'
                    };
                    await setDoc(doc(db, "users", currentId!), newProfile);
                    setProfile(newProfile);
                    setDbConnectionError(false);
                } else {
                     setProfile({...INITIAL_PROFILE, name: "Perfil no encontrado"});
                }
            }
        } catch (error: any) {
            console.error("Error crítico de Firebase:", error);
            setDbConnectionError(true);
            // Fallback visual para que no se vea roto, pero avisando error
            setProfile({...INITIAL_PROFILE, name: "Error de Conexión"});
        } finally {
            setLoadingProfile(false);
        }
    };

    fetchProfile();
  }, []);

  // 2. ESCUCHADORES EN TIEMPO REAL (HISTORIAS Y POSTS)
  useEffect(() => {
    if (!profileId) return;

    // Escuchar Posts
    const qPosts = query(collection(db, "posts"), orderBy("timestamp", "desc"));
    const unsubscribePosts = onSnapshot(qPosts, (snapshot) => {
        const loadedPosts = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Post))
            .filter(p => p.userId === profileId); // Filtrar solo los de este perfil
        setPosts(loadedPosts);
    }, (error) => {
        console.error("Error leyendo posts:", error);
        setDbConnectionError(true);
    });

    // Escuchar Historias
    const qStories = query(collection(db, "stories"), orderBy("timestamp", "desc"));
    const unsubscribeStories = onSnapshot(qStories, (snapshot) => {
        const loadedStories = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data(), viewed: false } as Story))
            .filter(s => s.userId === profileId);
        setStories(loadedStories);
    }, (error) => console.error("Error leyendo historias:", error));

    return () => {
        unsubscribePosts();
        unsubscribeStories();
    };
  }, [profileId]);

  // Buscador simple
  useEffect(() => {
    if (searchTerm.length < 2) return;
    const timer = setTimeout(async () => {
        try {
            const q = query(
                collection(db, "users"), 
                where("name", ">=", searchTerm), 
                where("name", "<=", searchTerm + '\uf8ff')
            );
            const querySnapshot = await getDocs(q);
            const results: ProfileData[] = [];
            querySnapshot.forEach((doc) => results.push({ id: doc.id, ...doc.data() } as ProfileData));
            setSearchResults(results);
        } catch (e) { console.error(e); }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // ACCIONES: CREAR POST
  const handleCreatePost = async (content: string, imageFile: File | null) => {
    if (!isOwner) return;
    setIsUploading(true);
    try {
        let imageUrl = null;
        if (imageFile) {
            const storageRef = ref(storage, `posts/${profileId}/${Date.now()}_${imageFile.name}`);
            await uploadBytes(storageRef, imageFile);
            imageUrl = await getDownloadURL(storageRef);
        }

        await addDoc(collection(db, "posts"), {
            content,
            imageUrl,
            likes: 0,
            reactions: {},
            commentsCount: 0,
            shares: 0,
            timestamp: serverTimestamp(),
            user: { name: profile.name, avatar: profile.avatar, verified: profile.verified },
            userId: profileId
        });
    } catch (error) {
        alert("Error al publicar. Verifica tu conexión.");
        console.error(error);
    } finally {
        setIsUploading(false);
    }
  };

  // ACCIONES: SUBIR HISTORIA
  const handleStoryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isOwner || !e.target.files?.[0]) return;
    setIsUploading(true);
    try {
        const file = e.target.files[0];
        const storageRef = ref(storage, `stories/${profileId}/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        const imageUrl = await getDownloadURL(storageRef);

        await addDoc(collection(db, "stories"), {
            imageUrl,
            user: profile.name,
            userAvatar: profile.avatar,
            timestamp: Date.now(),
            userId: profileId,
            viewed: false
        });
    } catch (error) {
        alert("No se pudo subir la historia.");
        console.error(error);
    } finally {
        setIsUploading(false);
    }
  };

  // ACCIONES: CAMBIAR FOTO PERFIL/PORTADA
  const handleProfileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
      if (!isOwner || !e.target.files?.[0]) return;
      setIsUploading(true);
      try {
          const file = e.target.files[0];
          const storageRef = ref(storage, `profiles/${profileId}/${type}_${Date.now()}`);
          await uploadBytes(storageRef, file);
          const url = await getDownloadURL(storageRef);
          
          await setDoc(doc(db, "users", profileId), { ...profile, [type]: url }, { merge: true });
          setProfile(prev => ({ ...prev, [type]: url }));
      } catch (err) { console.error(err); } finally { setIsUploading(false); }
  };

  const handleShareProfile = () => {
    const url = `${window.location.origin}${window.location.pathname}?id=${profileId}&view=guest`;
    setGeneratedLink(url);
    setShowShareModal(true);
    navigator.clipboard.writeText(url);
  };

  const saveProfileChanges = async () => {
      if (!isOwner) return;
      try {
          await setDoc(doc(db, "users", profileId), tempProfile, { merge: true });
          setProfile(tempProfile);
          setShowEditModal(false);
      } catch (e) { alert("Error al guardar cambios"); }
  };

  if (loadingProfile) {
      return <div className="min-h-screen flex items-center justify-center bg-[#F0F2F5]"><Loader2 className="animate-spin text-fb-blue" size={40} /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-[#050505]">
        
        {/* BARRA DE ERROR CRÍTICO */}
        {dbConnectionError && (
            <div className="bg-red-600 text-white px-4 py-3 text-center font-bold flex items-center justify-center gap-2 sticky top-0 z-[60]">
                <WifiOff /> ERROR: Base de datos no activada. Tus cambios NO se guardarán para otros. Ve a la consola de Firebase.
            </div>
        )}

        {/* LOADING OVERLAY */}
        {isUploading && (
            <div className="fixed inset-0 z-[100] bg-black/50 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                <Loader2 size={50} className="animate-spin mb-4" />
                <p className="font-semibold text-xl">Subiendo a la nube...</p>
            </div>
        )}

        {/* STORY VIEWER */}
        {viewingStoryIndex !== null && stories.length > 0 && (
            <StoryViewer 
                stories={stories} 
                initialStoryIndex={viewingStoryIndex} 
                onClose={() => setViewingStoryIndex(null)} 
            />
        )}

        {/* HEADER / NAVBAR */}
        <div className="fixed top-0 inset-x-0 z-40 bg-white shadow-sm h-14 flex items-center justify-between px-4">
             <div className="flex items-center gap-2">
                 <div className="w-10 h-10 bg-fb-blue rounded-full flex items-center justify-center text-white font-bold text-2xl cursor-pointer">f</div>
                 <div className="relative hidden md:block">
                    <div className="bg-[#F0F2F5] rounded-full p-2.5 px-3 flex items-center gap-2 w-64">
                        <Search size={18} className="text-[#65676B]" />
                        <input 
                            type="text" 
                            placeholder="Buscar en Facebook" 
                            className="bg-transparent outline-none text-[15px] w-full"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            onFocus={() => setShowSearchResults(true)}
                            onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
                        />
                    </div>
                    {showSearchResults && searchResults.length > 0 && (
                        <div className="absolute top-12 w-full bg-white shadow-lg rounded-lg p-2">
                            {searchResults.map(res => (
                                <a key={res.id} href={`?id=${res.id}&view=guest`} className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded">
                                    <img src={res.avatar} className="w-8 h-8 rounded-full" />
                                    <span className="text-sm font-bold">{res.name}</span>
                                </a>
                            ))}
                        </div>
                    )}
                 </div>
             </div>
             
             {/* Navegación Central (Desktop) */}
             <div className="hidden md:flex items-center gap-1 h-full">
                 <div className="h-full px-10 flex items-center border-b-4 border-fb-blue text-fb-blue cursor-pointer"><Home size={28} /></div>
                 <div className="h-full px-10 flex items-center border-b-4 border-transparent hover:bg-gray-100 rounded-lg cursor-pointer text-[#65676B]"><Briefcase size={28} /></div>
                 <div className="h-full px-10 flex items-center border-b-4 border-transparent hover:bg-gray-100 rounded-lg cursor-pointer text-[#65676B]"><GraduationCap size={28} /></div>
             </div>

             <div className="flex items-center gap-2">
                 {/* Botón compartir perfil */}
                 {isOwner && (
                     <button onClick={handleShareProfile} className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full font-bold text-sm flex items-center gap-1 hover:bg-green-200 transition-colors">
                         <Share2 size={16} /> Compartir
                     </button>
                 )}
                 <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 cursor-pointer"><MoreHorizontal size={20} /></div>
                 <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 cursor-pointer relative">
                    <Bell size={20} />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">3</span>
                 </div>
                 <img src={isOwner ? profile.avatar : "https://api.dicebear.com/7.x/avataaars/svg?seed=visitor"} className="w-10 h-10 rounded-full border border-gray-200" />
             </div>
        </div>

        {/* MODAL COMPARTIR */}
        {showShareModal && (
            <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-2xl">
                    <h3 className="text-xl font-bold mb-4">🔗 Enlace para tus amigos</h3>
                    <p className="text-gray-600 mb-4 text-sm">Copia este enlace. Tus amigos verán tu perfil pero no podrán editarlo.</p>
                    <div className="bg-gray-100 p-3 rounded border border-gray-300 break-all text-sm font-mono text-gray-800 mb-4">
                        {generatedLink}
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setShowShareModal(false)} className="flex-1 bg-gray-200 text-gray-800 font-bold py-2 rounded-lg">Cerrar</button>
                        <button onClick={() => { navigator.clipboard.writeText(generatedLink); setShowShareModal(false); alert("¡Copiado!"); }} className="flex-1 bg-fb-blue text-white font-bold py-2 rounded-lg">Copiar</button>
                    </div>
                </div>
            </div>
        )}

        {/* CONTENEDOR PRINCIPAL */}
        <div className="w-full md:w-[940px] md:mx-auto mt-14 pb-10">
            
            {/* PORTADA Y FOTO PERFIL */}
            <div className="bg-white shadow-sm md:rounded-b-lg relative">
                <div className="h-[200px] md:h-[350px] relative group overflow-hidden md:rounded-b-lg bg-gray-300">
                    <img src={profile.cover} className="w-full h-full object-cover" />
                    {isOwner && (
                        <button onClick={() => coverInputRef.current?.click()} className="absolute bottom-4 right-4 bg-white px-3 py-1.5 rounded-md text-sm font-bold shadow flex items-center gap-2 cursor-pointer hover:bg-gray-50">
                            <Camera size={16} /> Editar portada
                        </button>
                    )}
                    <input type="file" ref={coverInputRef} className="hidden" onChange={(e) => handleProfileImageUpload(e, 'cover')} accept="image/*" />
                </div>

                <div className="px-4 pb-4 md:px-8">
                    <div className="flex flex-col md:flex-row items-center md:items-end -mt-12 md:-mt-8 relative">
                        {/* Avatar */}
                        <div className="relative">
                            <div className="p-1 bg-white rounded-full">
                                <img 
                                    src={profile.avatar} 
                                    className="w-[168px] h-[168px] rounded-full object-cover border-4 border-white bg-gray-200 cursor-pointer"
                                    onClick={() => stories.length > 0 && setViewingStoryIndex(0)}
                                />
                            </div>
                            {isOwner && (
                                <button onClick={() => avatarInputRef.current?.click()} className="absolute bottom-2 right-2 bg-gray-200 p-2 rounded-full hover:bg-gray-300 border border-white">
                                    <Camera size={20} />
                                </button>
                            )}
                            <input type="file" ref={avatarInputRef} className="hidden" onChange={(e) => handleProfileImageUpload(e, 'avatar')} accept="image/*" />
                        </div>

                        {/* Info Usuario */}
                        <div className="flex-1 text-center md:text-left md:ml-4 md:mb-4 mt-4 md:mt-0">
                            <h1 className="text-3xl font-bold flex items-center justify-center md:justify-start gap-2">
                                {profile.name} {profile.verified && <CheckCircle size={20} className="text-fb-blue fill-fb-blue text-white" />}
                            </h1>
                            <p className="text-gray-500 font-semibold text-[15px]">{profile.followers} seguidores • {profile.following} seguidos</p>
                        </div>

                        {/* Botones Acción */}
                        <div className="flex gap-2 mb-4 md:mb-8 mt-4 md:mt-0">
                            {isOwner ? (
                                <>
                                    <button onClick={() => { setTempProfile(profile); setShowEditModal(true); }} className="bg-fb-blue text-white px-4 py-2 rounded-md font-bold text-[15px] flex items-center gap-2 hover:bg-blue-600 transition-colors">
                                        <Plus size={16} /> Agregar a historia
                                    </button>
                                    <button className="bg-[#E4E6EB] text-black px-4 py-2 rounded-md font-bold text-[15px] flex items-center gap-2 hover:bg-gray-300 transition-colors">
                                        <Briefcase size={16} /> Editar perfil
                                    </button>
                                </>
                            ) : (
                                <button className="bg-fb-blue text-white px-4 py-2 rounded-md font-bold text-[15px] flex items-center gap-2">
                                    <MessageSquare size={16} /> Enviar mensaje
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-gray-300 mt-4 md:mt-6 pt-1 flex gap-1 overflow-x-auto no-scrollbar">
                        {['Publicaciones', 'Información', 'Amigos', 'Fotos', 'Videos', 'Reels'].map(tab => (
                            <button 
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-3 font-semibold text-[15px] whitespace-nowrap ${activeTab === tab ? 'text-fb-blue border-b-[3px] border-fb-blue' : 'text-[#65676B] hover:bg-gray-100 rounded-md'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* CUERPO PRINCIPAL */}
            <div className="flex flex-col md:flex-row gap-4 mt-4 px-4 md:px-0">
                
                {/* COLUMNA IZQUIERDA (INTRO) */}
                <div className="w-full md:w-[360px] space-y-4">
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Detalles</h2>
                        <div className="space-y-3 text-[15px]">
                            <div className="text-center">{profile.bio}</div>
                            <div className="flex items-center gap-2 text-[#65676B]">
                                <MapPin size={20} /> Vive en <span className="text-black font-semibold hover:underline cursor-pointer">Ciudad de México</span>
                            </div>
                            <div className="flex items-center gap-2 text-[#65676B]">
                                <Eye size={20} /> <span className="text-black font-semibold">{profile.followers}</span> personas siguen esto
                            </div>
                        </div>
                    </div>
                    
                    {/* FOTOS GRID PREVIEW */}
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                         <div className="flex justify-between items-center mb-2">
                            <h2 className="text-xl font-bold">Fotos</h2>
                            <span className="text-fb-blue text-[15px] cursor-pointer hover:underline">Ver todas</span>
                         </div>
                         <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden">
                            {posts.filter(p => p.imageUrl).slice(0, 9).map(post => (
                                <img key={post.id} src={post.imageUrl} className="w-full h-[100px] object-cover" />
                            ))}
                         </div>
                    </div>
                </div>

                {/* COLUMNA DERECHA (FEED & HISTORIAS) */}
                <div className="flex-1 min-w-0">
                    
                    {/* SECCIÓN DE HISTORIAS */}
                    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
                         <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                             {/* Crear Historia (Solo Dueño) */}
                             {isOwner && (
                                <div className="relative flex-shrink-0 w-[110px] h-[190px] rounded-xl overflow-hidden cursor-pointer group shadow border border-gray-200" onClick={() => storyInputRef.current?.click()}>
                                    <img src={profile.avatar} className="w-full h-[70%] object-cover group-hover:scale-105 transition-transform duration-300" />
                                    <div className="h-[30%] bg-white relative flex flex-col items-center justify-end pb-2">
                                        <div className="absolute -top-4 w-8 h-8 bg-fb-blue rounded-full border-4 border-white flex items-center justify-center text-white">
                                            <Plus size={20} strokeWidth={4} />
                                        </div>
                                        <span className="text-xs font-semibold">Crear historia</span>
                                    </div>
                                    <input type="file" ref={storyInputRef} className="hidden" onChange={handleStoryUpload} accept="image/*" />
                                </div>
                             )}

                             {/* Lista de Historias */}
                             {stories.map((story, index) => (
                                 <div key={story.id} onClick={() => setViewingStoryIndex(index)} className="relative flex-shrink-0 w-[110px] h-[190px] rounded-xl overflow-hidden cursor-pointer group">
                                     <img src={story.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 brightness-75 group-hover:brightness-100" />
                                     <div className="absolute top-2 left-2 w-8 h-8 rounded-full border-2 border-fb-blue p-[1px] bg-transparent z-10">
                                         <img src={story.userAvatar} className="w-full h-full rounded-full object-cover" />
                                     </div>
                                     <div className="absolute bottom-2 left-2 text-white font-semibold text-xs drop-shadow-md">
                                         {story.user}
                                     </div>
                                 </div>
                             ))}
                             
                             {stories.length === 0 && !isOwner && (
                                 <div className="w-full py-8 text-center text-gray-500 italic">No hay historias recientes.</div>
                             )}
                         </div>
                    </div>

                    {/* CREAR PUBLICACIÓN */}
                    {isOwner && (
                        <CreatePost 
                            onPostCreate={handleCreatePost} 
                            avatar={profile.avatar} 
                            isUploading={isUploading} 
                        />
                    )}

                    {/* FEED DE PUBLICACIONES */}
                    <div className="space-y-4">
                        {posts.length === 0 ? (
                            <div className="bg-white p-8 rounded-lg shadow-sm text-center">
                                <p className="text-gray-500 text-lg font-semibold">No hay publicaciones aún.</p>
                                {isOwner && <p className="text-sm text-gray-400">¡Sé el primero en publicar algo!</p>}
                            </div>
                        ) : (
                            posts.map(post => (
                                <PostCard 
                                    key={post.id} 
                                    post={post} 
                                    currentUserId={isOwner ? profileId : 'visitor'}
                                    currentUserAvatar={isOwner ? profile.avatar : 'https://api.dicebear.com/7.x/avataaars/svg?seed=visitor'}
                                    currentUserName={isOwner ? profile.name : 'Visitante'}
                                />
                            ))
                        )}
                    </div>

                </div>
            </div>
        </div>

        {/* MODAL EDITAR PERFIL */}
        {showEditModal && (
            <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                    <div className="flex items-center justify-between p-4 border-b">
                        <h2 className="text-xl font-bold">Editar información</h2>
                        <button onClick={() => setShowEditModal(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X size={20}/></button>
                    </div>
                    <div className="p-4 space-y-4 overflow-y-auto">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Nombre</label>
                            <input type="text" value={tempProfile.name} onChange={e => setTempProfile({...tempProfile, name: e.target.value})} className="w-full border p-3 rounded-lg mt-1 outline-fb-blue" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Biografía</label>
                            <textarea value={tempProfile.bio} onChange={e => setTempProfile({...tempProfile, bio: e.target.value})} className="w-full border p-3 rounded-lg h-24 mt-1 outline-fb-blue" />
                        </div>
                    </div>
                    <div className="p-4 border-t">
                        <button onClick={saveProfileChanges} className="w-full bg-fb-blue text-white py-3 rounded-lg font-bold hover:bg-blue-600">Guardar Cambios</button>
                    </div>
                </div>
            </div>
        )}

    </div>
  );
};