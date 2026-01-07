import React, { useState, useRef } from 'react';
import { Image, Wand2, Loader2, Send } from 'lucide-react';
import { generateHorrorCaption } from '../services/geminiService';

interface CreatePostProps {
  onPostCreate: (content: string, imageFile: File | null) => Promise<void>;
  avatar: string;
  isUploading: boolean;
}

const CreatePost: React.FC<CreatePostProps> = ({ onPostCreate, avatar, isUploading }) => {
  const [content, setContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAIHelp = async () => {
    if (!content.trim()) return;
    setIsGenerating(true);
    const newCaption = await generateHorrorCaption(content);
    setContent(newCaption);
    setIsGenerating(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !selectedImage) return;
    await onPostCreate(content, selectedImage);
    setContent('');
    setSelectedImage(null);
  };

  return (
    <div className="bg-white p-4 shadow-sm mb-2 rounded-lg relative">
      {isUploading && (
        <div className="absolute inset-0 bg-white/80 z-20 flex items-center justify-center rounded-lg">
            <div className="flex flex-col items-center">
                <Loader2 size={30} className="text-fb-blue animate-spin mb-2" />
                <span className="text-sm font-semibold text-gray-600">Publicando...</span>
            </div>
        </div>
      )}
      <div className="flex gap-3 mb-4">
        <img src={avatar} alt="Me" className="w-10 h-10 rounded-full object-cover border border-gray-200" />
        <div className="flex-1 bg-gray-100 rounded-2xl px-4 py-2 flex items-center">
            <input 
                type="text"
                placeholder="¿Qué estás pensando, Doris?"
                className="bg-transparent w-full outline-none text-gray-700 placeholder-gray-500"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isUploading}
            />
        </div>
      </div>

      {selectedImage && (
        <div className="mb-4 relative">
            <img 
                src={URL.createObjectURL(selectedImage)} 
                alt="Selected" 
                className="w-full h-64 object-cover rounded-lg"
            />
            <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs"
                disabled={isUploading}
            >
                X
            </button>
        </div>
      )}

      <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
        <div className="flex gap-2 overflow-x-auto">
            <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-gray-100 text-gray-600 text-sm font-medium transition-colors"
            >
                <Image size={18} className="text-green-500" />
                <span className="whitespace-nowrap">Foto/video</span>
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageSelect}
            />

            <button 
                onClick={handleAIHelp}
                disabled={isGenerating || content.length === 0 || isUploading}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-purple-50 text-purple-600 text-sm font-medium transition-colors ${content.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Wand2 size={18} />}
                <span className="whitespace-nowrap">Mejorar con IA</span>
            </button>
        </div>

        <button 
            onClick={handleSubmit}
            disabled={(!content && !selectedImage) || isUploading}
            className={`p-2 rounded-full ${(!content && !selectedImage) || isUploading ? 'bg-gray-200 text-gray-400' : 'bg-fb-blue text-white'}`}
        >
            <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default CreatePost;