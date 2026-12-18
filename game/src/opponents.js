// Eight duelists across four realms. Every opponent telegraphs an intent (attack / guard /
// ritual / curse) so the player can read and counter it, and each boss carries a passive rule
// that changes how the duel must be played.
export const REALMS = [
  { name:'Emberfall Coast', tint:'#ff7a3c', sky:['#2a0f1e','#571f16'], motto:'Where the sea learned to burn.' },
  { name:'Tideglass Deep', tint:'#38b6d9', sky:['#061a2e','#0d3a52'], motto:'Bells ring under black water.' },
  { name:'Verdant Hollow', tint:'#5fce6e', sky:['#0a2412','#17452a'], motto:'The forest keeps every promise.' },
  { name:'Astral Spire', tint:'#b07aff', sky:['#170b33','#35205e'], motto:'Stars fall upward here.' },
];
// intent kinds: atk (damage, maybe hits), guard (block), ritual (strength+), curse (weak/vuln on you), drain
export const OPPONENTS = [
  { name:'Cinder Imp', realm:0, hp:42, gold:55, shape:'imp', palette:['#ff8a4d','#7a2408','#ffd9a0'],
    passive:'Sparks: gains 1 Strength when burned.', taunt:'“Warm up, duelist!”',
    moves:[{k:'atk',v:7,label:'Claw Swipe'},{k:'atk',v:5,hits:2,label:'Ember Flurry'},{k:'guard',v:8,label:'Ashen Veil'},{k:'ritual',v:1,label:'Stoke Flames'}] },
  { name:'Magma Matron', realm:0, hp:78, gold:110, boss:true, shape:'matron', palette:['#ff6a3c','#5c1408','#ffe3b3'],
    passive:'Molten Skin: reflects 2 damage per hit taken.', taunt:'“Kneel before the mountain.”',
    moves:[{k:'atk',v:11,label:'Lava Lash'},{k:'guard',v:14,label:'Basalt Shell'},{k:'atk',v:7,hits:2,label:'Cinder Rain'},{k:'curse',v:1,label:'Ashen Curse'},{k:'ritual',v:2,label:'Eruption Rite'}] },
  { name:'Brine Oracle', realm:1, hp:64, gold:80, shape:'oracle', palette:['#4fd2e8','#0d4d6b','#d8fbff'],
    passive:'Foresight: dodges the first Attack each turn.', taunt:'“I have seen your hand.”',
    moves:[{k:'atk',v:9,label:'Tide Spear'},{k:'curse',v:1,label:'Drowning Vision'},{k:'guard',v:12,label:'Glass Bubble'},{k:'atk',v:6,hits:3,label:'Trident Rain'}] },
  { name:'Drowned Cartographer', realm:1, hp:105, gold:150, boss:true, shape:'cartographer', palette:['#38b6d9','#082f47','#bfefff'],
    passive:'Charted Depths: +2 Strength every 3rd turn.', taunt:'“Every road ends underwater.”',
    moves:[{k:'atk',v:13,label:'Abyssal Hook'},{k:'drain',v:8,label:'Siphon Tide'},{k:'guard',v:16,label:'Coral Bastion'},{k:'atk',v:8,hits:2,label:'Twin Maelstrom'},{k:'ritual',v:2,label:'Raise the Deep'}] },
  { name:'Thorn Shepherd', realm:2, hp:88, gold:105, shape:'shepherd', palette:['#6fe07f','#1d5c2e','#e4ffd9'],
    passive:'Bramble Coat: 3 Thorns, always.', taunt:'“The flock is hungry.”',
    moves:[{k:'atk',v:10,label:'Thorn Crook'},{k:'guard',v:13,label:'Hedge Wall'},{k:'atk',v:6,hits:2,label:'Seed Shrapnel'},{k:'ritual',v:1,label:'Grow Stronger'}] },
  { name:'Oldroot, the Hollow King', realm:2, hp:140, gold:200, boss:true, shape:'treant', palette:['#5fce6e','#123d20','#d9ffc9'],
    passive:'Ancient Sap: heals 5 each turn.', taunt:'“I was old before cards.”',
    moves:[{k:'atk',v:15,label:'Root Crush'},{k:'guard',v:18,label:'Bark Aegis'},{k:'atk',v:9,hits:2,label:'Branch Barrage'},{k:'curse',v:1,label:'Spore Cloud'},{k:'ritual',v:2,label:'Deepen Roots'}] },
  { name:'Starless Jester', realm:3, hp:115, gold:140, shape:'jester', palette:['#c49aff','#46257e','#f0e2ff'],
    passive:'Loaded Dice: intent rerolls if you guard fully.', taunt:'“Pick a card, any card!”',
    moves:[{k:'atk',v:12,hits:2,label:'Juggling Knives'},{k:'curse',v:2,label:'Bad Luck'},{k:'guard',v:15,label:'Mirror Trick'},{k:'atk',v:17,label:'Final Punchline'}] },
  { name:'The Gilded Eclipse', realm:3, hp:185, gold:320, boss:true, final:true, shape:'eclipse', palette:['#e8c15a','#3a2a08','#fff3c9'],
    passive:'Umbral Crown: takes 25% less damage while it has Block.', taunt:'“The sun owes me a debt.”',
    moves:[{k:'atk',v:18,label:'Corona Blade'},{k:'guard',v:22,label:'Umbral Aegis'},{k:'atk',v:10,hits:3,label:'Falling Stars'},{k:'drain',v:12,label:'Devour Light'},{k:'ritual',v:3,label:'Totality'}] },
];
export function endlessOpponent(rng, depth) {
  const base = OPPONENTS[Math.floor(rng() * OPPONENTS.length)];
  const scale = 1 + depth * 0.18;
  return { ...base, name: base.name + ' +' + depth, hp: Math.round(base.hp * scale),
    gold: Math.round(base.gold * scale), endless: depth,
    moves: base.moves.map(m => ({ ...m, v: Math.round(m.v * (1 + depth * 0.07)) })) };
}
