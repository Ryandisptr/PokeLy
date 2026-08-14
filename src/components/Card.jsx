import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const Card = ({ cardData, isHidden, onClick, isSelectable }) => {
  const [isShaking, setIsShaking] = useState(false);
  const prevDamage = useRef(cardData?.damage || 0);

  useEffect(() => {
    if (cardData && cardData.damage > prevDamage.current) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
    }
    if (cardData) prevDamage.current = cardData.damage || 0;
  }, [cardData?.damage]);

  if (!cardData) return <div className="w-full h-full rounded-xl border-2 border-dashed border-gray-600 opacity-30" />;

  const getBgColor = (type) => {
    switch(type) {
      case 'Love': return 'bg-[#ec4899] border-[#f472b6]';
      case 'Dream': return 'bg-[#f59e0b] border-[#fbbf24]';
      case 'Passion': return 'bg-[#ef4444] border-[#f87171]';
      case 'Trainee': return 'bg-[#10b981] border-[#34d399]';
      case 'Item': 
      case 'Stadium': return 'bg-[#14b8a6] border-[#2dd4bf]';
      case 'Supporter': return 'bg-[#8b5cf6] border-[#a78bfa]';
      case 'Energy': return 'bg-[#64748b] border-[#94a3b8]';
      default: return 'bg-[#475569] border-[#64748b]';
    }
  };

  if (isHidden) {
    return (
      <motion.div 
        className="w-full h-full rounded-xl bg-gradient-to-br from-indigo-900 to-purple-900 border-2 border-indigo-400 shadow-xl flex items-center justify-center cursor-pointer flex-shrink-0"
        whileHover={{ scale: 1.05, y: -10 }}
      >
        <span className="font-bold text-sm text-white/50 tracking-widest rotate-[-45deg]">POKELY</span>
      </motion.div>
    );
  }

  const currentHp = cardData.hp ? Math.max(0, cardData.hp - (cardData.damage || 0)) : null;

  return (
    <motion.div 
      className={`relative w-full h-full rounded-xl border-2 shadow-lg overflow-hidden flex flex-col p-1.5 cursor-pointer flex-shrink-0 ${getBgColor(cardData.type)} ${isSelectable ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0f172a]' : ''} ${cardData.damage >= cardData.hp ? 'opacity-50 grayscale' : ''} ${isShaking ? 'animate-shake' : ''}`}
      whileHover={{ scale: 1.1, y: -15, rotateY: 10, rotateX: 5, zIndex: 50, boxShadow: "0 20px 25px -5px rgba(232, 121, 249, 0.5)" }}
      layout
      onClick={onClick}
    >
      {/* Attached Energies */}
      {cardData.energies && cardData.energies.length > 0 && (
        <div className="absolute top-1 right-1 flex flex-col gap-0.5 z-20">
          {cardData.energies.map((e, i) => (
             <div key={i} className={`w-3 h-3 rounded-full border border-white/80 shadow-[0_0_5px_rgba(255,255,255,0.5)] ${getBgColor(e.element || e.type)}`} />
          ))}
        </div>
      )}
      
      {/* Type/Stage Indicator */}
      <div className={`absolute top-0 left-0 px-2 py-0.5 rounded-br-lg text-[8px] font-bold tracking-widest text-white shadow-sm ${cardData.stage === 1 ? 'bg-fuchsia-600' : 'bg-slate-700/80'}`}>
        {cardData.type === 'Item' || cardData.type === 'Supporter' || cardData.type === 'Stadium' ? cardData.type.toUpperCase() :
         cardData.type === 'Energy' ? 'ENERGY' :
         cardData.stage === 1 ? 'STAGE 1' : 'BASIC'}
      </div>

      <div className="flex justify-end items-start w-full px-1 mt-4">
        <span className="text-[11px] font-bold font-mono text-white">{cardData.hp ? `HP ${cardData.hp}` : ''}</span>
      </div>
      
      <div className="flex-1 mt-1 bg-black/50 rounded-sm flex items-center justify-center border border-white/20 overflow-hidden relative">
         {cardData.image && cardData.image !== 'dummy' ? (
            <img src={cardData.image} alt={cardData.name} className="object-cover w-full h-full opacity-90" />
         ) : (
            <span className="text-4xl drop-shadow-lg">
              {cardData.type === 'Love' ? '🩷' : 
               cardData.type === 'Dream' ? '⭐' : 
               cardData.type === 'Passion' ? '🔥' : 
               cardData.type === 'Trainee' ? '🎀' : 
               cardData.type === 'Item' ? '🎒' : 
               cardData.type === 'Supporter' ? '🤝' : 
               cardData.type === 'Energy' ? (
                  cardData.provides === 'Love' ? '🩷' :
                  cardData.provides === 'Dream' ? '⭐' :
                  cardData.provides === 'Passion' ? '🔥' : '🎀'
               ) : '✨'}
            </span>
         )}
      </div>

      <div className="mt-1 flex flex-col items-center px-1">
        <span className="font-bold text-xs truncate w-full text-center text-white drop-shadow-md">{cardData.name}</span>
        
        {cardData.attackName && (
           <div className="mt-1 w-full bg-black/60 rounded px-1.5 py-1 text-[9px] flex justify-between items-center border border-white/10">
             <span className="text-white/90">{cardData.attackName}</span>
             <span className="font-bold text-white">{cardData.attack}</span>
           </div>
        )}
        
        {cardData.effect && (
           <div className="mt-1 w-full bg-black/60 rounded p-1 text-[8px] text-center italic text-white/80 leading-tight">
             {cardData.effect}
           </div>
        )}
      </div>

      {/* HP Bar Overlay */}
      {cardData.hp && currentHp !== null && (
        <div className="absolute bottom-0 left-0 w-full h-2.5 bg-black/80 flex items-center">
            <div 
                className={`h-full transition-all duration-300 ${currentHp > (cardData.hp / 2) ? 'bg-green-500' : currentHp > (cardData.hp / 4) ? 'bg-yellow-500' : 'bg-red-500'}`} 
                style={{ width: `${Math.max(0, (currentHp / cardData.hp) * 100)}%` }} 
            />
            <div className="absolute inset-0 flex items-center justify-center text-[7px] font-bold text-white drop-shadow-md">
                {currentHp}/{cardData.hp}
            </div>
        </div>
      )}
    </motion.div>
  );
};
