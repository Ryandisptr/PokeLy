import { useState, useEffect, useCallback } from 'react';
import { cards, energyCards, trainerCards } from '../data/cards';

const generateRandomDeck = () => { return []; /* unused now, built inline */ };

export const useGameState = () => {
    const [gameState, setGameState] = useState(() => {
        // Filter 7 random basic members (No Items, Supporters, Stadiums, Energies)
        const allBasics = cards.filter(c => c.stage === 0 && c.type !== 'Item' && c.type !== 'Supporter' && c.type !== 'Stadium' && c.type !== 'Energy');
        const shuffledBasics = [...allBasics].sort(() => Math.random() - 0.5);
        const selectedBasics = shuffledBasics.slice(0, 7);
        
        const selectedStage1s = [];
        selectedBasics.forEach(b => {
            if(b.evolvesTo) {
                const s1 = cards.find(c => c.id === b.evolvesTo);
                if(s1) selectedStage1s.push(s1);
            }
        });

        const allowedTypes = [...new Set(selectedBasics.map(b => b.type))];
        const allowedEnergies = energyCards.filter(e => allowedTypes.includes(e.provides));

        const buildDeck = () => {
            const deck = [];
            // 15 energies
            for(let i=0; i<15; i++) {
                deck.push({...allowedEnergies[Math.floor(Math.random() * allowedEnergies.length)], instanceId: Math.random().toString()});
            }
            // 6 trainers (random from trainerCards)
            for(let i=0; i<6; i++) {
                deck.push({...trainerCards[Math.floor(Math.random() * trainerCards.length)], instanceId: Math.random().toString()});
            }
            // Members (2 basics each, 1 stage 1 each)
            selectedBasics.forEach(b => {
                deck.push({...b, instanceId: Math.random().toString()});
                deck.push({...b, instanceId: Math.random().toString()});
            });
            selectedStage1s.forEach(s1 => {
                deck.push({...s1, instanceId: Math.random().toString()});
            });

            return deck.sort(() => Math.random() - 0.5);
        };

        const pDeck = buildDeck();
        const aDeck = buildDeck();
        
        // Guarantee at least 1 basic in starting hand
        const ensureBasic = (deck) => {
            const basicIdx = deck.findIndex(c => c.stage === 0);
            if(basicIdx > 4) {
                const temp = deck[0];
                deck[0] = deck[basicIdx];
                deck[basicIdx] = temp;
            }
        };
        ensureBasic(pDeck);
        ensureBasic(aDeck);

        return {
            player: { deck: pDeck, hand: pDeck.splice(0, 5), active: null, bench: [null, null, null], prizes: 3, discard: [] },
            ai: { deck: aDeck, hand: aDeck.splice(0, 5), active: null, bench: [null, null, null], prizes: 3, discard: [] },
            turn: 'player',
            phase: 'coinflip',
            energyAttachedThisTurn: false,
            turnCount: 1,
            revealAiHand: false,
            retreatDiscount: 0
        };
    });

    const calculateDamage = (attacker, defender) => {
        if(!attacker || !defender) return 0;
        let dmg = attacker.attack || 20;
        // Weakness: Love < Passion < Dream < Trainee < Love
        const weaknessMap = {
            'Love': 'Trainee',
            'Trainee': 'Dream',
            'Dream': 'Passion',
            'Passion': 'Love'
        };
        if(weaknessMap[defender.type] === attacker.type) {
            dmg *= 2; 
        }
        return dmg;
    };

    const drawCard = (isPlayer, state) => {
        const target = isPlayer ? 'player' : 'ai';
        if(state[target].deck.length === 0) return state; // Deck out
        const newDeck = [...state[target].deck];
        const card = newDeck.shift();
        return {
            ...state,
            [target]: { ...state[target], deck: newDeck, hand: [...state[target].hand, card] }
        };
    };

    const passTurn = useCallback(() => {
        setGameState(s => {
            const nextTurn = s.turn === 'player' ? 'ai' : 'player';
            let newState = { ...s, turn: nextTurn, energyAttachedThisTurn: false, turnCount: s.turnCount + 1, revealAiHand: false, retreatDiscount: 0 };
            newState = drawCard(nextTurn === 'player', newState);
            return newState;
        });
    }, []);

    const resolveCoinflip = useCallback((playerGoesFirst) => {
        setGameState(s => ({
            ...s,
            turn: playerGoesFirst ? 'player' : 'ai',
            phase: 'main'
        }));
    }, []);

    const attack = useCallback((isPlayerAttacking) => {
        setGameState(s => {
            const attackerKey = isPlayerAttacking ? 'player' : 'ai';
            const defenderKey = isPlayerAttacking ? 'ai' : 'player';
            
            const aiPassTurn = (currentState) => {
                let newState = { ...currentState, turn: 'player', energyAttachedThisTurn: false, turnCount: currentState.turnCount + 1 };
                return drawCard(true, newState);
            };

            if (s.turnCount === 1) {
                if (isPlayerAttacking) {
                    alert("Tidak bisa menyerang di giliran pertama!");
                    return s;
                }
                return aiPassTurn(s);
            }

            const attacker = s[attackerKey].active;
            const defender = s[defenderKey].active;

            if(!attacker || !defender) {
                if (!isPlayerAttacking) return aiPassTurn(s);
                return s;
            }
            
            if(!attacker.energies || attacker.energies.length < 1) {
                if(isPlayerAttacking) {
                    alert("Butuh minimal 1 Energy untuk menyerang!");
                    return s;
                }
                return aiPassTurn(s);
            }

            const dmg = calculateDamage(attacker, defender);
            let newDefender = { ...defender, damage: (defender.damage || 0) + dmg };
            
            let newDefenderState = { ...s[defenderKey] };
            let newAttackerState = { ...s[attackerKey] };

            // Knockout Logic
            if(newDefender.damage >= newDefender.hp) {
                newDefenderState.discard = [...newDefenderState.discard, newDefender];
                newDefenderState.active = null;
                newAttackerState.prizes -= 1;
                
                // Promote bench
                const bIdx = newDefenderState.bench.findIndex(b => b !== null);
                if(bIdx !== -1) {
                    newDefenderState.active = newDefenderState.bench[bIdx];
                    newDefenderState.bench[bIdx] = null;
                }
            } else {
                newDefenderState.active = newDefender;
            }

            let finalState = {
                ...s,
                [attackerKey]: newAttackerState,
                [defenderKey]: newDefenderState,
                turn: isPlayerAttacking ? 'ai' : 'player',
                energyAttachedThisTurn: false,
                turnCount: s.turnCount + 1
            };

            const hasDefenderBench = newDefenderState.bench.some(b => b !== null);
            if(newAttackerState.prizes <= 0 || (!newDefenderState.active && !hasDefenderBench)) {
                finalState.phase = 'gameover';
                alert(isPlayerAttacking ? "You Win!" : "AI Wins!");
            } else {
                // Draw card for next turn
                finalState = drawCard(!isPlayerAttacking, finalState);
            }

            return finalState;
        });
    }, []);

    const playCard = (cardInstanceId, targetZone, benchIndex = 0) => {
        if(gameState.turn !== 'player' || gameState.phase !== 'main') return;
        
        setGameState(s => {
            const cardIndex = s.player.hand.findIndex(c => c.instanceId === cardInstanceId);
            if(cardIndex === -1) return s;
            
            const card = s.player.hand[cardIndex];
            const newHand = [...s.player.hand];
            const isEnergy = card.type === 'Energy';
            const isMember = card.stage !== undefined;
            const isTrainer = card.type === 'Item' || card.type === 'Supporter' || card.type === 'Stadium';

            if(!isEnergy && !isMember && !isTrainer) {
                alert("Kartu tidak valid!");
                return s;
            }

            if(isTrainer) {
                let newPlayer = { ...s.player, hand: newHand };
                let newState = { ...s };

                if (card.id === 'item-lightstick') {
                    if (targetZone === 'none') { alert("Pilih member untuk di-heal!"); return s; }
                    let targetMember = targetZone === 'active' ? newPlayer.active : newPlayer.bench[benchIndex];
                    if (!targetMember) { alert("Target kosong!"); return s; }
                    if (!targetMember.damage || targetMember.damage === 0) { alert("Target HP penuh!"); return s; }
                    targetMember = { ...targetMember, damage: Math.max(0, targetMember.damage - 20) };
                    if (targetZone === 'active') newPlayer.active = targetMember;
                    else {
                        newPlayer.bench = [...newPlayer.bench];
                        newPlayer.bench[benchIndex] = targetMember;
                    }
                } else if (card.id === 'sup-melody') {
                    if (newPlayer.deck.length < 2) { alert("Deck tidak cukup!"); return s; }
                    const card1 = newPlayer.deck.shift();
                    const card2 = newPlayer.deck.shift();
                    newHand.push(card1, card2);
                } else if (card.id === 'sup-shani') {
                    newState.retreatDiscount = (newState.retreatDiscount || 0) + 2;
                    alert("Biaya mundur berkurang 2 di giliran ini!");
                } else if (card.id === 'sup-jabieb') {
                    newState.revealAiHand = true;
                    alert("Tangan lawan terbuka di giliran ini!");
                } else if (card.id === 'stad-theater') {
                    const top3 = newPlayer.deck.slice(0, 3).map(c => c.name).join(", ");
                    alert("3 Kartu teratas deck Anda: " + top3);
                }

                newHand.splice(cardIndex, 1);
                newPlayer.discard = [...newPlayer.discard, card];
                return { ...newState, player: newPlayer };
            }

            if(isEnergy) {
                if(s.energyAttachedThisTurn) {
                    alert("Maksimal pasang 1 Energi per giliran!");
                    return s;
                }
                
                let newPlayer = { ...s.player, hand: newHand };
                
                if(targetZone === 'active' && s.player.active) {
                    newPlayer.active = { ...s.player.active, energies: [...(s.player.active.energies || []), card] };
                } else if(targetZone === 'bench' && s.player.bench[benchIndex]) {
                    const newBench = [...s.player.bench];
                    newBench[benchIndex] = { ...newBench[benchIndex], energies: [...(newBench[benchIndex].energies || []), card] };
                    newPlayer.bench = newBench;
                } else {
                    alert("Target tidak valid!");
                    return s;
                }
                
                newHand.splice(cardIndex, 1);
                return { ...s, player: newPlayer, energyAttachedThisTurn: true };
            }

            if(isMember) {
                if(card.stage === 1) {
                    let targetMember = targetZone === 'active' ? s.player.active : s.player.bench[benchIndex];
                    if(targetMember && targetMember.name === card.name && targetMember.stage === 0) {
                        newHand.splice(cardIndex, 1);
                        const evolvedCard = { ...card, energies: targetMember.energies || [], damage: targetMember.damage || 0 };
                        
                        let newPlayer = { ...s.player, hand: newHand };
                        if(targetZone === 'active') newPlayer.active = evolvedCard;
                        else {
                            const newBench = [...s.player.bench];
                            newBench[benchIndex] = evolvedCard;
                            newPlayer.bench = newBench;
                        }
                        return { ...s, player: newPlayer };
                    } else {
                        alert("Hanya bisa berevolusi di atas member Basic dengan nama sama!");
                        return s;
                    }
                }

                if(card.stage === 0) {
                    let newPlayer = { ...s.player, hand: newHand };
                    if(targetZone === 'active' && !s.player.active) {
                        newPlayer.active = { ...card, damage: 0, energies: [] };
                    } else if(targetZone === 'bench' && !s.player.bench[benchIndex]) {
                        const newBench = [...s.player.bench];
                        newBench[benchIndex] = { ...card, damage: 0, energies: [] };
                        newPlayer.bench = newBench;
                    } else {
                        alert("Slot sudah terisi!");
                        return s;
                    }
                    newHand.splice(cardIndex, 1);
                    return { ...s, player: newPlayer };
                }
            }
            return s;
        });
    };

    const retreatCard = (benchIndex) => {
        if(gameState.turn !== 'player' || gameState.phase !== 'main') return;
        setGameState(s => {
            const active = s.player.active;
            const benchTarget = s.player.bench[benchIndex];
            if(!active) return s;
            if(!benchTarget) { alert("Pilih member bench untuk ditukar!"); return s; }
            
            const cost = Math.max(0, (active.retreatCost || 1) - (s.retreatDiscount || 0));
            if((active.energies?.length || 0) < cost) {
                alert(`Butuh ${cost} Energy untuk mundur!`);
                return s;
            }

            let newEnergies = [...(active.energies || [])];
            let discardedEnergies = newEnergies.splice(0, cost);
            
            let newActive = { ...active, energies: newEnergies };
            
            let newPlayer = { ...s.player };
            newPlayer.discard = [...newPlayer.discard, ...discardedEnergies];
            newPlayer.active = benchTarget;
            newPlayer.bench = [...newPlayer.bench];
            newPlayer.bench[benchIndex] = newActive;
            
            return { ...s, player: newPlayer };
        });
    };

    // AI Logic Loop
    useEffect(() => {
        if(gameState.turn === 'ai' && gameState.phase === 'main') {
            const actTimer = setTimeout(() => {
                setGameState(s => {
                    if(s.turn !== 'ai') return s;
                    
                    let newAi = { ...s.ai, hand: [...s.ai.hand], bench: [...s.ai.bench] };
                    let hand = newAi.hand;
                    
                    if(!newAi.active) {
                        const bi = hand.findIndex(c => c.stage === 0);
                        if(bi !== -1) { newAi.active = { ...hand[bi], damage: 0, energies: [] }; hand.splice(bi, 1); }
                    }
                    for(let i=0; i<3; i++) {
                        if(!newAi.bench[i]) {
                            const bi = hand.findIndex(c => c.stage === 0);
                            if(bi !== -1) { newAi.bench[i] = { ...hand[bi], damage: 0, energies: [] }; hand.splice(bi, 1); }
                        }
                    }
                    if(newAi.active && !s.energyAttachedThisTurn) {
                        const ei = hand.findIndex(c => c.type === 'Energy');
                        if(ei !== -1) {
                            newAi.active = { ...newAi.active, energies: [...(newAi.active.energies || []), hand[ei]] };
                            hand.splice(ei, 1);
                        }
                    }

                    return { ...s, ai: newAi, energyAttachedThisTurn: true };
                });

                // Auto Attack or Pass
                setTimeout(() => {
                    attack(false);
                }, 1000);
            }, 1000);
            return () => clearTimeout(actTimer);
        }
    }, [gameState.turn, gameState.phase, attack]);

    return {
        playerState: gameState.player, 
        aiState: gameState.ai, 
        turn: gameState.turn, 
        phase: gameState.phase, 
        turnCount: gameState.turnCount,
        revealAiHand: gameState.revealAiHand,
        playCard, 
        retreatCard,
        passTurn, 
        attack,
        resolveCoinflip
    };
}
