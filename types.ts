export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: number;
}

export interface Story {
  id: string;
  imageUrl: string;
  user: string;
  userAvatar: string;
  timestamp: number;
  viewed: boolean;
  userId?: string;
}

export type ReactionType = 'like' | 'love' | 'care' | 'haha' | 'wow' | 'sad' | 'angry' | null;

export interface Post {
  id: string;
  content: string;
  imageUrl?: string;
  likes: number; // For backward compatibility or total count
  reactions: Record<string, ReactionType>; // userId -> reaction
  commentsCount: number;
  shares: number;
  timestamp: any; // Firestore timestamp or string
  user: {
    name: string;
    avatar: string;
    verified: boolean;
  };
  userId?: string;
  comments?: Comment[]; // Optional array of comments
}

export interface ProfileData {
  id?: string; // Document ID
  name: string;
  verified: boolean;
  followers: string;
  following: number;
  bio: string;
  avatar: string;
  cover: string;
  tags: string[];
  reviews: {
    percentage: number;
    count: number;
  };
  friendStatus?: 'none' | 'request_sent' | 'friends';
}