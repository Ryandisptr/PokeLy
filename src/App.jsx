import React, { useState } from 'react';
import { Card } from './components/Card';
import { useGameState } from './hooks/useGameState';
import { motion } from 'framer-motion';

function App() {
  const { playerState, aiState, turn, phase, turnCount, revealAiHand, playCard, retreatCard, passTurn, attack, resolveCoinflip } = useGameState();
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [retreatMode, setRetreatMode] = useState(false);
  
  // Coinflip State
  const [coinTossing, setCoinTossing] = useState(false);
  const [coinResult, setCoinResult] = useState(null);

  const handleCoinFlip = () => {
    const playerWins = Math.random() > 0.5;
    setCoinResult(playerWins ? 'Heads' : 'Tails');
    setCoinTossing(true);
    setTimeout(() => {
        resolveCoinflip(playerWins);
        setCoinTossing(false);
        setCoinResult(null);
    }, 2500);
  };

  const handleHandClick = (card) => {
    if(selectedCardId === card.instanceId) setSelectedCardId(null);
    else setSelectedCardId(card.instanceId);
  };

  const handleActiveClick = () => {
    if (selectedCardId) {
      playCard(selectedCardId, 'active');
      setSelectedCardId(null);
    }
  };

  const handleBenchClick = (index) => {
    if (retreatMode) {
      retreatCard(index);
      setRetreatMode(false);
    } else if (selectedCardId) {
      playCard(selectedCardId, 'bench', index);
      setSelectedCardId(null);
    }
  };

  const handleItemUse = () => {
    if (selectedCardId) {
      playCard(selectedCardId, 'none');
      setSelectedCardId(null);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-purple-200 text-purple-900 flex flex-col font-sans select-none relative">
      
      {/* Coin Flip Modal */}
      {phase === 'coinflip' && (
        <div className="absolute inset-0 z-50 bg-purple-900/60 backdrop-blur-md flex items-center justify-center">
            <div className="bg-white/90 p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-6 max-w-sm text-center border-4 border-purple-300">
                <h1 className="text-3xl font-bold text-purple-800 drop-shadow-sm">Mulai Permainan!</h1>
                
                <div className="relative w-32 h-32 [perspective:1000px]">
                    <div 
                        className="w-full h-full relative"
                        style={{ 
                          transformStyle: 'preserve-3d', 
                          transform: coinTossing ? (coinResult === 'Heads' ? 'rotateY(1800deg)' : 'rotateY(1980deg)') : 'rotateY(0deg)', 
                          transition: coinTossing ? 'transform 2s cubic-bezier(0.4, 2.0, 0.2, 1)' : 'none' 
                        }}
                    >
                        {/* Front Face - Heads */}
                        <div className="absolute inset-0 [backface-visibility:hidden] bg-gradient-to-br from-yellow-200 to-yellow-500 rounded-full border-4 border-yellow-200 shadow-[0_0_20px_rgba(234,179,8,0.6)] flex items-center justify-center">
                            <span className="text-5xl drop-shadow-md">👱‍♀️</span>
                        </div>
                        {/* Back Face - Tails */}
                        <div className="absolute inset-0 [backface-visibility:hidden] bg-gradient-to-br from-gray-700 to-gray-900 rounded-full border-4 border-gray-600 shadow-[0_0_20px_rgba(75,85,99,0.8)] flex items-center justify-center" style={{ transform: 'rotateY(180deg)' }}>
                            <span className="text-5xl text-white drop-shadow-md">🤖</span>
                        </div>
                    </div>
                </div>
                
                {coinTossing ? (
                    <div className="text-xl font-bold text-purple-600 animate-pulse mt-4">
                        Koin berputar...
                    </div>
                ) : coinResult ? (
                    <div className="text-xl font-bold text-purple-800 mt-4">
                        {coinResult === 'Heads' ? 'Tada! Anda jalan duluan!' : 'Yah! Komputer jalan duluan!'}
                    </div>
                ) : (
                    <button 
                        onClick={handleCoinFlip}
                        disabled={coinTossing}
                        className="mt-4 px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-full shadow-[0_4px_15px_rgba(147,51,234,0.5)] transition-all active:scale-95 disabled:opacity-50"
                    >
                        Lempar Koin
                    </button>
                )}
            </div>
        </div>
      )}

      {/* Background Particles */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-40 mix-blend-screen">
          {[...Array(20)].map((_, i) => (
             <motion.div 
                key={i}
                className="absolute w-2 h-2 bg-white rounded-full blur-[1px]"
                animate={{
                   y: ['100vh', '-10vh'],
                   x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth + 100],
                   opacity: [0, 1, 0]
                }}
                transition={{
                   duration: Math.random() * 5 + 5,
                   repeat: Infinity,
                   ease: "linear",
                   delay: Math.random() * 5
                }}
             />
          ))}
      </div>

      {/* Opponent Area (Top) */}
      <div className="flex-[1] relative flex flex-col justify-center items-center bg-purple-300/60 border-b border-purple-400 w-full p-4 shadow-inner">
        <div className="absolute top-2 left-4 text-purple-900/80 text-xs font-bold">Computer (AI) - Prizes: {aiState.prizes}</div>
        
        {/* AI Board (Flipped) */}
        <div className="flex justify-between items-center w-full h-full max-w-[1600px] mx-auto gap-8 scale-y-[-1] scale-x-[-1] pointer-events-none">
          
          {/* Col 1: Deck & Discard */}
          <div className="flex flex-col gap-6 items-center shrink-0">
             <div className="flex flex-col items-center relative w-24 h-36">
                 <div className="absolute top-2 left-2 w-full h-full rounded-xl bg-purple-400 border border-purple-500"></div>
                 <div className="absolute top-1 left-1 w-full h-full rounded-xl bg-purple-300 border border-purple-400"></div>
                 <div className="absolute top-0 left-0 w-full h-full"><Card isHidden /></div>
             </div>
             <div className="w-24 h-36 rounded-xl border-2 border-dashed border-purple-400 bg-white/70 flex items-center justify-center text-purple-800 font-bold text-[10px] uppercase tracking-widest">
               Discard
             </div>
          </div>

          {/* Col 2: Active & Bench */}
          <div className="flex flex-col items-center gap-6 shrink-0">
             <div className="flex flex-col items-center">
               <div className="w-24 h-36">
                   {aiState.active ? <Card cardData={aiState.active} /> : 
                    <div className="w-full h-full rounded-xl border-2 border-dashed border-purple-400 bg-white/80 flex items-center justify-center text-xs font-bold text-purple-800 tracking-widest shadow-inner">ACTIVE</div>}
               </div>
             </div>
             
             <div className="flex flex-col items-center">
               <div className="flex gap-4">
                 {aiState.bench.map((b, i) => (
                   <div key={i} className="w-20 h-28">
                       {b ? <Card cardData={b} /> : 
                        <div className="w-full h-full rounded-xl border-2 border-dashed border-purple-400 bg-white/80 flex items-center justify-center shadow-inner"></div>}
                   </div>
                 ))}
               </div>
             </div>
          </div>

          {/* Col 3: Hand */}
          <div className="flex flex-col flex-1 items-center bg-white/70 rounded-2xl p-4 border border-purple-300 h-full max-h-[90%] shadow-inner">
             <div className="flex flex-wrap justify-center gap-4 overflow-hidden h-full w-full content-start">
               {aiState.hand.map((h, i) => (
                 <div key={i} className="w-24 h-36">
                   <Card cardData={revealAiHand ? h : null} isHidden={!revealAiHand} />
                 </div>
               ))}
             </div>
          </div>

          {/* Col 4: Prizes */}
          <div className="flex flex-col gap-2 items-center shrink-0">
            <div className="grid grid-cols-2 gap-3">
              {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-16 h-24 bg-purple-400/80 border border-purple-500/80 rounded-lg shadow-sm"></div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Center Divider / Info */}
      <div className="h-10 bg-purple-600 flex items-center justify-center border-y border-purple-700/50 relative z-10 shrink-0 gap-6 shadow-md">
        <span className="text-[10px] font-bold text-white uppercase tracking-widest px-4 py-1 bg-white/20 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.2)]">
            {turn === 'player' ? 'Your Turn' : 'Enemy Turn'}
        </span>
        
        {turn === 'player' && phase === 'main' && (
           <div className="flex gap-4">
              <button 
                onClick={() => setRetreatMode(!retreatMode)} 
                className={`px-6 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border active:scale-95 ${retreatMode ? 'bg-orange-500 border-orange-400 text-white shadow-[0_0_15px_rgba(249,115,22,0.5)]' : 'bg-white text-orange-500 border-orange-400 hover:bg-orange-50'} shadow-md`}
              >
                  {retreatMode ? 'Cancel Retreat' : '🏃 Retreat'}
              </button>
              <button 
                onClick={() => attack(true)} 
                disabled={turnCount === 1}
                className={`px-6 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border active:scale-95 ${turnCount === 1 ? 'bg-purple-300 border-purple-400 text-white/70 cursor-not-allowed shadow-none' : 'bg-red-500 hover:bg-red-400 border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-white'}`}
              >
                  {turnCount === 1 ? '❌ No Attack' : '⚔️ Attack'}
              </button>
              <button 
                onClick={passTurn} 
                className="px-6 py-1.5 bg-blue-500 hover:bg-blue-400 rounded-full text-white text-[10px] font-bold uppercase tracking-widest transition-all border border-blue-400 active:scale-95 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
              >
                  End Turn
              </button>
           </div>
        )}
      </div>

      {/* Player Area (Bottom) */}
      <div className="flex-[1] relative flex flex-col justify-center items-center bg-purple-300/30 w-full p-4 shadow-inner">
        <div className="absolute top-2 left-4 text-purple-900/80 text-xs font-bold">Player (You) - Prizes: {playerState.prizes}</div>
        
        {/* Play Board */}
        <div className="flex justify-between items-center w-full h-full max-w-[1600px] mx-auto gap-8">
          
          {/* Col 1: Deck & Discard */}
          <div className="flex flex-col gap-6 items-center shrink-0">
             <div className="flex flex-col items-center">
                 <div className="text-[10px] text-purple-900 uppercase tracking-widest mb-2 font-bold">Deck ({playerState.deck.length})</div>
                 <div className="relative w-24 h-36">
                     <div className="absolute top-2 left-2 w-full h-full rounded-xl bg-purple-400 border border-purple-500 shadow-sm"></div>
                     <div className="absolute top-1 left-1 w-full h-full rounded-xl bg-purple-300 border border-purple-400 shadow-sm"></div>
                     <div className="absolute top-0 left-0 w-full h-full"><Card isHidden /></div>
                 </div>
             </div>
             <div className="w-24 h-36 rounded-xl border-2 border-dashed border-purple-400 bg-white/80 flex items-center justify-center text-purple-800 font-bold text-[10px] uppercase tracking-widest shadow-inner">
               Discard
             </div>
          </div>

          {/* Col 2: Active & Bench */}
          <div className="flex flex-col items-center gap-6 shrink-0">
             <div className="flex flex-col items-center">
               <div className="text-[10px] text-purple-900 mb-2 uppercase tracking-widest font-bold">Active Member</div>
               <div onClick={handleActiveClick} className="cursor-pointer w-24 h-36">
                   {playerState.active ? <Card cardData={playerState.active} /> : 
                    <div className={`w-full h-full rounded-xl border-2 border-dashed flex items-center justify-center font-bold text-xs transition-all shadow-inner bg-white/80 ${selectedCardId ? 'border-fuchsia-500 bg-fuchsia-200 shadow-[0_0_15px_rgba(232,121,249,0.5)] text-fuchsia-700' : 'border-purple-400 text-purple-800'}`}>
                        {selectedCardId ? 'Play Here' : 'Empty'}
                    </div>}
               </div>
             </div>
             
             <div className="flex flex-col items-center">
               <div className="text-[10px] text-purple-900 mb-2 uppercase tracking-widest font-bold">Bench</div>
               <div className="flex gap-4">
                 {playerState.bench.map((b, i) => (
                   <div key={i} onClick={() => handleBenchClick(i)} className="cursor-pointer w-20 h-28">
                       {b ? <Card cardData={b} /> : 
                        <div className={`w-full h-full rounded-xl border-2 border-dashed flex items-center justify-center font-bold text-[10px] transition-all shadow-inner bg-white/80 ${selectedCardId ? 'border-fuchsia-500 bg-fuchsia-200 shadow-[0_0_15px_rgba(232,121,249,0.5)] text-fuchsia-700' : 'border-purple-400 text-purple-800'}`}>
                             {selectedCardId ? 'Play' : 'Empty'}
                        </div>}
                   </div>
                 ))}
               </div>
             </div>
          </div>

          {/* Col 3: Hand */}
          <div className="flex flex-col flex-1 items-center bg-white/80 rounded-2xl p-4 border border-purple-300 h-full max-h-[90%] shadow-inner relative">
             <div className="text-[10px] text-purple-900 mb-4 uppercase tracking-widest font-bold w-full text-center border-b border-purple-300 pb-2">Your Hand</div>
             
             {(() => {
                const sel = playerState.hand.find(c => c.instanceId === selectedCardId);
                const isNonTargetItem = sel && (sel.type === 'Supporter' || sel.type === 'Stadium');
                return isNonTargetItem ? (
                    <button onClick={handleItemUse} className="absolute top-2 right-4 px-4 py-1 bg-green-500 hover:bg-green-400 text-white font-bold rounded-full text-[10px] shadow-md transition-all active:scale-95 z-20">
                        USE ITEM
                    </button>
                ) : null;
             })()}

             <div className="flex flex-wrap justify-center gap-4 overflow-y-auto h-full w-full content-start">
               {playerState.hand.map((h, i) => (
                 <div key={h.instanceId} className="w-24 h-36 transition-transform hover:scale-105">
                   <Card 
                      cardData={h} 
                      onClick={() => handleHandClick(h)}
                      isSelectable={selectedCardId === h.instanceId}
                   />
                 </div>
               ))}
             </div>
          </div>

          {/* Col 4: Prizes */}
          <div className="flex flex-col gap-2 items-center shrink-0">
            <div className="text-[10px] text-purple-900 uppercase tracking-widest mb-2 font-bold">Prizes</div>
            <div className="grid grid-cols-2 gap-3">
              {[...Array(playerState.prizes)].map((_, i) => (
                  <div key={i} className="w-16 h-24 bg-purple-400/80 border border-purple-500/80 rounded-lg shadow-sm"></div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
