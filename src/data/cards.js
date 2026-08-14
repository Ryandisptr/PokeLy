const loveMembers = ["Alya", "Anindya", "Lia", "Lana", "Cathy", "Elin", "Cynthia", "Fiony", "Fritzy", "Gracie", "Lily", "Indah", "Trisha", "Michie", "Nayla"];
const dreamMembers = ["Delynn", "Olla", "Freya", "Ella", "Gendis", "Gita", "Greesel", "Eli", "Lyn", "Marsha", "Nachia", "Oline", "Nala"];
const passionMembers = ["Aralie", "Christy", "Erine", "Oniel", "Danella", "Daisy", "Feni", "Jessi", "Kathrina", "Lulu", "Levi", "Muthe", "Raisha", "Ribka", "Kimmy"];
const traineeGen13 = ["Virgi", "Auwia", "Rilly", "Giaa", "Maira", "Ekin", "Jemima", "Mikaela", "Intan"];
const traineeGen14 = ["Fera", "Carissa", "Bella", "Fahira", "Rara", "Heidi", "Maxine", "Jazzy", "Ralyne", "Sona"];

export const cards = [];

// Helper to generate standard cards
const generateCards = (names, teamName, type) => {
  names.forEach(name => {
    // Basic Form (Train)
    const basicId = `basic-${name.toLowerCase()}`;
    cards.push({
      id: basicId,
      name: `${name}`,
      stage: 0, // Train
      type: type,
      hp: 60,
      retreatCost: 1,
      attackName: "Idol Step",
      attackDamage: 20,
      attackCost: { [type]: 1 },
      evolvesTo: `stage1-${name.toLowerCase()}`
    });
    
    // Evolved Form (Team)
    cards.push({
      id: `stage1-${name.toLowerCase()}`,
      name: `${name}`,
      stage: 1, // Stage 1
      type: type, // Love, Dream, or Passion
      team: teamName,
      hp: 120,
      retreatCost: 2,
      attackName: `${type} Burst`,
      attackDamage: 40,
      attackCost: { [type]: 2 },
      evolvesFrom: basicId
    });
  });
};

generateCards(loveMembers, "Team Love", "Love");
generateCards(dreamMembers, "Team Dream", "Dream");
generateCards(passionMembers, "Team Passion", "Passion");

// Trainees are basic only (no evolution) except meme ones
[...traineeGen13, ...traineeGen14].forEach(name => {
    const basicId = `basic-${name.toLowerCase()}`;
    const card = {
      id: basicId,
      name: `${name}`,
      stage: 0,
      type: "Trainee",
      hp: 70,
      retreatCost: 1,
      attackName: "Fresh Energy",
      attackDamage: 30,
      attackCost: { "Trainee": 1 }
    };
    
    // Special meme evolution for Intan
    if(name === "Intan") {
       card.evolvesTo = `stage1-penguin`;
       cards.push({
          id: `stage1-penguin`,
          name: `Penguin Bogor`,
          stage: 1,
          type: "Trainee",
          hp: 150,
          retreatCost: 3,
          attackName: "Waddle Attack",
          attackDamage: 80,
          attackCost: { "Trainee": 3 },
          evolvesFrom: basicId
       });
    }
    cards.push(card);
});

export const trainerCards = [
    { id: "item-lightstick", name: "Lightstick", type: "Item", effect: "Heal 20 HP from one of your members.", typeSymbol: "Item" },
    { id: "sup-melody", name: "Teh Melody", type: "Supporter", effect: "Draw 2 cards.", typeSymbol: "Supporter" },
    { id: "sup-shani", name: "Ci Shani", type: "Supporter", effect: "Retreat cost is reduced by 2 this turn.", typeSymbol: "Supporter" },
    { id: "sup-jabieb", name: "Jabieb", type: "Supporter", effect: "Reveal opponent's hand.", typeSymbol: "Supporter" },
    { id: "stad-theater", name: "JKT48 Theater", type: "Stadium", effect: "Look at the top 3 cards of your deck.", typeSymbol: "Stadium" }
];

export const energyCards = [
    { id: "energy-love", name: "Love Energy", type: "Energy", provides: "Love" },
    { id: "energy-dream", name: "Dream Energy", type: "Energy", provides: "Dream" },
    { id: "energy-passion", name: "Passion Energy", type: "Energy", provides: "Passion" },
    { id: "energy-trainee", name: "Trainee Energy", type: "Energy", provides: "Trainee" }
];
