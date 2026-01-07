import React, { useEffect, useState } from 'react';
import { X, Heart, Send, MoreHorizontal } from 'lucide-react';
import { Story } from '../types';

interface StoryViewerProps {
  stories: Story[];
  initialStoryIndex: number;
  onClose: () => void;
}

const StoryViewer: React.FC<StoryViewerProps> = ({ stories, initialStoryIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialStoryIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setProgress(0);
  }, [currentIndex]);

  useEffect(() => {
    if (isPaused) return;

    const duration = 5000; // 5 seconds per story
    const interval = 50; // Update every 50ms
    const step = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentIndex < stories.length - 1) {
            setCurrentIndex(currentIndex + 1);
            return 0;
          } else {
            clearInterval(timer);
            onClose();
            return 100;
          }
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [currentIndex, stories.length, onClose, isPaused]);

  const currentStory = stories[currentIndex];

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setProgress(0);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-in fade-in duration-200">
      
      {/* Blurred Background for Ambiance */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-30">
        <img 
            src={currentStory.imageUrl} 
            className="w-full h-full object-cover blur-3xl scale-110" 
            alt="blur-bg"
        />
      </div>

      {/* Main Container */}
      <div className="relative w-full h-full md:max-w-[400px] md:h-[90vh] md:rounded-lg overflow-hidden bg-black shadow-2xl z-10">
        
        {/* Story Image */}
        <img 
          src={currentStory.imageUrl} 
          alt="story" 
          className="w-full h-full object-cover"
        />

        {/* Gradient Overlays */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/60 to-transparent pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>

        {/* Progress Bars */}
        <div className="absolute top-4 left-0 right-0 z-20 flex gap-1.5 px-3">
            {stories.map((story, idx) => (
            <div key={story.id} className="h-[2px] bg-white/30 flex-1 rounded-full overflow-hidden">
                <div 
                className={`h-full bg-white transition-all ease-linear ${idx === currentIndex && !isPaused ? 'duration-75' : 'duration-0'}`}
                style={{ 
                    width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%' 
                }}
                />
            </div>
            ))}
        </div>

        {/* Header User Info */}
        <div className="absolute top-8 left-0 right-0 z-20 flex items-center justify-between px-4 text-white">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-fb-blue overflow-hidden p-[2px]">
                    <img src={currentStory.userAvatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                </div>
                <div className="flex flex-col">
                     <span className="font-semibold text-[15px] leading-tight flex items-center gap-1">
                        {currentStory.user}
                     </span>
                     <span className="text-white/80 text-[13px] leading-tight">12 h</span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <button className="p-1 hover:bg-white/10 rounded-full transition-colors">
                    <MoreHorizontal size={24} />
                </button>
                <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                    <X size={28} />
                </button>
            </div>
        </div>

        {/* Tap Interaction Layers */}
        <div className="absolute inset-0 z-10 flex mt-20 mb-20">
            <div 
                className="w-1/3 h-full cursor-pointer" 
                onClick={handlePrev}
                onMouseDown={() => setIsPaused(true)}
                onMouseUp={() => setIsPaused(false)}
                onTouchStart={() => setIsPaused(true)}
                onTouchEnd={() => setIsPaused(false)}
            ></div>
            <div 
                className="w-2/3 h-full cursor-pointer" 
                onClick={handleNext}
                onMouseDown={() => setIsPaused(true)}
                onMouseUp={() => setIsPaused(false)}
                onTouchStart={() => setIsPaused(true)}
                onTouchEnd={() => setIsPaused(false)}
            ></div>
        </div>

        {/* Footer Input */}
        <div className="absolute bottom-0 left-0 right-0 z-30 p-4 pb-6 md:pb-4 flex items-center gap-3 w-full">
            <input 
            type="text" 
            placeholder="Enviar mensaje..." 
            className="flex-1 bg-transparent border border-white/60 rounded-full py-2.5 px-5 text-white placeholder-white/80 text-[15px] focus:outline-none focus:border-white focus:bg-white/10 transition-all backdrop-blur-sm"
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            />
            <button className="text-white p-2 hover:scale-110 transition-transform active:scale-95">
                <Heart size={30} fill="none" strokeWidth={1.5} />
            </button>
            <button className="text-white p-2 hover:scale-110 transition-transform active:scale-95">
                <Send size={26} className="rotate-45 -mt-1 ml-1" fill="white" />
            </button>
        </div>

      </div>
    </div>
  );
};

export default StoryViewer;