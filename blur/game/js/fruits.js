// ============================================================
// SPIRIT POWERS - the nine Fruits of the Spirit (Galatians 5:22-23).
//
// They are not punches. They are the strongest thing in the game.
// You carry KINDNESS from the very start, and each of the eight Blurs
// carries one more: be its friend and its fruit is yours to use.
//
// Good timing fills the SPIRIT battery. When it is full, pick a fruit!
// battlecore.js says what each one does. Here is what it is called,
// who carries it, what it looks like and what it means.
//   does: what it does in a few words, tip: the whole story
//   lesson: the Bible verse in small words (where: look it up together!)
// ============================================================
const FRUITS = {
  love: { name: 'LOVE', does: 'Heals everybody', blur: 'purple', color: '#e5342f', icon: 'love',
    tip: 'Heals the WHOLE team. Worn out friends wake up!', lesson: 'Love even your enemies.', where: 'Matthew 5:44', shout: 'Everybody is healed!' },
  joy: { name: 'JOY', does: 'All stars full', blur: 'kichu', color: '#ffb300', icon: 'joy', light: true,
    tip: 'Fills up ALL your stars. Now use your biggest move!', lesson: 'Joy from God makes you strong.', where: 'Nehemiah 8:10', shout: 'All your stars are full!' },
  peace: { name: 'PEACE', does: 'It skips 2 turns', blur: 'bichu', color: '#1f7bff', icon: 'peace',
    tip: 'The storm stops. It skips its next 2 turns.', lesson: 'Jesus told the storm to be still, and it was.', where: 'Mark 4:39', shout: 'It skips 2 turns!' },
  patience: { name: 'PATIENCE', does: 'Wait, then hit x3', blur: 'glider', color: '#7450f0', icon: 'patience',
    tip: 'Wait this turn. Nothing can hurt you. Your next move hits x3!', lesson: 'Wait for God, and you will fly like an eagle.', where: 'Isaiah 40:31', shout: 'Your next move hits x3!' },
  kindness: { name: 'KINDNESS', does: '+3 trust', blur: null, color: '#0fae95', icon: 'kindness',
    tip: '+3 trust, just like that. Great for making friends!', lesson: 'Be kind, the way God is kind to you.', where: 'Ephesians 4:32', shout: '+3 trust!' },
  goodness: { name: 'GOODNESS', does: 'Blast of light', blur: 'shadowmouse', color: '#ffe27a', icon: 'goodness', light: true,
    tip: 'A blast of light! Breaks shields and stops a BIG HIT.', lesson: 'Do not let evil win. Beat it by doing good.', where: 'Romans 12:21', shout: 'The dark has to go!' },
  faithfulness: { name: 'FAITHFULNESS', does: 'Nobody stays down', blur: 'clif', color: '#5b7da6', icon: 'faithfulness',
    tip: 'Blocks the next hit. And if a friend falls, it gets right back up!', lesson: 'Stand strong. Be brave. Never give up on a friend.', where: '1 Corinthians 16:13', shout: 'Nobody stays down!' },
  gentleness: { name: 'GENTLENESS', does: 'Its hits get weak', blur: 'chu', color: '#2f9e57', icon: 'gentleness',
    tip: 'It calms down. Its hits are weaker for the whole battle.', lesson: 'A gentle answer puts out the fire of anger.', where: 'Proverbs 15:1', shout: 'Its hits are weaker now!' },
  selfcontrol: { name: 'SELF-CONTROL', does: 'Slow-motion rings', short: 'CONTROL', blur: 'zip', color: '#f2600c', icon: 'selfcontrol',
    tip: 'Time slows down! The rings are easy to hit for 2 turns.', lesson: 'The strongest one is the one in charge of himself.', where: 'Proverbs 16:32', shout: 'Time slows down!' },
};
const FRUIT_ORDER = Object.keys(FRUITS);                 // the same order as in the Bible

// whose fruits do you carry? (you + every Blur you made friends with)
const hasFruit = f => !FRUITS[f].blur || !!G.befriended[FRUITS[f].blur];
const myFruits = () => FRUIT_ORDER.filter(hasFruit);
const fruitOf = blur => FRUIT_ORDER.find(f => FRUITS[f].blur === blur);
