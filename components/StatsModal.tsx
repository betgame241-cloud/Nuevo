
import React, { useState } from 'react';
import { StatsData, ContentItem, BarStat } from '../types';

interface Props {
  stats: StatsData;
  onUpdateStats: (newStats: StatsData) => void;
  onClose: () => void;
}

type TabView = 'inicio' | 'estadisticas' | 'contenido' | 'interaccion';

export default function StatsModal({ stats, onUpdateStats, onClose }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempStats, setTempStats] = useState<StatsData>(stats);
  const [activeTab, setActiveTab] = useState<TabView>('inicio');
  
  const handleSave = () => {
    onUpdateStats(tempStats);
    setIsEditing(false);
  };

  const handleInputChange = (section: keyof StatsData, field: 'value' | 'percentage', value: string) => {
    if (section === 'content' || section === 'audience' || section === 'traffic') return;
    setTempStats(prev => ({
      ...prev,
      [section]: {
        ...(prev[section as keyof Omit<StatsData, 'content' | 'audience' | 'traffic'>]),
        [field]: value
      }
    }));
  };

  const toggleTrend = (section: keyof StatsData) => {
     if (section === 'content' || section === 'audience' || section === 'traffic') return;
     setTempStats(prev => {
        const currentData = prev[section as keyof Omit<StatsData, 'content' | 'audience' | 'traffic'>];
        return {
          ...prev,
          [section]: {
            ...currentData,
            trend: currentData.trend === 'up' ? 'down' : 'up'
          }
        };
    });
  };

  // Función para editar items de contenido en la vista
  const updateContentItem = (id: string, field: keyof ContentItem, value: string) => {
      setTempStats(prev => ({
          ...prev,
          content: prev.content.map(item => item.id === id ? { ...item, [field]: value } : item)
      }));
  };

  // Función para editar barras de estadísticas (Audiencia/Tráfico)
  const updateBarStat = (section: 'audience' | 'traffic', index: number, field: keyof BarStat, value: string) => {
      setTempStats(prev => ({
          ...prev,
          [section]: prev[section].map((item, i) => i === index ? { ...item, [field]: value } : item)
      }));
  };

  // --- SUB-COMPONENTES ---

  const Pill = ({ id, label }: { id: TabView, label: string }) => (
      <button 
        onClick={() => setActiveTab(id)}
        className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition ${
            activeTab === id 
            ? 'bg-[#ebf5ff] text-[#0064d1]' 
            : 'bg-[#e4e6eb] text-[#050505] hover:bg-gray-300'
        }`}
      >
          {label}
      </button>
  );

  const StatCard = ({ label, sectionKey }: { label: string, sectionKey: keyof Omit<StatsData, 'content' | 'audience' | 'traffic'> }) => {
     const data = isEditing ? tempStats[sectionKey] : stats[sectionKey];
     const isUp = data.trend === 'up';
     const colorClass = isUp ? 'text-green-600' : 'text-red-600';
     
     const GraphLine = () => (
         <svg viewBox="0 0 100 40" className={`w-20 h-10 ${isUp ? 'text-green-500' : 'text-red-500'} opacity-80`} fill="none" stroke="currentColor" strokeWidth="2">
             {isUp 
               ? <path d="M0 35 Q 25 35, 35 20 T 70 15 T 100 5" />
               : <path d="M0 5 Q 25 5, 35 20 T 70 25 T 100 35" />
             }
         </svg>
     );

     return (
         <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between h-[140px]">
             <div>
                 <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">{label}</p>
                 {isEditing ? (
                     <div className="space-y-1">
                         <input 
                            type="text" 
                            value={data.value} 
                            onChange={(e) => handleInputChange(sectionKey, 'value', e.target.value)}
                            className="w-full border border-blue-300 rounded px-1 text-lg font-bold text-[#050505]"
                         />
                         <div className="flex items-center space-x-1">
                             <input 
                                type="text" 
                                value={data.percentage} 
                                onChange={(e) => handleInputChange(sectionKey, 'percentage', e.target.value)}
                                className="w-16 border border-blue-300 rounded px-1 text-xs"
                             />
                             <button onClick={() => toggleTrend(sectionKey)} className="text-xs bg-gray-200 px-1 rounded">
                                 {data.trend === 'up' ? '⬆' : '⬇'}
                             </button>
                         </div>
                     </div>
                 ) : (
                     <>
                        <h3 className="text-2xl font-bold text-[#050505]">{data.value}</h3>
                        <div className={`flex items-center text-sm font-medium ${colorClass} mt-1`}>
                            <span className="mr-1">{isUp ? '↗' : '↘'}</span>
                            <span>{data.percentage}</span>
                        </div>
                     </>
                 )}
             </div>
             {!isEditing && <div className="self-end mt-2"><GraphLine /></div>}
         </div>
     );
  };

  // Componente Reutilizable para Barras
  const BarChartSection = ({ title, data, sectionKey, infoIcon = false }: { title: string, data: BarStat[], sectionKey: 'audience' | 'traffic', infoIcon?: boolean }) => {
      return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mt-4">
             <div className="flex items-center space-x-2 mb-4">
                 <h2 className="text-lg font-bold text-[#050505]">{title}</h2>
                 {infoIcon && <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>}
             </div>
             
             {/* Tabs simulados visualmente para replicar la captura */}
             {sectionKey === 'audience' && (
                 <div className="flex items-center space-x-3 mb-4">
                     <span className="px-3 py-1.5 bg-[#0866ff] text-white rounded-full text-xs font-bold">Age & gender</span>
                     <span className="px-3 py-1.5 text-gray-500 font-bold text-xs">Top countries</span>
                 </div>
             )}
             {sectionKey === 'traffic' && (
                 <div className="flex items-center space-x-3 mb-4">
                     <span className="px-3 py-1.5 bg-[#303030] text-white rounded-full text-xs font-bold">Traffic</span>
                     <span className="px-3 py-1.5 bg-gray-200 text-gray-600 rounded-full text-xs font-bold">Source</span>
                 </div>
             )}

             {/* Leyenda para Audiencia */}
             {sectionKey === 'audience' && (
                 <div className="flex items-center space-x-4 mb-3 text-xs font-semibold text-gray-500">
                     <div className="flex items-center space-x-1">
                         <span className="w-2 h-2 rounded-full bg-[#0866ff]"></span>
                         <span>Women 71%</span>
                     </div>
                     <div className="flex items-center space-x-1">
                         <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                         <span>Men 29%</span>
                     </div>
                 </div>
             )}

             <div className="space-y-3">
                 {data.map((item, index) => (
                     <div key={index} className="flex items-center text-sm">
                         {/* Etiqueta */}
                         <div className="w-16 font-semibold text-gray-600 shrink-0">
                             {isEditing ? (
                                 <input 
                                    value={item.label}
                                    onChange={(e) => updateBarStat(sectionKey, index, 'label', e.target.value)}
                                    className="w-full border-b border-blue-300 outline-none bg-transparent text-xs"
                                 />
                             ) : item.label}
                         </div>
                         
                         {/* Barra */}
                         <div className="flex-1 mx-3 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                             <div 
                                className="h-full bg-[#0866ff] rounded-full" 
                                style={{ width: parseFloat(item.percentage) + '%' }}
                             ></div>
                         </div>
                         
                         {/* Porcentaje */}
                         <div className="w-12 text-right font-bold text-[#050505] shrink-0">
                             {isEditing ? (
                                 <input 
                                    value={item.percentage}
                                    onChange={(e) => updateBarStat(sectionKey, index, 'percentage', e.target.value)}
                                    className="w-full border-b border-blue-300 outline-none bg-transparent text-right text-xs"
                                 />
                             ) : item.percentage}
                         </div>
                     </div>
                 ))}
             </div>
        </div>
      );
  };

  // --- VISTAS ---

  const OverviewView = () => {
      // Datos dinámicos para gráficos
      const audienceData = isEditing ? tempStats.audience : stats.audience;
      const trafficData = isEditing ? tempStats.traffic : stats.traffic;

      return (
      <div className="space-y-4 animate-in fade-in pb-8">
          {/* Resumen Section */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                  <div>
                      <h2 className="text-lg font-bold text-[#050505]">Resumen</h2>
                      <p className="text-xs text-gray-500">Últimos 28 días</p>
                  </div>
                  <div className="bg-gray-100 px-2 py-1 rounded text-xs font-semibold text-gray-600">
                      23 oct - 19 nov
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                  <StatCard label="Alcance" sectionKey="reach" />
                  <StatCard label="Interacción" sectionKey="engagement" />
                  <StatCard label="Seguidores netos" sectionKey="followers" />
                  <StatCard label="Videos de 3 s" sectionKey="videoViews" />
              </div>

              <button className="w-full mt-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold text-[#050505] transition">
                  Ver más estadísticas
              </button>
          </div>

          {/* NUEVAS SECCIONES DE GRÁFICOS */}
          <BarChartSection 
            title="Who views your content" 
            data={audienceData || []} 
            sectionKey="audience" 
            infoIcon={true}
          />
          
          <BarChartSection 
            title="How people find your content" 
            data={trafficData || []} 
            sectionKey="traffic" 
            infoIcon={true}
          />


          {/* Tools Section */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-4">
              <h2 className="text-lg font-bold text-[#050505]">Herramientas</h2>
              <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition">
                  <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.62 1.87 1.5 0 2.4-.9 2.4-2.09 0-1.29-1.04-1.87-2.77-2.32-2.16-.54-4.52-1.09-4.52-4.14 0-1.84 1.34-3.17 3.06-3.54V2.5h2.67v1.86c1.6.34 2.82 1.41 2.94 3.24h-1.99c-.11-.87-.8-1.52-2.25-1.52-1.33 0-2.13.72-2.13 1.86 0 1.13.9 1.63 2.63 2.09 2.19.56 4.65 1.16 4.65 4.24 0 2.15-1.63 3.51-3.27 3.86z"/></svg>
                      </div>
                      <div>
                          <p className="font-semibold text-[#050505] text-sm">Monetización</p>
                          <p className="text-xs text-gray-500">Revisa tus ingresos</p>
                      </div>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </div>
          </div>
      </div>
      );
  };

  const ContentView = () => {
      // Usar tempStats si se está editando, sino stats reales
      const items = isEditing ? tempStats.content : stats.content;

      return (
      <div className="animate-in fade-in bg-white rounded-xl shadow-sm border border-gray-200 min-h-[400px]">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-lg font-bold text-[#050505]">Biblioteca de contenido</h2>
              <span className="text-[#0866ff] text-[15px] cursor-pointer hover:underline">Ver todo</span>
          </div>
          
          <div className="p-2">
              {items && items.length > 0 ? items.map((item) => (
                  <div key={item.id} className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition">
                      {/* Thumbnail */}
                      <div className="w-[60px] h-[60px] rounded-lg bg-gray-200 overflow-hidden flex-shrink-0 flex items-center justify-center border border-gray-100 relative">
                          {item.image ? (
                              item.type === 'video' ? (
                                <video src={item.image} className="w-full h-full object-cover" />
                              ) : (
                                <img src={item.image} className="w-full h-full object-cover" alt="" />
                              )
                          ) : (
                              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>
                          )}
                          {item.type === 'video' && <div className="absolute inset-0 flex items-center justify-center bg-black/20"><svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div>}
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0 flex flex-col justify-center h-[60px]">
                          {isEditing ? (
                              <input 
                                  value={item.title}
                                  onChange={(e) => updateContentItem(item.id, 'title', e.target.value)}
                                  className="font-bold text-[#050505] text-[15px] border-b border-blue-300 outline-none bg-transparent w-full"
                              />
                          ) : (
                              <h3 className="font-bold text-[#050505] text-[15px] truncate leading-tight">{item.title}</h3>
                          )}
                          
                          {(item.subtitle || isEditing) && (
                               isEditing ? (
                                  <input 
                                      value={item.subtitle}
                                      onChange={(e) => updateContentItem(item.id, 'subtitle', e.target.value)}
                                      className="text-[13px] text-gray-500 border-b border-blue-200 outline-none bg-transparent w-full mt-1"
                                      placeholder="Subtítulo (ej. 2 comentarios)"
                                  />
                               ) : (
                                  <p className="text-[13px] text-gray-500 truncate">{item.subtitle}</p>
                               )
                          )}
                          
                          <div className="flex items-center space-x-1.5 mt-0.5">
                              {item.privacy === 'public' ? (
                                  <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                              ) : (
                                  <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-9-2c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/></svg>
                              )}
                              
                              {isEditing ? (
                                  <input 
                                      value={item.date}
                                      onChange={(e) => updateContentItem(item.id, 'date', e.target.value)}
                                      className="text-[12px] text-gray-500 border-b border-blue-200 outline-none bg-transparent w-20"
                                  />
                              ) : (
                                  <span className="text-[12px] text-gray-500">{item.date}</span>
                              )}
                          </div>
                      </div>
                  </div>
              )) : (
                  <p className="text-gray-500 text-center py-4 text-sm">No hay contenido reciente.</p>
              )}
          </div>
      </div>
      );
  };

  const InteractionView = () => (
      <div className="space-y-4 animate-in fade-in">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
               <h2 className="text-lg font-bold text-[#050505] mb-4">Interacción con el público</h2>
               <div className="space-y-4">
                   <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                       <span className="text-gray-600">Reacciones</span>
                       <span className="font-bold text-[#050505]">8.5K</span>
                   </div>
                    <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                       <span className="text-gray-600">Comentarios</span>
                       <span className="font-bold text-[#050505]">1.2K</span>
                   </div>
                    <div className="flex justify-between items-center">
                       <span className="text-gray-600">Veces compartido</span>
                       <span className="font-bold text-[#050505]">450</span>
                   </div>
               </div>
          </div>
          
           <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
               <h2 className="text-lg font-bold text-[#050505] mb-4">Mejores fans</h2>
               <div className="flex -space-x-2 overflow-hidden mb-3">
                    {[1,2,3,4,5].map(i => (
                        <img key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white" src={`https://picsum.photos/seed/${i}/100`} alt=""/>
                    ))}
               </div>
               <p className="text-xs text-gray-500">Tus fans más activos esta semana.</p>
           </div>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[200] bg-[#f0f2f5] md:bg-black/50 md:flex md:items-center md:justify-center animate-in slide-in-from-bottom">
       <div className="w-full h-full md:max-w-[500px] md:h-[90vh] bg-[#F0F2F5] md:bg-white md:rounded-xl overflow-hidden flex flex-col">
          
          {/* HEADER */}
          <div className="bg-white px-3 py-2 flex flex-col border-b border-gray-200 shadow-sm z-10 sticky top-0">
             <div className="flex items-center justify-between mb-2">
                 <div className="flex items-center space-x-3">
                      <button onClick={onClose} className="p-1 -ml-1 hover:bg-gray-100 rounded-full">
                         <svg className="w-6 h-6 text-[#050505]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                      </button>
                      <h1 className="text-lg font-bold text-[#050505]">Panel profesional</h1>
                  </div>
                  
                  {!isEditing ? (
                      <button onClick={() => setIsEditing(true)} className="text-[#0866ff] font-semibold text-sm bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">
                          Editar Cifras
                      </button>
                  ) : (
                      <button onClick={handleSave} className="text-white font-semibold text-sm bg-[#0866ff] px-4 py-1.5 rounded-lg hover:bg-blue-600 transition shadow-sm">
                          Guardar
                      </button>
                  )}
             </div>

             {/* TABS NAVIGATION */}
             <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-1">
                 <Pill id="inicio" label="Inicio" />
                 <Pill id="estadisticas" label="Estadísticas" />
                 <Pill id="contenido" label="Contenido" />
                 <Pill id="interaccion" label="Interacción" />
             </div>
          </div>

          {/* CONTENT */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F0F2F5]">
              {(activeTab === 'inicio' || activeTab === 'estadisticas') && <OverviewView />}
              {activeTab === 'contenido' && <ContentView />}
              {activeTab === 'interaccion' && <InteractionView />}
          </div>
       </div>
    </div>
  );
}
