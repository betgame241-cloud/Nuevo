
import React, { useState } from 'react';
import { ProfileData, TabType } from '../types';

interface Props {
  profile: ProfileData;
  onUpdate: (data: Partial<ProfileData>) => void;
  setActiveTab: (tab: TabType) => void;
  isOwner: boolean;
  onPhotoClick?: (url: string) => void;
  onToggleOwnerMode?: () => void; // Prop para cambiar modo
}

export default function Sidebar({ profile, onUpdate, setActiveTab, isOwner, onPhotoClick, onToggleOwnerMode }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(profile.intro);

  const handleSave = () => {
    onUpdate({ intro: editData });
    setIsEditing(false);
  };

  return (
    <div className="space-y-4 sticky top-20">
      {/* DETALLES */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold mb-4 text-[#050505]">Detalles</h2>
        
        <div className="space-y-4 text-[#050505] text-[15px]">
            {/* Categoría (Carpeta) */}
            {profile.intro.category && (
                <div className="flex items-center space-x-3">
                   <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>
                   <span>{profile.intro.category}</span>
                </div>
            )}

            {/* Linktree (Enlace) */}
            {profile.intro.website && (
                <div className="flex items-center space-x-3">
                   <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                   <a href={`https://${profile.intro.website}`} target="_blank" rel="noreferrer" className="text-[#050505] font-semibold hover:underline cursor-pointer">{profile.intro.website}</a>
                </div>
            )}

            {/* Rating (Estrella) */}
            {profile.intro.rating && (
                <div className="flex items-center space-x-3">
                   <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
                   <span className="text-[#0866ff] font-semibold hover:underline cursor-pointer">{profile.intro.rating}</span>
                </div>
            )}

            {/* Categoría / Trabajo */}
            {profile.intro.work && (
                <div className="flex items-center space-x-3">
                    <span className="text-gray-500 text-xl">💼</span>
                    <span>{profile.intro.work}</span>
                </div>
            )}

            {/* Educación */}
            {profile.intro.education && (
              <div className="flex items-center space-x-3">
                <span className="text-gray-500 text-xl">🎓</span>
                <span>Estudió en <strong>{profile.intro.education}</strong></span>
              </div>
            )}

            {/* Ubicación */}
            {profile.intro.location && (
              <div className="flex items-center space-x-3">
                <span className="text-gray-500 text-xl">📍</span>
                <span>Vive en <strong>{profile.intro.location}</strong></span>
              </div>
            )}
            
            {/* Estado (Donde está el fantasma) */}
            {profile.intro.status && (
              <div className="flex items-center space-x-3">
                <span className="text-gray-500 text-xl">❤️</span>
                <span>{profile.intro.status}</span>
              </div>
            )}
        </div>
        
        {/* Botón 'Editar detalles' SOLO VISIBLE PARA EL DUEÑO */}
        {isOwner && (
          <button 
            onClick={() => setIsEditing(true)} 
            className="w-full mt-4 bg-[#e4e6eb] hover:bg-gray-300 text-[#050505] font-semibold py-1.5 rounded-md transition text-sm"
          >
            Editar detalles
          </button>
        )}

        {/* BOTÓN SECRETO PARA CAMBIAR MODO */}
        {onToggleOwnerMode && (
          <button 
             onClick={onToggleOwnerMode}
             className="w-full mt-2 text-xs text-gray-300 hover:text-gray-500 hover:bg-gray-50 py-1 rounded transition flex items-center justify-center gap-1"
             title="Solo tú puedes ver esto"
          >
             {isOwner ? '👁️ Ver como Público' : '✏️ Volver a Edición'}
          </button>
        )}
      </div>

      {/* FOTOS (Muestra las primeras 9 fotos reales) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-[#050505]">Fotos</h2>
          <button 
            onClick={() => setActiveTab('photos')} 
            className="text-[#0866ff] text-[15px] hover:bg-blue-50 px-2 py-1 rounded transition"
          >
            Ver todas
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden">
          {profile.photos.slice(0, 9).map((photo, i) => (
            <div key={i} className="aspect-square relative group cursor-pointer" onClick={() => onPhotoClick && onPhotoClick(photo)}>
               <img src={photo} className="w-full h-full object-cover hover:opacity-90 transition" alt="album" />
            </div>
          ))}
        </div>
      </div>

      {/* MODAL DE EDICIÓN */}
      {isEditing && (
        <div className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center px-4 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in">
             <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-xl font-bold text-center flex-1 text-[#050505]">Editar detalles</h3>
                <button onClick={() => setIsEditing(false)} className="bg-gray-100 p-1.5 rounded-full hover:bg-gray-200">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
             </div>
             
             <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">Categoría (Carpeta 📂)</label>
                   <input type="text" value={editData.category || ""} onChange={(e) => setEditData({...editData, category: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none" placeholder="Ej. Página · Blog Personal" />
                </div>
                 <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">Sitio Web (Enlace 🔗)</label>
                   <input type="text" value={editData.website || ""} onChange={(e) => setEditData({...editData, website: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none" placeholder="Ej. linktr.ee/tuenlace" />
                </div>
                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">Rating / Recomendación (Estrella ⭐)</label>
                   <input type="text" value={editData.rating || ""} onChange={(e) => setEditData({...editData, rating: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none" placeholder="Ej. Recomendado por el 86%" />
                </div>
                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">Empleo / Descripción</label>
                   <input type="text" value={editData.work} onChange={(e) => setEditData({...editData, work: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none" placeholder="Ej. Creador digital en Facebook" />
                </div>
                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">Educación</label>
                   <input type="text" value={editData.education} onChange={(e) => setEditData({...editData, education: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none" placeholder="Ej. Universidad de la Vida" />
                </div>
                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">Ciudad actual</label>
                   <input type="text" value={editData.location} onChange={(e) => setEditData({...editData, location: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none" placeholder="Ej. Ciudad de México" />
                </div>
             </div>

             <div className="p-4 border-t border-gray-200 flex justify-end">
                <button onClick={() => setIsEditing(false)} className="text-blue-600 font-semibold px-4 hover:bg-gray-50 rounded-lg mr-2">Cancelar</button>
                <button onClick={handleSave} className="bg-[#0866ff] text-white font-bold px-6 py-2 rounded-lg hover:bg-blue-600 transition">Guardar</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
