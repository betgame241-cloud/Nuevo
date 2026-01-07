import React, { useState, useEffect } from 'react';
import { MoreHorizontal, Globe, MessageCircle, Share2, Send, ThumbsUp } from 'lucide-react';
import { Post, ReactionType, Comment } from '../types';
import { doc, updateDoc, arrayUnion, increment } from 'firebase/firestore';
import { db } from '../firebaseConfig';

interface PostCardProps {
  post: Post;
  currentUserId: string; // To know who is reacting/commenting
  currentUserAvatar: string;
  currentUserName: string;
}

const REACTION_ICONS: Record<string, { icon: string; label: string; color: string }> = {
  like: { icon: '👍', label: 'Me gusta', color: '#0866FF' },
  love: { icon: '❤️', label: 'Me encanta', color: '#F33E58' },
  care: { icon: '🥰', label: 'Me importa', color: '#F7B125' },
  haha: { icon: '😆', label: 'Me divierte', color: '#F7B125' },
  wow: { icon: '😮', label: 'Me asombra', color: '#F7B125' },
  sad: { icon: '😢', label: 'Me entristece', color: '#F7B125' },
  angry: { icon: '😡', label: 'Me enoja', color: '#E9710F' },
};

const PostCard: React.FC<PostCardProps> = ({ post, currentUserId, currentUserAvatar, currentUserName }) => {
  const [showReactions, setShowReactions] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>(post.comments || []);
  
  // Calculate current reaction state
  const myReaction: ReactionType = post.reactions?.[currentUserId] || null;
  
  // Calculate top reactions for display
  const reactionCounts = Object.values(post.reactions || {}).reduce((acc: Record<string, number>, curr) => {
    if (curr) {
      const type = curr as string;
      acc[type] = (acc[type] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);
  
  const totalReactions = Object.values(reactionCounts).reduce((a, b) => a + b, 0);

  const handleReaction = async (type: ReactionType) => {
    setShowReactions(false);
    
    // Optimistic update (UI first)
    const postRef = doc(db, 'posts', post.id);
    const updateKey = `reactions.${currentUserId}`;
    
    if (myReaction === type) {
        // Toggle off if clicking same reaction
        await updateDoc(postRef, {
            [updateKey]: null
        });
    } else {
        await updateDoc(postRef, {
            [updateKey]: type
        });
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    const commentData: Comment = {
        id: Date.now().toString(),
        userId: currentUserId,
        userName: currentUserName,
        userAvatar: currentUserAvatar,
        content: newComment,
        timestamp: Date.now()
    };

    // Optimistic UI update
    setComments([...comments, commentData]);
    setNewComment('');

    try {
        const postRef = doc(db, 'posts', post.id);
        await updateDoc(postRef, {
            comments: arrayUnion(commentData),
            commentsCount: increment(1)
        });
    } catch (error) {
        console.error("Error posting comment", error);
    }
  };

  // Always navigate as GUEST when clicking links from a post
  const navigateToProfile = (id?: string) => {
      const targetId = id || post.userId;
      if (targetId) {
          window.location.href = `?id=${targetId}&view=guest`;
      }
  };

  const formatTime = (timestamp: any) => {
      if (!timestamp) return 'Justo ahora';
      const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
      const diff = (Date.now() - date.getTime()) / 1000;
      
      if (diff < 60) return 'Justo ahora';
      if (diff < 3600) return `${Math.floor(diff / 60)} min`;
      if (diff < 86400) return `${Math.floor(diff / 3600)} h`;
      return `${Math.floor(diff / 86400)} d`;
  };

  return (
    <div className="bg-white mb-2 shadow-sm md:rounded-lg">
      {/* Header */}
      <div className="p-3 pl-4 flex items-start justify-between">
        <div className="flex gap-2.5">
          <div className="relative cursor-pointer" onClick={() => navigateToProfile()}>
            <img src={post.user.avatar} alt={post.user.name} className="w-10 h-10 rounded-full object-cover border border-gray-100" />
            {post.user.verified && (
                 <div className="hidden"></div>
            )}
          </div>
          <div className="flex flex-col justify-center">
            <div className="font-bold text-[#050505] text-[15px] leading-tight flex items-center gap-1 cursor-pointer hover:underline" onClick={() => navigateToProfile()}>
                {post.user.name} 
                {post.user.verified && <svg className="w-3.5 h-3.5 text-fb-blue fill-current" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>}
            </div>
            <div className="text-[13px] text-[#65676B] flex items-center gap-1 font-normal hover:underline cursor-pointer">
              {typeof post.timestamp === 'string' ? post.timestamp : formatTime(post.timestamp)} · <Globe size={11} className="text-[#65676B]" />
            </div>
          </div>
        </div>
        <button className="text-[#65676B] p-2 -mr-2 hover:bg-gray-100 rounded-full">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="px-4 pb-2 text-[15px] text-[#050505] whitespace-pre-line leading-snug">
        {post.content}
      </div>

      {/* Media */}
      {post.imageUrl && (
        <div className="w-full mt-1 cursor-pointer">
          <img src={post.imageUrl} alt="Post content" className="w-full h-auto object-cover max-h-[600px]" />
        </div>
      )}

      {/* Stats */}
      <div className="px-4 py-2.5 flex items-center justify-between text-[#65676B] text-[13px] border-b border-gray-100">
        <div className="flex items-center gap-1.5 cursor-pointer hover:underline">
          {totalReactions > 0 && (
              <div className="flex -space-x-1">
                  {Object.keys(reactionCounts).slice(0, 3).map((r) => (
                      <div key={r} className="rounded-full w-[18px] h-[18px] flex items-center justify-center z-10 border border-white bg-white text-[16px] leading-none">
                          {REACTION_ICONS[r]?.icon || '👍'}
                      </div>
                  ))}
              </div>
          )}
          <span>{totalReactions > 0 ? totalReactions : ''}</span>
        </div>
        <div className="flex gap-3">
          <span className="hover:underline cursor-pointer" onClick={() => setShowComments(!showComments)}>{post.commentsCount || comments.length} comentarios</span>
          <span className="hover:underline cursor-pointer">{post.shares} veces compartido</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between px-2 py-1 h-11 items-center relative z-10">
        
        {/* Like / Reaction Button */}
        <div 
            className="flex-1 h-full relative group"
            onMouseEnter={() => setShowReactions(true)}
            onMouseLeave={() => setTimeout(() => setShowReactions(false), 500)} // Small delay
        >
            {/* Reactions Popup */}
            {showReactions && (
                <div className="absolute bottom-full left-0 mb-2 bg-white rounded-full shadow-xl border border-gray-200 p-1 flex gap-2 animate-in slide-in-from-bottom-2 fade-in duration-200 z-50">
                    {Object.entries(REACTION_ICONS).map(([key, data]) => (
                        <button 
                            key={key}
                            onClick={() => handleReaction(key as ReactionType)}
                            className="text-2xl hover:scale-125 transition-transform duration-200 p-1"
                            title={data.label}
                        >
                            {data.icon}
                        </button>
                    ))}
                </div>
            )}
            
            <button 
                onClick={() => handleReaction(myReaction ? null : 'like')}
                className="w-full h-full flex items-center justify-center gap-2 rounded-md hover:bg-gray-100 transition-colors"
            >
                {myReaction ? (
                    <span className="text-[18px] flex items-center gap-2 font-semibold" style={{ color: REACTION_ICONS[myReaction].color }}>
                        {REACTION_ICONS[myReaction].icon} {REACTION_ICONS[myReaction].label}
                    </span>
                ) : (
                    <div className="flex items-center gap-2 text-[#65676B] font-medium text-[14px]">
                        <ThumbsUp size={20} /> Me gusta
                    </div>
                )}
            </button>
        </div>

        <button 
            onClick={() => setShowComments(!showComments)}
            className="flex-1 flex items-center justify-center gap-2 h-full text-[#65676B] font-medium hover:bg-gray-100 rounded-md transition-colors text-[14px]"
        >
          <MessageCircle size={20} />
          Comentar
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 h-full text-[#65676B] font-medium hover:bg-gray-100 rounded-md transition-colors text-[14px]">
          <Share2 size={20} />
          Compartir
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
          <div className="px-4 py-2 border-t border-gray-100 bg-gray-50/50">
              <div className="mb-4 space-y-3">
                  {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-2 items-start">
                          <img 
                            src={comment.userAvatar} 
                            alt={comment.userName} 
                            className="w-8 h-8 rounded-full object-cover cursor-pointer"
                            onClick={() => navigateToProfile(comment.userId)}
                          />
                          <div className="flex flex-col">
                              <div className="bg-[#F0F2F5] px-3 py-2 rounded-2xl rounded-tl-md">
                                  <span 
                                    className="font-semibold text-[13px] block text-[#050505] hover:underline cursor-pointer"
                                    onClick={() => navigateToProfile(comment.userId)}
                                  >
                                    {comment.userName}
                                  </span>
                                  <span className="text-[15px] text-[#050505]">{comment.content}</span>
                              </div>
                              <div className="flex gap-4 ml-3 mt-1 text-[12px] text-[#65676B] font-semibold">
                                  <span className="cursor-pointer hover:underline">Me gusta</span>
                                  <span className="cursor-pointer hover:underline">Responder</span>
                                  <span className="font-normal">{formatTime(comment.timestamp)}</span>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
              
              <div className="flex gap-2 items-center mb-2">
                  <img src={currentUserAvatar} alt="Me" className="w-8 h-8 rounded-full object-cover" />
                  <div className="flex-1 bg-[#F0F2F5] rounded-full flex items-center px-4 py-2">
                      <input 
                        type="text" 
                        placeholder={`Comentar como ${currentUserName}...`}
                        className="bg-transparent flex-1 outline-none text-[15px]"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                      />
                      <button 
                        onClick={handleAddComment}
                        disabled={!newComment.trim()} 
                        className={`ml-2 p-1 rounded-full hover:bg-gray-200 transition-colors ${!newComment.trim() ? 'text-gray-400' : 'text-fb-blue'}`}
                      >
                          <Send size={16} />
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default PostCard;