
export type TabType = 'posts' | 'about' | 'friends' | 'photos' | 'videos' | 'reels';
export type PrivacyLevel = 'public' | 'friends' | 'private';
export type ReactionType = 'like' | 'love' | 'care' | 'haha' | 'wow' | 'sad' | 'angry' | null;
export type GlobalView = 'home' | 'profile' | 'watch' | 'marketplace' | 'groups' | 'gaming';

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
}

export interface Post {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number; // Contador total
  comments: number;
  image?: string;
  video?: string;
  userReaction: ReactionType; // Reacción específica del usuario actual
  actionLink?: string; 
  sharedPost?: Post; 
  commentsList?: Comment[]; 
  isStoryUpdate?: boolean; // Nuevo campo para identificar posts de "agregó historia"
}

export interface Story {
  id: string;
  userAvatar: string;
  userName: string;
  imageUrl: string; 
  mediaType: 'image' | 'video'; 
  link?: string; 
  timestamp: number;
  privacy: PrivacyLevel;
}

export interface ProfileData {
  name: string;
  username: string;
  bio: string;
  profilePic: string;
  coverPhoto: string;
  followers: string;
  following: string;
  messengerLink?: string; 
  intro: {
    category?: string; // Para "Página · Blog Personal"
    rating?: string;   // Para "Recomendado por..."
    work: string;
    education: string;
    location: string;
    status: string;
    joinedDate: string;
    website?: string; // Nuevo campo para linktree
  };
  friends: { id: string; name: string; avatar: string; active?: boolean }[];
  photos: string[];
}

// Nueva interfaz para los items de contenido en estadísticas
export interface ContentItem {
  id: string;
  image?: string;
  title: string;
  subtitle: string;
  date: string;
  privacy: 'public' | 'private';
  type?: 'image' | 'video';
}

// Interfaces para las barras de estadísticas
export interface BarStat {
  label: string;
  percentage: string; // Ej: "41.5%"
}

export interface StatsData {
  reach: { value: string; percentage: string; trend: 'up' | 'down' };
  engagement: { value: string; percentage: string; trend: 'up' | 'down' };
  followers: { value: string; percentage: string; trend: 'up' | 'down' };
  videoViews: { value: string; percentage: string; trend: 'up' | 'down' };
  content: ContentItem[]; 
  audience: BarStat[]; // Datos para "Who views your content"
  traffic: BarStat[];  // Datos para "How people find your content"
}
