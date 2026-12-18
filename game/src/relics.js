// Relics: passive treasures won from bosses and bought in shops. Each one bends a rule of the
// duel, and they stack — a thorns build with Briar Idol and Mirror Charm plays nothing like an
// energy build with Chrono Pearl and Starforge Anvil.
export const RELICS = [
  { id:'ember-heart', name:'Ember Heart', icon:'flame', text:'Burn deals +2 damage.', hook:'burnPlus' },
  { id:'tide-pearl', name:'Tide Pearl', icon:'wave', text:'Draw +1 card each turn.', hook:'drawPlus' },
  { id:'briar-idol', name:'Briar Idol', icon:'leaf', text:'Start battles with 4 Thorns.', hook:'startThorns' },
  { id:'chrono-pearl', name:'Chrono Pearl', icon:'hour', text:'+1 Energy on turn 1.', hook:'firstEnergy' },
  { id:'gilded-scale', name:'Gilded Scale', icon:'gem', text:'Win 40% more gold.', hook:'goldPlus' },
  { id:'mirror-charm', name:'Mirror Charm', icon:'prism', text:'Thorns also grant Block.', hook:'thornBlock' },
  { id:'starforge', name:'Starforge Anvil', icon:'star', text:'Resonance also draws 2.', hook:'resDraw' },
  { id:'phoenix-feather', name:'Phoenix Feather', icon:'phoenix', text:'Revive once at 15 HP.', hook:'revive' },
  { id:'frost-lantern', name:'Frost Lantern', icon:'frost', text:'Chill also weakens by 1.', hook:'chillWeak' },
  { id:'war-drum', name:'War Drum', icon:'gear', text:'First Attack each turn +4.', hook:'firstAttack' },
  { id:'moon-chalice', name:'Moon Chalice', icon:'moon', text:'Heal 4 after each duel.', hook:'healAfter' },
  { id:'void-compass', name:'Void Compass', icon:'orbit', text:'Drafts offer 4 cards.', hook:'draftPlus' },
  { id:'aegis-core', name:'Aegis Core', icon:'shield', text:'Start battles with 10 Block.', hook:'startBlock' },
  { id:'combo-lens', name:'Combo Lens', icon:'echo', text:'Every 4th card: +1 Energy.', hook:'comboEnergy' },
  { id:'blood-ruby', name:'Blood Ruby', icon:'gem', text:'Attacks heal 1 per 8 dmg.', hook:'lifesteal' },
  { id:'endless-hour', name:'Endless Hourglass', icon:'hour', text:'Endless mode: +25% score.', hook:'endlessScore' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
