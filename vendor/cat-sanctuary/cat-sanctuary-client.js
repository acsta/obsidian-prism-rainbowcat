// Obsidian Prism — Channel 8 Multi-Cat Sanctuary Client Runtime
// 4 Kawaii Q-style pixel-art cats on a single unified px: 1.5 Retina grid (0 Mixels, 100% closed contours):
// - pusheen (Round Silver Mochi Tabby, 24x23 -> 36x35px): plump dome loaf, happy biscuit kneading, soft pastel yawn, Q-squish
// - ginger  (Tiny Apricot Kitten,      20x21 -> 30x32px): baby round head, white socks, bouncy 4-beat hop, butterfly wiggle+pounce
// - calico  (Fluffy Cream Calico,      24x23 -> 36x35px): clean 3-patch coat, pure white face, heterochromia glint, paw-groom, bow-stretch
// - ragdoll (Soft Cream-Latte Ragdoll, 24x24 -> 36x36px): plush 2-3px paws, clean ivory blaze, vivid sky-blue eyes, coral bow, gentle post-pat
// Preserves: dark-theme 1px halo, 0Hz blur/hidden/peek pause, full VRAM reclaim, 13-signal semantics, __agPrismCatRimState.

(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const PX = 1.5;
  const PAD_X = 1;
  const HEADROOM_ROWS = 8; // 12px top transparent headroom for floating symbols
  const IDLE_NAP_AFTER_MS = 30000;
  const DARK_HALO_COLOR = 'rgba(216, 212, 248, 0.46)';

  function normPose(lines, cols, rows) {
    const out = [];
    const padTop = Math.max(0, rows - lines.length);
    const blank = '.'.repeat(cols);
    for (let i = 0; i < padTop; i++) out.push(blank);
    for (let i = 0; i < lines.length && out.length < rows; i++) {
      const s = lines[i];
      out.push(s.length >= cols ? s.slice(0, cols) : s + '.'.repeat(cols - s.length));
    }
    while (out.length < rows) out.push(blank);
    return out;
  }

  function buildPoseMap(cols, rows, rawDict) {
    const map = Object.create(null);
    for (const [k, lines] of Object.entries(rawDict)) {
      map[k] = normPose(lines, cols, rows);
    }
    return map;
  }

  // ── 1. PUSHEEN: Plump Round Silver-Grey Mochi Tabby (22x15 body -> 24x23 = 36x35px) ──
  const PUSHEEN_POSES = buildPoseMap(22, 15, {
    standA: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.........',
      '.O###s#s#s###O....OO..',
      'O#############O..O#sO.',
      'O##o###o###o##O.O##sO.',
      'O#p####w####p#OO#s##O.',
      'O###bbbbbb##s###s##O..',
      'O##bbbbbbbb#s#####O...',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    standB: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.........',
      '.O###s#s#s###O........',
      'O#############O...OO..',
      'O##o###o###o##O..O#sO.',
      'O#p####w####p#O.O##sO.',
      'O###bbbbbb##s##OO#s#O.',
      'O##bbbbbbbb#s#####OO..',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    blink: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.........',
      '.O###s#s#s###O....OO..',
      'O#############O..O#sO.',
      'O#oo###o###oo#O.O##sO.',
      'O#p####w####p#OO#s##O.',
      'O###bbbbbb##s###s##O..',
      'O##bbbbbbbb#s#####O...',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    earL: [
      '..........OO..........',
      '..OOO....O##O.........',
      '.O###OOOOO##O.........',
      '.O###s#s#s###O....OO..',
      'O#############O..O#sO.',
      'O##o###o###o##O.O##sO.',
      'O#p####w####p#OO#s##O.',
      'O###bbbbbb##s###s##O..',
      'O##bbbbbbbb#s#####O...',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    walk1: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.........',
      '.O###s#s#s###O...OO...',
      'O#############O.O#sO..',
      'O##o###o###o##O.O##sO.',
      'O#p####w####p#OO#s##O.',
      'O###bbbbbb##s###s##O..',
      'O##bbbbbbbb#s#####O...',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '.O#wOO######OO#wO.....',
      '.OwwO.OOOOOO.OwwO.....',
      '..OO..........OO......',
    ],
    walk2: [
      '......................',
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.....OO..',
      '.O###s#s#s###O...O#sO.',
      'O#############O.O##sO.',
      'O##o###o###o##OO#s##O.',
      'O#p####w####p###s##O..',
      'O###bbbbbb##s#####O...',
      'O##bbbbbbbb#s#####O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..OOO#wOOOOO#wOOO.....',
      '....OwwO...OwwO.......',
      '.....OO.....OO........',
    ],
    sitA: [
      '....OO.....OO.........',
      '...O##O...O##O........',
      '...O##OOOOO##O........',
      '..O###s#s#s###O.......',
      '.O#############O..OO..',
      '.O##o###o###o##O.O#sO.',
      '.O#p####w####p#O.O##sO',
      'O###bbbbbbbb###OO#s#O.',
      'O##bbbbbbbbbb##s###O..',
      'O##bbbbbbbbbb##s###O..',
      'O##bbbbbbbbbb#####O...',
      'O###bbbbbbbb######O...',
      'O###ww#bb#ww#####O....',
      '.O##wwObbOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    sitB: [
      '....OO.....OO.........',
      '...O##O...O##O........',
      '...O##OOOOO##O........',
      '..O###s#s#s###O.......',
      '.O#############O......',
      '.O##o###o###o##O..OO..',
      '.O#p####w####p#O.O#sO.',
      'O###bbbbbbbb###O.O##sO',
      'O##bbbbbbbbbb##sO#s#O.',
      'O##bbbbbbbbbb##s###O..',
      'O##bbbbbbbbbb#####O...',
      'O###bbbbbbbb######O...',
      'O###ww#bb#ww#####O....',
      '.O##wwObbOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    loaf1: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##OO........',
      '.O###s#s#s####OO......',
      'O###############O.....',
      'O#oo###o###oo##s#O.OO.',
      'O#p####w####p##s#OO#sO',
      'O###bbbbbbbb######s#O.',
      'O##bbbbbbbbbb######O..',
      '.O#bbbbbbbbbb#####O...',
      '..OOOOOOOOOOOOOOOO....',
    ],
    loaf2: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##OO........',
      '.O###s#s#s####OO......',
      'O###############O.....',
      'O#oo###o###oo##s#O....',
      'O#p####w####p##s#O.OO.',
      'O###bbbbbbbb######O#sO',
      'O##bbbbbbbbbb#####s#O.',
      '.O#bbbbbbbbbb#####OO..',
      '..OOOOOOOOOOOOOOOO....',
    ],
    knead1: [
      '....OO.....OO.........',
      '...O##O...O##O........',
      '...O##OOOOO##O........',
      '..O###s#s#s###O.......',
      '.O###o#####o###O..OO..',
      '.O##o#o###o#o##O.O#sO.',
      '.O#p####w####p#O.O##sO',
      'O###bbbbbbbb###OO#s#O.',
      'O##bbbbbbbbbb##s###O..',
      'O##bbbbbbbbbb##s###O..',
      'O##bbwwbbbbbb#####O...',
      'O##OwwwO#bbww####O....',
      'O###OOO##OwwwO##O.....',
      '.O#######OOOO##O......',
      '..OOOOOOOOOOOOO.......',
    ],
    knead2: [
      '....OO.....OO.........',
      '...O##O...O##O........',
      '...O##OOOOO##O........',
      '..O###s#s#s###O.......',
      '.O###o#####o###O......',
      '.O##o#o###o#o##O..OO..',
      '.O#p####w####p#O.O#sO.',
      'O###bbbbbbbb###O.O##sO',
      'O##bbbbbbbbbb##sO#s#O.',
      'O##bbbbbbbbbb##s###O..',
      'O##bbbbbbwwbb#####O...',
      'O##wwbb#OwwwO####O....',
      'O#OwwwO##OOO####O.....',
      '.O#OOO#########O......',
      '..OOOOOOOOOOOOO.......',
    ],
    yawn1: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.........',
      '.O###s#s#s###O....OO..',
      'O#oo#######oo#O..O#sO.',
      'O#p####uu####pO.O##sO.',
      'O######uu#####OO#s##O.',
      'O###bbbbbb##s###s##O..',
      'O##bbbbbbbb#s#####O...',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    yawn2: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.........',
      '.O###s#s#s###O....OO..',
      'O#oo#######oo#O..O#sO.',
      'O#p####u#####pO.O##sO.',
      'O#####bbbb####OO#s##O.',
      'O###bbbbbb##s###s##O..',
      'O##bbbbbbbb#s#####O...',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    squish: [
      '...OO......OO.........',
      '..O##O....O##O........',
      '..O##OOOOOO##O........',
      '.O####s#s#s###OO..OO..',
      'O###o######o####OO#sO.',
      'O##o#o#o##o#o###O##sO.',
      'O#pp###w####pp##O#s#O.',
      'O###bbbbbbbb##s###sO..',
      'O##bbbbbbbbbb#s####O..',
      'O###bbbbbbbb######O...',
      '.O#ww#bbbbbb#ww##O....',
      '..OOwwOOOOOOwwOOO.....',
      '....OO......OO........',
    ],
    happy: [
      '...OO.....OO..........',
      '..O##O...O##O....OO...',
      '..O##OOOOO##O...O#sO..',
      '.O###s#s#s###O..O##sO.',
      'O###o#####o###O.O#s#O.',
      'O##o#o###o#o##OO#s##O.',
      'O#pp###w####pp##s##O..',
      'O###bbbbbb##s#####O...',
      'O##bbbbbbbb#s#####O...',
      'O##bbbbbbbb#######O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    eat1: [
      '...OO.....OO..........',
      '..O##O...O##O....OO...',
      '..O##OOOOO##O...O#sO..',
      '.O###s#s#s###O..O##sO.',
      'O#############OO#s##O.',
      'O#oo###o###oo###s##O..',
      'O#p####w####p#s###O...',
      'O###bbbbbb###s####O...',
      'O##bbbbbbbb#######O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    eat2: [
      '......................',
      '...OO.....OO.....OO...',
      '..O##O...O##O...O#sO..',
      '..O##OOOOO##O...O##sO.',
      '.O###s#s#s###O.O#s##O.',
      'O#############OO#s#O..',
      'O#oo###o###oo##s##O...',
      'O#p####w####p#####O...',
      'O###bbbbbb########O...',
      '.O##bbbbbb#######O....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    sleep1: [
      '...OO.....OO..........',
      '..O##O...O##OO........',
      '..O##OOOOO####OO......',
      '.O###s#s#s###s##O.....',
      'O#############s##O.OO.',
      'O#oo###o###oo####OO#sO',
      'O#p####w####p#####s#O.',
      'O###bbbbbbbbbb####OO..',
      '.O##bbbbbbbbbb###O....',
      '..OOOOOOOOOOOOOOO.....',
    ],
    sleep2: [
      '......................',
      '...OO.....OO..........',
      '..O##O...O##OO........',
      '..O##OOOOO####OO......',
      '.O###s#s#s###s##O.....',
      'O#############s##O.OO.',
      'O#oo###o###oo####OO#sO',
      'O#p####w####p#####s#O.',
      'O###bbbbbbbbbb####OO..',
      '.O##bbbbbbbbbb###O....',
      '..OOOOOOOOOOOOOOO.....',
    ],
    wave1: [
      '....OO.....OO.........',
      '...O##O...O##O........',
      '...O##OOOOO##O........',
      '..O###s#s#s###O...OO..',
      '.O#############O.O#sO.',
      '.O##o###o###o##O.O##sO',
      'OO#p####w####p#OO#s#O.',
      'Oww#bbbbbbbb###s###O..',
      'Oww#bbbbbbbb###s###O..',
      '.OO#bbbbbbbbb#####O...',
      '.O##bbbbbbbbb#####O...',
      '.O###bbbbbbb######O...',
      '.O###ww#bb#ww####O....',
      '..O##wwObbOww###O.....',
      '...OOOOOOOOOOOOO......',
    ],
    wave2: [
      '....OO.....OO.........',
      '...O##O...O##O........',
      '...O##OOOOO##O........',
      '..O###s#s#s###O.......',
      'OO#############O..OO..',
      'Oww#o###o###o##O.O#sO.',
      'Owwp####w####p#O.O##sO',
      '.OO#bbbbbbbb###OO#s#O.',
      '.O##bbbbbbbb###s###O..',
      '.O##bbbbbbbbb##s###O..',
      '.O##bbbbbbbbb#####O...',
      '.O###bbbbbbb######O...',
      '.O###ww#bb#ww####O....',
      '..O##wwObbOww###O.....',
      '...OOOOOOOOOOOOO......',
    ],
    dangle: [
      '...OO.....OO..........',
      '..O##O...O##O.........',
      '..O##OOOOO##O.........',
      '.O###s#s#s###O........',
      'O#oo###o###oo#O.......',
      'O#p####w####p#O.......',
      '.O###bbbbb###O........',
      '.OwwObbbbbOwwO...OO...',
      '..O##bbbbb##O...O#sO..',
      '..O##bbbbb##O..O##sO..',
      '..O#########OOO#s#O...',
      '...O#wOOO#wOOOO#sO....',
      '...OwwO.OwwO...OO.....',
      '....OO...OO...........',
      '......................',
    ],
  });

  // ── 2. GINGER: Tiny Energetic Apricot Kitten (18x13 body -> 20x21 = 30x32px) ──
  const GINGER_POSES = buildPoseMap(18, 13, {
    standA: [
      '..OO....OO........',
      '.O##O..O##O....OO.',
      '.O#sOOOO#sO...O#sO',
      'O###s##s###O..O##O',
      'O#wo####wo#O..O#sO',
      'O#oo#p##oo#O..O##O',
      '.O#pbbbb#pO...O#sO',
      '..O#bbbb###O.O##O.',
      '..O#bbbb###OO##O..',
      '..O##bbb#####OO...',
      '..O#w#O###O#wO....',
      '..OwwO.OOO.OwwO...',
      '...OO.......OO....',
    ],
    standB: [
      '..OO....OO........',
      '.O##O..O##O...OO..',
      '.O#sOOOO#sO..O#sO.',
      'O###s##s###O..O##O',
      'O#wo####wo#O..O#sO',
      'O#oo#p##oo#O..O##O',
      '.O#pbbbb#pO...O#sO',
      '..O#bbbb###O.O##O.',
      '..O#bbbb###OO##O..',
      '..O##bbb#####OO...',
      '..O#w#O###O#wO....',
      '..OwwO.OOO.OwwO...',
      '...OO.......OO....',
    ],
    blink: [
      '..OO....OO........',
      '.O##O..O##O....OO.',
      '.O#sOOOO#sO...O#sO',
      'O###s##s###O..O##O',
      'O##########O..O#sO',
      'O#oo#p##oo#O..O##O',
      '.O#pbbbb#pO...O#sO',
      '..O#bbbb###O.O##O.',
      '..O#bbbb###OO##O..',
      '..O##bbb#####OO...',
      '..O#w#O###O#wO....',
      '..OwwO.OOO.OwwO...',
      '...OO.......OO....',
    ],
    earL: [
      '........OO........',
      '.OOO...O##O....OO.',
      'O###OOOO#sO...O#sO',
      'O###s##s###O..O##O',
      'O#wo####wo#O..O#sO',
      'O#oo#p##oo#O..O##O',
      '.O#pbbbb#pO...O#sO',
      '..O#bbbb###O.O##O.',
      '..O#bbbb###OO##O..',
      '..O##bbb#####OO...',
      '..O#w#O###O#wO....',
      '..OwwO.OOO.OwwO...',
      '...OO.......OO....',
    ],
    walk1: [
      '..OO....OO........',
      '.O##O..O##O...OO..',
      '.O#sOOOO#sO..O#sO.',
      'O###s##s###O..O##O',
      'O#wo####wo#O..O#sO',
      'O#oo#p##oo#O..O##O',
      '.O#pbbbb#pO..O##O.',
      '..O#bbbb###OO##O..',
      '..O##bbb######O...',
      '.O#wOO####OO#wO...',
      '.OwwO.OOOO.OwwO...',
      '..OO........OO....',
      '..................',
    ],
    walk2: [
      '..................',
      '..OO....OO.....OO.',
      '.O##O..O##O...O#sO',
      '.O#sOOOO#sO...O##O',
      'O###s##s###O..O#sO',
      'O#wo####wo#O..O##O',
      'O#oo#p##oo#O.O##O.',
      '.O#pbbbb#pOO.O#sO.',
      '..O#bbbb###OO##O..',
      '..O##bbb######O...',
      '..OO#wOOOO#wOO....',
      '...OwwO..OwwO.....',
      '....OO....OO......',
    ],
    sitA: [
      '...OO....OO.......',
      '..O##O..O##O......',
      '..O#sOOOO#sO...OO.',
      '.O###s##s###O.O#sO',
      '.O#wo####wo#O.O##O',
      '.O#oo#p##oo#O.O#sO',
      '..O#pbbbb#pO..O##O',
      '..O#bbbbbb##OO##O.',
      '..O#bbbbbb#####O..',
      '..O##bbbb#####O...',
      '..O#ww#ww#####O...',
      '..O#wwOwwO###O....',
      '...OOOOOOOOOO.....',
    ],
    sitB: [
      '...OO....OO.......',
      '..O##O..O##O......',
      '..O#sOOOO#sO..OO..',
      '.O###s##s###OO#sO.',
      '.O#wo####wo#O.O##O',
      '.O#oo#p##oo#O.O#sO',
      '..O#pbbbb#pO..O##O',
      '..O#bbbbbb##OO##O.',
      '..O#bbbbbb#####O..',
      '..O##bbbb#####O...',
      '..O#ww#ww#####O...',
      '..O#wwOwwO###O....',
      '...OOOOOOOOOO.....',
    ],
    wiggle1: [
      '..............OO..',
      '.............O#sO.',
      '..OO....OO...O##O.',
      '.O##O..O##O..O#sO.',
      '.O#sOOOO#sO.O##O..',
      'O###s##s###OO#sO..',
      'O#wo####wo####O...',
      'O#oo#p##oo####O...',
      '.O#pbbbb#p####O...',
      'OwwObbbb#####O....',
      'OOO.OOOOO#w##O....',
      '.........OwwO.....',
      '..........OO......',
    ],
    wiggle2: [
      '...............OO.',
      '..............O#sO',
      '..OO....OO....O##O',
      '.O##O..O##O..O#sO.',
      '.O#sOOOO#sO..O##O.',
      'O###s##s###OO#sO..',
      'O#wo####wo####O...',
      'O#oo#p##oo####O...',
      '.O#pbbbb#p####O...',
      'OwwObbbb#####O....',
      'OOO.OOOOO#w##O....',
      '.........OwwO.....',
      '..........OO......',
    ],
    pounce: [
      '..OO....OO........',
      '.O##O..O##O....OO.',
      '.O#sOOOO#sO...O#sO',
      'O###s##s###O..O##O',
      'O#wo####wo#O.O#sO.',
      'O#oo#p##oo#OO##O..',
      'Oww#bbbb######O...',
      'OOO#bbbb#####O....',
      '..O#####O#w##O....',
      '...OOOOO.OwwO.....',
      '..........OO......',
      '..................',
    ],
    happy: [
      '..OO....OO.....OO.',
      '.O##O..O##O...O#sO',
      '.O#sOOOO#sO...O##O',
      'O###s##s###O..O#sO',
      'O##o####o##O..O##O',
      'O#o#o##o#o#O..O#sO',
      '.O#pbbpbbpO..O##O.',
      '..O#bbbb###OO##O..',
      '..O##bbb#####OO...',
      '..O#w#O###O#wO....',
      '..OwwO.OOO.OwwO...',
      '...OO.......OO....',
    ],
    eat1: [
      '..OO....OO........',
      '.O##O..O##O...OO..',
      '.O#sOOOO#sO..O#sO.',
      'O###s##s###O.O##O.',
      'O#oo#p##oo#OO#sO..',
      'O#pbbbb#p###s#O...',
      '.O#bbbb######O....',
      '..O##bbb#####O....',
      '..O#w#O###O#wO....',
      '..OwwO.OOO.OwwO...',
      '...OO.......OO....',
    ],
    eat2: [
      '..................',
      '..OO....OO....OO..',
      '.O##O..O##O..O#sO.',
      '.O#sOOOO#sO..O##O.',
      'O###s##s###OO#sO..',
      'O#oo#p##oo###sO...',
      'O#pbbbb#p####O....',
      '.O#bbbb#####O.....',
      '..O#w#O###O#wO....',
      '..OwwO.OOO.OwwO...',
      '...OO.......OO....',
    ],
    sleep1: [
      '..OO....OO........',
      '.O##O..O##OO......',
      '.O#sOOOO#s##OO....',
      'O###s##s###s##O...',
      'O#oo#p##oo####OO..',
      'O#pbbbbbbb###O#sO.',
      'O##bbbbbbb##O##O..',
      '.O##bbbbbb##OOO...',
      '..OOOOOOOOOO......',
    ],
    sleep2: [
      '..................',
      '..OO....OO........',
      '.O##O..O##OO......',
      '.O#sOOOO#s##OO....',
      'O###s##s###s##O...',
      'O#oo#p##oo####OO..',
      'O#pbbbbbbb###O#sO.',
      'O##bbbbbbb##O##O..',
      '.O##bbbbbb##OOO...',
      '..OOOOOOOOOO......',
    ],
    wave1: [
      '...OO....OO.......',
      '..O##O..O##O...OO.',
      '..O#sOOOO#sO..O#sO',
      '.O###s##s###O.O##O',
      '.O#wo####wo#O.O#sO',
      '.O#oo#p##oo#O.O##O',
      'OO#pbbbb#p#O.O##O.',
      'Owwbbbbbb##OO##O..',
      '.OObbbbbb#####O...',
      '..O##bbbb#####O...',
      '..O#ww#ww####O....',
      '...OOOOOOOOOO.....',
    ],
    wave2: [
      '...OO....OO.......',
      '..O##O..O##O..OO..',
      '..O#sOOOO#sO.O#sO.',
      '.O###s##s###OO##O.',
      'OO#wo####wo#O.O#sO',
      'Oww#oo#p##ooOO##O.',
      '.OO#pbbbb#pOO##O..',
      '..O#bbbbbb####O...',
      '..O##bbbb#####O...',
      '..O#ww#ww####O....',
      '...OOOOOOOOOO.....',
    ],
    dangle: [
      '..OO....OO........',
      '.O##O..O##O.......',
      '.O#sOOOO#sO.......',
      'O###s##s###O......',
      'O#oo####oo#O......',
      'O#p#bbbb#p#O......',
      '.O#ObbbbO#O..OO...',
      '.OwwObbOwwO.O#sO..',
      '..O#bbbb#OOO#sO...',
      '..O######OO##O....',
      '...OwwOwwOOOO.....',
      '....OO.OO.........',
      '..................',
    ],
  });

  // ── 3. CALICO: Fluffy Cream Calico — Clean 3-Patch Coat, Pure White Face, Big Plume Tail (22x15 -> 36x35px) ──
  const CALICO_POSES = buildPoseMap(22, 15, {
    standA: [
      '...OO....OO.....OOO...',
      '..OaaO..OkkO...OaaaO..',
      '..OaaOOOOkkO..Oaa##kO.',
      '.Oaa#####kk#O.O#kkk#O.',
      '.Oa##o###o##O.O##aa#O.',
      'O#p##L#p#R#pO.O#aa##O.',
      'O#wwwwwwwww#OO###k##O.',
      'O##wwwwwww##kk###k#O..',
      'O##wwwwwww#kkk###OO...',
      'O###wwwww##kk##a#O....',
      '.O##wwwww####aaaO.....',
      '.O###www#####aaO......',
      '..O#w#O####O#wO.......',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    standB: [
      '...OO....OO......OOO..',
      '..OaaO..OkkO....OaaaO.',
      '..OaaOOOOkkO...Oaa##kO',
      '.Oaa#####kk#O..O#kkk#O',
      '.Oa##o###o##O.O##aa#O.',
      'O#p##L#p#R#pO.O#aa##O.',
      'O#wwwwwwwww#OO###k##O.',
      'O##wwwwwww##kk###k#O..',
      'O##wwwwwww#kkk###OO...',
      'O###wwwww##kk##a#O....',
      '.O##wwwww####aaaO.....',
      '.O###www#####aaO......',
      '..O#w#O####O#wO.......',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    blink: [
      '...OO....OO.....OOO...',
      '..OaaO..OkkO...OaaaO..',
      '..OaaOOOOkkO..Oaa##kO.',
      '.Oaa#####kk#O.O#kkk#O.',
      '.Oa#oo###oo#O.O##aa#O.',
      'O#p####p###pO.O#aa##O.',
      'O#wwwwwwwww#OO###k##O.',
      'O##wwwwwww##kk###k#O..',
      'O##wwwwwww#kkk###OO...',
      'O###wwwww##kk##a#O....',
      '.O##wwwww####aaaO.....',
      '.O###www#####aaO......',
      '..O#w#O####O#wO.......',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    earL: [
      '.........OO.....OOO...',
      '..OOO...OkkO...OaaaO..',
      '.OaaaOOOOkkO..Oaa##kO.',
      '.Oaa#####kk#O.O#kkk#O.',
      '.Oa##o###o##O.O##aa#O.',
      'O#p##L#p#R#pO.O#aa##O.',
      'O#wwwwwwwww#OO###k##O.',
      'O##wwwwwww##kk###k#O..',
      'O##wwwwwww#kkk###OO...',
      'O###wwwww##kk##a#O....',
      '.O##wwwww####aaaO.....',
      '.O###www#####aaO......',
      '..O#w#O####O#wO.......',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    walk1: [
      '...OO....OO.....OOO...',
      '..OaaO..OkkO...OaaaO..',
      '..OaaOOOOkkO..Oaa##kO.',
      '.Oaa#####kk#O.O#kkk#O.',
      '.Oa##o###o##O.O##aa#O.',
      'O#p##L#p#R#pO.O#aa##O.',
      'O#wwwwwwwww#OO###k##O.',
      'O##wwwwwww##kk###k#O..',
      'O##wwwwwww#kkk###OO...',
      'O###wwwww##kk##a#O....',
      '.O##wwwww####aaaO.....',
      '.O###www#####aaO......',
      '.O#wOO#####OO#wO......',
      '.OwwO.OOOOO.OwwO......',
      '..OO.........OO.......',
    ],
    walk2: [
      '......................',
      '...OO....OO......OOO..',
      '..OaaO..OkkO....OaaaO.',
      '..OaaOOOOkkO...Oaa##kO',
      '.Oaa#####kk#O..O#kkk#O',
      '.Oa##o###o##O.O##aa#O.',
      'O#p##L#p#R#pO.O#aa##O.',
      'O#wwwwwwwww#OO###k##O.',
      'O##wwwwwww##kk###k#O..',
      'O##wwwwwww#kkk###OO...',
      '.O##wwwww##kk##a#O....',
      '.O###www#####aaaO.....',
      '..OOO#wOOOO#wOOO......',
      '....OwwO..OwwO........',
      '.....OO....OO.........',
    ],
    sitA: [
      '....OO....OO..........',
      '...OaaO..OkkO....OOO..',
      '...OaaOOOOkkO...OaaaO.',
      '..Oaa#####kk#O.Oaa##kO',
      '..Oa##o###o##O.O#kkk#O',
      '.O#p##L#p#R#pO.O##aa#O',
      '.O#wwwwwwwww#OO##aa#O.',
      'O##wwwwwwwww##O###k#O.',
      'O##wwwwwwwww#kk##k#O..',
      'O##wwwwwwwww#kkk##O...',
      'O###wwwwwww##kk#a#O...',
      'O###wwwwwww###aaaO....',
      'O###ww#ww#ww##aaO.....',
      '.O##wwOwwOww###O......',
      '..OOOOOOOOOOOOO.......',
    ],
    sitB: [
      '....OO....OO..........',
      '...OaaO..OkkO.....OOO.',
      '...OaaOOOOkkO....OaaaO',
      '..Oaa#####kk#O..Oaa#kO',
      '..Oa##o###o##O..O#kk#O',
      '.O#p##L#p#R#pO.O##aa#O',
      '.O#wwwwwwwww#O.O#aa##O',
      'O##wwwwwwwww##OO##k#O.',
      'O##wwwwwwwww#kk##k#O..',
      'O##wwwwwwwww#kkk##O...',
      'O###wwwwwww##kk#a#O...',
      'O###wwwwwww###aaaO....',
      'O###ww#ww#ww##aaO.....',
      '.O##wwOwwOww###O......',
      '..OOOOOOOOOOOOO.......',
    ],
    groom1: [
      '....OO....OO..........',
      '...OaaO..OkkO....OOO..',
      '...OaaOOOOkkO...OaaaO.',
      '..Oaa#####kk#O.Oaa##kO',
      '..Oa#o#####o#O.O#kkk#O',
      '.O##o#o#p#o#oO.O##aa#O',
      'OO#p#wwwwwww#OO##aa#O.',
      'Oww#wwwwwwww##O###k#O.',
      'Oww#wwwwwwww#kk##k#O..',
      '.OO#wwwwwwww#kkk##O...',
      '.O##wwwwwww##kk#a#O...',
      '.O###wwwww####aaaO....',
      '.O###ww#ww#ww#aaO.....',
      '..O##wwOwwOww##O......',
      '...OOOOOOOOOOOO.......',
    ],
    groom2: [
      '....OO....OO..........',
      '...OaaO..OkkO.....OOO.',
      '...OaaOOOOkkO....OaaaO',
      '..Oaa#####kk#O..Oaa#kO',
      '.OOa#o#####o#O..O#kk#O',
      'Oww#o#o#p#o#oO.O##aa#O',
      'Owwp#wwwwwww#O.O#aa##O',
      '.OO#wwwwwwww##OO##k#O.',
      'O##wwwwwwwww#kk##k#O..',
      'O##wwwwwwwww#kkk##O...',
      'O###wwwwwww##kk#a#O...',
      'O###wwwwwww###aaaO....',
      'O###ww#ww#ww##aaO.....',
      '.O##wwOwwOww###O......',
      '..OOOOOOOOOOOOO.......',
    ],
    stretch1: [
      '..............OOO.....',
      '.............OaaaO....',
      '............Oaa##kO...',
      '...OO....OO.O#kkk#O...',
      '..OaaO..OkkOO##aa#O...',
      '..OaaOOOOkk##aa###O...',
      '.Oaa#####kk###kk##O...',
      '.Oa##o###o####kkk#O...',
      'O#p##L#p#R#p###kk#O...',
      'O#wwwwwwwww###aaaO....',
      '.O##wwwwwww###aaO.....',
      '..O#w#O####O#w#wO.....',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    stretch2: [
      '...............OOO....',
      '..............OaaaO...',
      '.............Oaa##kO..',
      '.............O#kkk#O..',
      '............O##aa##O..',
      '...OO....OO.O#aa###O..',
      '..OaaO..OkkOO##kkk#O..',
      '..OaaOOOOkk###kkkk#O..',
      '.Oaa#####kk###kk#aaO..',
      '.Oa#oo###oo###k#aaaO..',
      'O#p####p###p###aaa#O..',
      'Owwww#wwwwwww##O#w#O..',
      '.OOOO#wwwwww###OwwO...',
      '.....OOOOOOOOOO.OO....',
    ],
    happy: [
      '...OO....OO.....OOO...',
      '..OaaO..OkkO...OaaaO..',
      '..OaaOOOOkkO..Oaa##kO.',
      '.Oaa#####kk#O.O#kkk#O.',
      '.Oa##o###o##O.O##aa#O.',
      'O#p#o#o#o#o#O.O#aa##O.',
      'O#wwwwwwwww#OO###k##O.',
      'O##wwwwwww##kk###k#O..',
      'O##wwwwwww#kkk###OO...',
      'O###wwwww##kk##a#O....',
      '.O##wwwww####aaaO.....',
      '.O###www#####aaO......',
      '..O#w#O####O#wO.......',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    eat1: [
      '...OO....OO......OOO..',
      '..OaaO..OkkO....OaaaO.',
      '..OaaOOOOkkO...Oaa##kO',
      '.Oaa#####kk#O..O#kkk#O',
      '.Oa#oo###oo#O.O##aa#O.',
      'O#p####p###pOO#aa###O.',
      'O#wwwwwwwww###kk###O..',
      'O##wwwwwww###kkk##O...',
      '.O##wwwww####aaa#O....',
      '.O###www#####aa#O.....',
      '..O#w#O####O#w#O......',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    eat2: [
      '......................',
      '...OO....OO.....OOO...',
      '..OaaO..OkkO...OaaaO..',
      '..OaaOOOOkkO..Oaa##kO.',
      '.Oaa#####kk#O.O#kkk#O.',
      '.Oa#oo###oo#OO##aa##O.',
      'O#p####p###p##kk###O..',
      'O#wwwwwwwww##kkk##O...',
      '.O##wwwwwww##aaa#O....',
      '.O###wwwww###aa#O.....',
      '..O#w#O####O#w#O......',
      '..OwwO.OOOO.OwwO......',
      '...OO........OO.......',
    ],
    sleep1: [
      '...OO....OO...........',
      '..OaaO..OkkOO.........',
      '..OaaOOOOkk##OO.......',
      '.Oaa#####kk##aaO......',
      'O#oo####oo###aa#O.OO..',
      'O#p#####p####kk#OOaaO.',
      'O#wwwwwwwwww#kk###kkO.',
      'O##wwwwwwwww####aakO..',
      '.O##wwwwwwww###aaaO...',
      '..OOOOOOOOOOOOOOOO....',
    ],
    sleep2: [
      '......................',
      '...OO....OO...........',
      '..OaaO..OkkOO.........',
      '..OaaOOOOkk##OO.......',
      '.Oaa#####kk##aaO......',
      'O#oo####oo###aa#O.OO..',
      'O#p#####p####kk#OOaaO.',
      'O#wwwwwwwwww#kk###kkO.',
      'O##wwwwwwwww####aakO..',
      '.O##wwwwwwww###aaaO...',
      '..OOOOOOOOOOOOOOOO....',
    ],
    wave1: [
      '....OO....OO..........',
      '...OaaO..OkkO....OOO..',
      '...OaaOOOOkkO...OaaaO.',
      '..Oaa#####kk#O.Oaa##kO',
      '..Oa##o###o##O.O#kkk#O',
      '.O#p##L#p#R#pO.O##aa#O',
      'OO#wwwwwwwww#OO##aa#O.',
      'Owwwwwwwwwww##O###k#O.',
      'Owwwwwwwwwww#kk##k#O..',
      '.OOwwwwwwwww#kkk##O...',
      '.O##wwwwwww##kk#a#O...',
      '.O###wwwww####aaaO....',
      '.O###ww#ww#ww#aaO.....',
      '..O##wwOwwOww##O......',
      '...OOOOOOOOOOOO.......',
    ],
    wave2: [
      '....OO....OO..........',
      '...OaaO..OkkO.....OOO.',
      '...OaaOOOOkkO....OaaaO',
      '..Oaa#####kk#O..Oaa#kO',
      'OOa##o###o##O...O#kk#O',
      'Owwp##L#p#R#pO.O##aa#O',
      'Oww#wwwwwwww#O.O#aa##O',
      '.OO#wwwwwwww##OO##k#O.',
      'O##wwwwwwwww#kk##k#O..',
      'O##wwwwwwwww#kkk##O...',
      'O###wwwwwww##kk#a#O...',
      'O###wwwwwww###aaaO....',
      'O###ww#ww#ww##aaO.....',
      '.O##wwOwwOww###O......',
      '..OOOOOOOOOOOOO.......',
    ],
    dangle: [
      '...OO....OO...........',
      '..OaaO..OkkO..........',
      '..OaaOOOOkkO..........',
      '.Oaa#####kk#O.........',
      '.Oa#oo###oo#O.........',
      'O#p####p###pO.........',
      '.O#wwwwwww#O..........',
      '.OwwOwwwOwwO....OOO...',
      '..O#wwwww#O....OaaaO..',
      '..O#wwwwkk#O..Oaa##kO.',
      '..O##ww#kk#OOO#kkk#O..',
      '...O#wOO#wOOOO#aa#O...',
      '...OwwOOwwO...OOOO....',
      '....OO..OO............',
      '......................',
    ],
  });

  // ── 4. RAGDOLL: Soft Creamy-Ivory & Dusty-Latte Plush Ragdoll (22x16 body -> 24x24 = 36x36px) ──
  // Clean creamy-white inverted-V blaze on face, vivid sky-blue eyes, coral ribbon bow, cute 2-3px plush paws!
  const RAGDOLL_POSES = buildPoseMap(22, 16, {
    standA: [
      '...OO.....OO..........',
      '..OmmO...OmmO.........',
      '..OmdOOOOOdmO.....OO..',
      '.Odm#######mdO...OmmO.',
      '.Od#oe###eo#dO..OmdmO.',
      'O#dp#e###e#pdO..O##dO.',
      'O##p###p###p#O.O###O..',
      '.O###rrcrr###OO###O...',
      '.O#wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O###wwwwwww#####O.....',
      '.O##wwwwwww#####O.....',
      '..O#w#O###O#w#wO......',
      '..OwwO.OOO.OwwO.......',
      '...OO.......OO........',
    ],
    standB: [
      '...OO.....OO..........',
      '..OmmO...OmmO.........',
      '..OmdOOOOOdmO......OO.',
      '.Odm#######mdO....OmmO',
      '.Od#oe###eo#dO...OmdmO',
      'O#dp#e###e#pdO..O##dO.',
      'O##p###p###p#O.O###O..',
      '.O###rrcrr###OO###O...',
      '.O#wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O###wwwwwww#####O.....',
      '.O##wwwwwww#####O.....',
      '..O#w#O###O#w#wO......',
      '..OwwO.OOO.OwwO.......',
      '...OO.......OO........',
    ],
    blink: [
      '...OO.....OO..........',
      '..OmmO...OmmO.........',
      '..OmdOOOOOdmO.....OO..',
      '.Odm#######mdO...OmmO.',
      '.Od#oo###oo#dO..OmdmO.',
      'O#dp#######pdO..O##dO.',
      'O##p###p###p#O.O###O..',
      '.O###rrcrr###OO###O...',
      '.O#wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O###wwwwwww#####O.....',
      '.O##wwwwwww#####O.....',
      '..O#w#O###O#w#wO......',
      '..OwwO.OOO.OwwO.......',
      '...OO.......OO........',
    ],
    earL: [
      '..........OO..........',
      '..OOO....OmmO.........',
      '.OmmmOOOOOdmO.....OO..',
      '.Odm#######mdO...OmmO.',
      '.Od#oe###eo#dO..OmdmO.',
      'O#dp#e###e#pdO..O##dO.',
      'O##p###p###p#O.O###O..',
      '.O###rrcrr###OO###O...',
      '.O#wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O###wwwwwww#####O.....',
      '.O##wwwwwww#####O.....',
      '..O#w#O###O#w#wO......',
      '..OwwO.OOO.OwwO.......',
      '...OO.......OO........',
    ],
    walk1: [
      '...OO.....OO..........',
      '..OmmO...OmmO.........',
      '..OmdOOOOOdmO....OO...',
      '.Odm#######mdO..OmmO..',
      '.Od#oe###eo#dO..OmdmO.',
      'O#dp#e###e#pdO.O##dO..',
      'O##p###p###p#O.O###O..',
      '.O###rrcrr###OO###O...',
      '.O#wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O###wwwwwww#####O.....',
      '.O##wwwwwww#####O.....',
      '.O#wOO######OO#wO.....',
      '.OwwO.OOOOOO.OwwO.....',
      '..OO..........OO......',
    ],
    walk2: [
      '......................',
      '...OO.....OO..........',
      '..OmmO...OmmO......OO.',
      '..OmdOOOOOdmO.....OmmO',
      '.Odm#######mdO...OmdmO',
      '.Od#oe###eo#dO..O##dO.',
      'O#dp#e###e#pdO.O###O..',
      'O##p###p###p#OO###O...',
      '.O###rrcrr#######O....',
      'O##wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O###wwwwwww#####O.....',
      '.O##wwwwwww#####O.....',
      '..OOO#wOOOO#wOOO......',
      '....OwwO..OwwO........',
      '.....OO....OO.........',
    ],
    sitA: [
      '....OO.....OO.........',
      '...OmmO...OmmO........',
      '...OmdOOOOOdmO........',
      '..Odm#######mdO...OO..',
      '..Od#oe###eo#dO..OmmO.',
      '.O#dp#e###e#pdO.OmdmO.',
      '.O##p###p###p#O.O##dO.',
      '..O###rrcrr###O.O##O..',
      '.O##wwwrwwww##OO###O..',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O###wwwwwwwww####O....',
      'O###ww#ww#ww#####O....',
      '.O##wwOwwOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    sitB: [
      '....OO.....OO.........',
      '...OmmO...OmmO........',
      '...OmdOOOOOdmO........',
      '..Odm#######mdO.......',
      '..Od#oe###eo#dO...OO..',
      '.O#dp#e###e#pdO..OmmO.',
      '.O##p###p###p#O.OmdmO.',
      '..O###rrcrr###O.O##dO.',
      '.O##wwwrwwww##OO###O..',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O###wwwwwwwww####O....',
      'O###ww#ww#ww#####O....',
      '.O##wwOwwOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    tilt: [
      '.....OO.....OO........',
      '....OmmO...OmmO.......',
      '...OmdOOOOOOdmO.......',
      '...Odm#######mdO..OO..',
      '..Od##oe###eo#dO.OmmO.',
      '..O#dp#e###e#pdOOmdmO.',
      '..O##p###p###p#OO##dO.',
      '..O###rrcrr###O.O##O..',
      '.O##wwwrwwww##OO###O..',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O###wwwwwwwww####O....',
      'O###ww#ww#ww#####O....',
      '.O##wwOwwOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    scratch1: [
      '....OO.....OO.........',
      '...OmmO...OmmO........',
      '...OmdOOOOOdmO........',
      '..Odm#######mdO...OO..',
      '..Od#oe###eo#dO..OmmO.',
      '.O#dp#e###e#pdO.OmdmO.',
      '.O##p###p###p#O.O##dO.',
      'OO####rrcrr###O.O##O..',
      'Oww#wwwrwwww##OO###O..',
      'Oww#wwwwwwwwww####O...',
      '.OO#wwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O###wwwwwwwww####O....',
      'O###ww#ww#ww#####O....',
      '.O##wwOwwOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    scratch2: [
      '....OO.....OO.........',
      '...OmmO...OmmO........',
      '...OmdOOOOOdmO........',
      '..Odm#######mdO.......',
      '..Od#oe###eo#dO...OO..',
      'OO#dp#e###e#pdO..OmmO.',
      'Oww#p###p###p#O.OmdmO.',
      'Oww###rrcrr###O.O##dO.',
      '.OO#wwwrwwww##OO###O..',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O###wwwwwwwww####O....',
      'O###ww#ww#ww#####O....',
      '.O##wwOwwOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    happy: [
      '...OO.....OO..........',
      '..OmmO...OmmO.....OO..',
      '..OmdOOOOOdmO....OmmO.',
      '.Odm#######mdO..OmdmO.',
      '.Od##o###o##dO..O##dO.',
      'O#dpo#o#o#opdO.O###O..',
      'O##p###p###p#OO###O...',
      '.O###rrcrr#######O....',
      '.O#wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O##wwwwwwwww#####O....',
      'O###wwwwwww#####O.....',
      '.O##wwwwwww#####O.....',
      '..O#w#O###O#w#wO......',
      '..OwwO.OOO.OwwO.......',
      '...OO.......OO........',
    ],
    eat1: [
      '...OO.....OO..........',
      '..OmmO...OmmO.....OO..',
      '..OmdOOOOOdmO....OmmO.',
      '.Odm#######mdO..OmdmO.',
      '.Od#oo###oo#dO..O##dO.',
      'O#dp###p###pdO.O###O..',
      'O####rrcrr####O###O...',
      'O##wwwwrwwww#####O....',
      'O##wwwwwwwww#####O....',
      '.O##wwwwwww#####O.....',
      '..O#w#O###O#w#wO......',
      '..OwwO.OOO.OwwO.......',
      '...OO.......OO........',
    ],
    eat2: [
      '......................',
      '...OO.....OO......OO..',
      '..OmmO...OmmO....OmmO.',
      '..OmdOOOOOdmO...OmdmO.',
      '.Odm#######mdO..O##dO.',
      '.Od#oo###oo#dO.O###O..',
      'O#dp###p###pdOO###O...',
      'O####rrcrr#######O....',
      'O##wwwwrwwww#####O....',
      '.O##wwwwwww#####O.....',
      '..O#w#O###O#w#wO......',
      '..OwwO.OOO.OwwO.......',
      '...OO.......OO........',
    ],
    sleep1: [
      '...OO.....OO..........',
      '..OmmO...OmmOO........',
      '..OmdOOOOOdm##OO......',
      '.Odm#######md###O.....',
      'O#d#oo###oo##d###O.OO.',
      'O##p###p###p#####OOmmO',
      'O####rrcrr#######OmdmO',
      'O##wwwwwwwwwww####mdO.',
      '.O##wwwwwwwwww###mmO..',
      '..OOOOOOOOOOOOOOOOO...',
    ],
    sleep2: [
      '......................',
      '...OO.....OO..........',
      '..OmmO...OmmOO........',
      '..OmdOOOOOdm##OO......',
      '.Odm#######md###O.....',
      'O#d#oo###oo##d###O.OO.',
      'O##p###p###p#####OOmmO',
      'O####rrcrr#######OmdmO',
      'O##wwwwwwwwwww####mdO.',
      '.O##wwwwwwwwww###mmO..',
      '..OOOOOOOOOOOOOOOOO...',
    ],
    wave1: [
      '....OO.....OO.........',
      '...OmmO...OmmO........',
      '...OmdOOOOOdmO....OO..',
      '..Odm#######mdO..OmmO.',
      '..Od#oe###eo#dO.OmdmO.',
      '.O#dp#e###e#pdO.O##dO.',
      'OO##p###p###p#O.O##O..',
      'Oww###rrcrr###OO###O..',
      'Oww#wwwrwwww######O...',
      '.OO#wwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O###wwwwwwwww####O....',
      'O###ww#ww#ww#####O....',
      '.O##wwOwwOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    wave2: [
      '....OO.....OO.........',
      '...OmmO...OmmO........',
      '...OmdOOOOOdmO........',
      '..Odm#######mdO...OO..',
      'OOd#oe###eo#dO...OmmO.',
      'Owwdp#e###e#pdO.OmdmO.',
      'Oww#p###p###p#O.O##dO.',
      '.OO###rrcrr###OO###O..',
      '.O##wwwrwwww######O...',
      'O##wwwwwwwwwww####O...',
      'O##wwwwwwwwwww####O...',
      'O###wwwwwwwww####O....',
      'O###ww#ww#ww#####O....',
      '.O##wwOwwOww####O.....',
      '..OOOOOOOOOOOOOO......',
    ],
    dangle: [
      '...OO.....OO..........',
      '..OmmO...OmmO.........',
      '..OmdOOOOOdmO.........',
      '.Odm#######mdO........',
      '.Od#oo###oo#dO........',
      'O#dp###p###pdO........',
      '.O###rrcrr###O........',
      '.OwwOwwrwwOwwO...OO...',
      '..O#wwwwwww#O...OmmO..',
      '..O#wwwwwww#O..OmdmO..',
      '..O#########OOO##dO...',
      '...O#wOOO#wOOOO##O....',
      '...OwwO.OwwO...OO.....',
      '....OO...OO...........',
      '......................',
    ],
  });

  // 4 cohesive Kawaii Q-style breeds (unified px: 1.5, ordered so catCount 1->pusheen, 2->+ginger, 3->+calico, 4->all)
  const CAT_PRESETS = [
    {
      id: 'pusheen',
      breed: 'tabby',
      px: PX,
      bodyCols: 22,
      bodyRows: 15,
      stepMs: 170,
      xPct: 0.54,
      hue: 0.72,
      speed: 0.30,
      mood: 'cozy',
      poses: PUSHEEN_POSES,
      pal: { O: '#2E2B38', '#': '#C4C8D4', s: '#7A8094', b: '#F5F6FA', o: '#1E1B26', p: '#F9A8C9', w: '#FFFFFF', u: '#FDA4AF' },
    },
    {
      id: 'ginger',
      breed: 'kitten',
      px: PX,
      bodyCols: 18,
      bodyRows: 13,
      stepMs: 145,
      xPct: 0.12,
      hue: 0.09,
      speed: 0.52,
      mood: 'playful',
      poses: GINGER_POSES,
      pal: { O: '#3D2618', '#': '#FBB268', s: '#DF8234', b: '#FFF7EB', o: '#23160E', p: '#FF9EBB', w: '#FFFFFF' },
    },
    {
      id: 'calico',
      breed: 'calico',
      px: PX,
      bodyCols: 22,
      bodyRows: 15,
      stepMs: 165,
      xPct: 0.34,
      hue: 0.94,
      speed: 0.40,
      mood: 'sweet',
      poses: CALICO_POSES,
      pal: { O: '#332930', '#': '#FFFBF5', w: '#FFFFFF', a: '#F4A261', k: '#5B5263', L: '#38BDF8', R: '#F59E0B', o: '#231D24', p: '#F9A8C9' },
    },
    {
      id: 'ragdoll',
      breed: 'ragdoll',
      px: PX,
      bodyCols: 22,
      bodyRows: 16,
      stepMs: 185,
      xPct: 0.85,
      hue: 0.56,
      speed: 0.38,
      mood: 'gentle',
      poses: RAGDOLL_POSES,
      pal: { O: '#3A313D', '#': '#FFFDF7', w: '#FFFFFF', m: '#9B8393', d: '#C9B5C0', e: '#38BDF8', o: '#1E293B', p: '#F9A8D4', r: '#F472B6', c: '#FBCFE8' },
    },
  ];

  const SANCTUARY_SYMS = {
    heart: ['.p.p.', 'ppppp', '.ppp.', '..p..'],
    hearts2: ['.p.p...p.', 'pppp..ppp', '.pp....p.'],
    z1: ['ooo', '.o.', 'ooo'],
    z2: ['oooo', '..o.', '.o..', 'oooo'],
    spark: ['..y..', '..y..', 'yywyy', '..y..', '..y..'],
    note: ['..bb', '..b.', 'bbb.', 'bb..'],
    fish: ['..bb.b', '.bwbbb', '..bb.b'],
    think: ['i..i..i'],
    q: ['.ii.', 'i..i', '..i.', '....', '..i.'],
    alert: ['.r.', '.r.', '.r.', '...', '.r.'],
    sweat: ['.b.', 'bwb', 'bbb', '.b.'],
  };

  const YARN_SPRITE = [
    '..OOO..',
    '.OrrrO.',
    'OrprprO',
    'OrrprrO',
    'OprrrpO',
    '.OrrrO.',
    '..OOO..',
  ];

  const BUTTERFLY_FRAMES = [
    ['p...p', 'ppOpp', '.yOy.', '.....'],
    ['.....', 'p.O.p', 'pyOyp', '.p.p.'],
  ];

  const FISH_TREAT_SPRITE = [
    '..OOO..OO',
    '.OfyyOOfO',
    'OfwoyffOO',
    '.OfffOOfO',
    '..OOO..OO',
  ];
  const FISH_TREAT_PAL = { O: '#4A2B16', f: '#F59E0B', y: '#FDE68A', w: '#FFFBEB', o: '#1E1B26' };
  const CLASSIC_BURST_COLS = ['#F472B6', '#FDE68A', '#7DD3FC', '#6EE7B7', '#DDD6FE'];

  const SHELF_PROPS = [
    {
      id: 'bowl',
      pct: 0.04,
      compactVisible: true,
      px: PX,
      title: '鱼干猫粮碗 · 单击抛小鱼干 / 连点召唤零食雨',
      pal: { O: '#2D3040', b: '#7DD3FC', d: '#38BDF8', w: '#F8FAFC', k: '#E8A860', f: '#C9853E' },
      rows: [
        '...OOOOOOOO...',
        '..OkfkkffkkO..',
        '.OOOOOOOOOOOO.',
        'ObbbbwwbbbbbbO',
        '.OddddddddddO.',
        '..OOOOOOOOOO..',
      ],
    },
    {
      id: 'plant',
      pct: 0.21,
      compactVisible: false,
      px: PX,
      title: '猫薄荷音乐盆栽 · 单击开启节拍派对 / 双击专注午睡',
      pal: { O: '#352A26', g: '#34D399', l: '#6EE7B7', p: '#F9A8C9', c: '#E5926E', s: '#C67350' },
      rows: [
        '....OO.....',
        '...OppO..O.',
        '.O..OO..OlO',
        'OlO.OgO.OgO',
        '.OgOOgOOgO.',
        '..OglglgO..',
        '.OOOOOOOOO.',
        '.OccccccccO',
        '..OcsssssO.',
        '...OOOOOO..',
      ],
    },
    {
      id: 'cushion',
      pct: 0.72,
      compactVisible: false,
      px: PX,
      title: '云朵软垫猫窝 · 单击邀请入窝 / 再点邀请叠叠贴贴',
      pal: { O: '#352E45', c: '#DDD6FE', l: '#EDE9FE', s: '#C4B5FD' },
      rows: [
        '..OOOO..................OOOO..',
        '.OllllOOOOOOOOOOOOOOOOOOllllO.',
        'OllccccccccccccccccccccccccllO',
        'OlcccsccccccssccccccsscccccllO',
        'OlcccccccccccccccccccccccccssO',
        'OcccssccccccssccccccssccccccsO',
        '.OssssssssssssssssssssssssssO.',
        '..OOOOOOOOOOOOOOOOOOOOOOOOOO..',
      ],
      frontRows: [
        'Oll........................llO',
        'OlccssccccccssccccccsscccccssO',
        '.OssssssssssssssssssssssssssO.',
        '..OOOOOOOOOOOOOOOOOOOOOOOOOO..',
      ],
    },
    {
      id: 'post',
      pct: 0.94,
      compactVisible: true,
      px: PX,
      title: '毛线猫抓柱 · 单击抛毛线球 / 再点加速并召唤蝴蝶',
      pal: { O: '#362C25', w: '#E9C89B', s: '#CFA674', d: '#B48858', p: '#F9A8C9', h: '#FBCFE8' },
      rows: [
        '..OOOOOOOOO..',
        '.OwwwwwwwwwO.',
        '..OOOOOOOOO..',
        '....OwwwO.O..',
        '....OsssO.O..',
        '....OwwwOOphO',
        '....OsssOOppO',
        '....OwwwO.OO.',
        '....OsssO....',
        '....OwwwO....',
        '....OsssO....',
        '..OOOOOOOOO..',
        '.OdddddddddO.',
        '..OOOOOOOOO..',
      ],
    },
  ];

  // ── Cosmic Nebula 4-Companion Runtime (Prism Clawd / Nova Cat / Lumi Prism / Astral Jelly) ──
  const COSMIC_ORDER = ['voidClawd', 'novaCat', 'lumiPrism', 'astralJelly'];
  const COSMIC_SIG_MAP = { nova: 'novaCat', violet: 'lumiPrism', cobalt: 'astralJelly' };
  const COSMIC_DEC_TINT = {
    nova: { a: '#f5d0a9', hi: '#fff6dc', burst: ['#f472b6', '#c084fc', '#7dd3fc', '#fff6dc'] },
    violet: { a: '#a5b4fc', hi: '#e0e7ff', burst: ['#7c3aed', '#818cf8', '#c4b5fd', '#e0e7ff'] },
    cobalt: { a: '#22d3ee', hi: '#cffafe', burst: ['#2563eb', '#38bdf8', '#67e8f9', '#e0f2fe'] },
  };
  const COSMIC_CAT_PALS = {
    nova: { d: '#28114d', b: '#4c1d95', m: '#7c3aed', l: '#c084fc', p: '#f472b6', c: '#7dd3fc', w: '#faf5ff', g: '#f5d0a9', k: '#130b24', t: '#e879f9', y: '#fef08a', halo: 'rgba(232,121,249,0.42)' },
    violet: { d: '#1e1248', b: '#372084', m: '#6d28d9', l: '#a78bfa', p: '#c4b5fd', c: '#818cf8', w: '#f5f3ff', g: '#ddd6fe', k: '#0d0920', t: '#a78bfa', y: '#fef08a', halo: 'rgba(167,139,250,0.42)' },
    cobalt: { d: '#0c1e4a', b: '#1d4ed8', m: '#2563eb', l: '#7dd3fc', p: '#38bdf8', c: '#bae6fd', w: '#f0f9ff', g: '#67e8f9', k: '#050d20', t: '#38bdf8', y: '#fef08a', halo: 'rgba(56,189,248,0.42)' },
  };
  const COSMIC_LUMI_PALS = {
    nova: { w: '#ffffff', c: '#7dd3fc', b: '#38bdf8', v: '#a855f7', l: '#e9d5ff', p: '#f472b6', d: '#3b1278', k: '#0e0720', y: '#fef08a', halo: 'rgba(125,211,252,0.44)' },
    violet: { w: '#ffffff', c: '#c4b5fd', b: '#818cf8', v: '#7c3aed', l: '#ede9fe', p: '#a78bfa', d: '#311068', k: '#0c0820', y: '#fef08a', halo: 'rgba(167,139,250,0.44)' },
    cobalt: { w: '#ffffff', c: '#bae6fd', b: '#38bdf8', v: '#2563eb', l: '#e0f2fe', p: '#67e8f9', d: '#172554', k: '#061026', y: '#fef08a', halo: 'rgba(56,189,248,0.44)' },
  };
  const COSMIC_JELLY_PALS = {
    nova: { w: '#faf5ff', c: '#7dd3fc', p: '#f472b6', m: '#e879f9', v: '#a855f7', d: '#4c1d95', k: '#120826', y: '#fef08a', halo: 'rgba(244,114,182,0.42)' },
    violet: { w: '#f5f3ff', c: '#ddd6fe', p: '#a78bfa', m: '#818cf8', v: '#6d28d9', d: '#2e1065', k: '#0d0820', y: '#fef08a', halo: 'rgba(167,139,250,0.42)' },
    cobalt: { w: '#f0f9ff', c: '#7dd3fc', p: '#38bdf8', m: '#67e8f9', v: '#1d4ed8', d: '#172554', k: '#050d20', y: '#fef08a', halo: 'rgba(56,189,248,0.44)' },
  };
  const COSMIC_CLAWD_PALS = {
    nova: { l: '#d8b4fe', p: '#f472b6', c: '#7dd3fc', w: '#ffffff', '#': '#6d28d9', s: '#4c1d95', y: '#fef08a', k: '#130b24', halo: 'rgba(168,85,247,0.42)' },
    violet: { l: '#ddd6fe', p: '#a78bfa', c: '#c4b5fd', w: '#f5f3ff', '#': '#5b21b6', s: '#311068', y: '#fef08a', k: '#0c0820', halo: 'rgba(129,140,248,0.44)' },
    cobalt: { l: '#bae6fd', p: '#38bdf8', c: '#67e8f9', w: '#f0f9ff', '#': '#1d4ed8', s: '#172554', y: '#fef08a', halo: 'rgba(56,189,248,0.44)', k: '#061026' },
  };
  const COSMIC_PROP_PALS = {
    nova: { w: '#ffffff', c: '#7dd3fc', p: '#f472b6', m: '#c084fc', v: '#7c3aed', l: '#e9d5ff', s: '#4c1d95', d: '#28114d', k: '#110a24', y: '#fde68a', halo: 'rgba(192,132,252,0.32)' },
    violet: { w: '#f5f3ff', c: '#c4b5fd', p: '#a78bfa', m: '#818cf8', v: '#6d28d9', l: '#ede9fe', s: '#372084', d: '#1e1248', k: '#0d0920', y: '#e0e7ff', halo: 'rgba(167,139,250,0.32)' },
    cobalt: { w: '#f0f9ff', c: '#67e8f9', p: '#38bdf8', m: '#7dd3fc', v: '#2563eb', l: '#e0f2fe', s: '#1e3a8a', d: '#0c1e4a', k: '#050d20', y: '#cffafe', halo: 'rgba(56,189,248,0.32)' },
  };
  const COSMIC_SIZE_SPECS = {
    sm: { cpx: 1.6, ppx: 1.4, cw: 42, ch: 46, stackClawd: 18, stackOther: 21, epx: 1.6 },
    md: { cpx: 2.0, ppx: 1.7, cw: 52, ch: 54, stackClawd: 22, stackOther: 26, epx: 1.85 },
    lg: { cpx: 2.5, ppx: 2.0, cw: 62, ch: 64, stackClawd: 27, stackOther: 31, epx: 2.0 },
  };
  const COSMIC_PROPS = [
    {
      id: 'portal',
      pct: 0.05,
      compactVisible: true,
      px: 1.7,
      hoverY: 0,
      title: '星渊传送门 · 单击触发虫洞跃迁 / 双击午睡',
      rows: [
        '....cccccc....',
        '..ccwppppwcc..',
        '.cwppvvvvppwc.',
        '.cpvmccccmvpc.',
        'cpvcwmmmmwcvpc',
        'cpvcmwccwmcvpc',
        'cpvcmcpwcmcvpc',
        'cpvcmwccwmcvpc',
        'cpvcwmmmmwcvpc',
        'cpvmccccccmvpc',
        '.cpvvvvvvvvpc.',
        '.dcvvvppvvvcd.',
        '..ddvvvvvvdd..',
        '.dkkkkkkkkkkd.',
        'dkkccddddcckkd',
        '.dddddddddddd.',
      ],
    },
    {
      id: 'ufo',
      pct: 0.22,
      compactVisible: false,
      px: 1.7,
      hoverY: -12,
      title: '迷你引力飞碟 · 点击发射牵引光束悬浮',
      rows: [
        '......cccc......',
        '....ccwllwcc....',
        '...cwllmmllwc...',
        '...cllmwwmllc...',
        '..dddddddddddd..',
        '.dsvvvvvvvvvvsd.',
        'dvcpyvvyvvyvpcvd',
        '.dssssssssssssd.',
        '...ddccccccdd...',
        '.....dccccd.....',
      ],
    },
    {
      id: 'turntable',
      pct: 0.75,
      compactVisible: false,
      px: 1.7,
      hoverY: 0,
      title: '全息星尘黑胶机 · 点击开启星云节拍派对',
      rows: [
        '.............y.c..',
        '............yy.cc.',
        '............y..c..',
        '.dddddddddddddddd.',
        'dkvvvccccvvvkkkkkd',
        'dkvvccppccvvkmkckd',
        'dkvvcpwwpcvvkpkmkd',
        'dkvvccppccvvkckpkd',
        'dkvvvccccvvvkykckd',
        'dssssssssssssssssd',
        '.dd............dd.',
      ],
    },
    {
      id: 'telescope',
      pct: 0.93,
      compactVisible: true,
      px: 1.7,
      hoverY: 0,
      title: '折光天文望远镜 · 点击发射流星彗星',
      rows: [
        '.cc...........',
        'cwcy..........',
        'ccyvy.........',
        '.dyvvy........',
        '..dyvvy.......',
        '...dyvvy......',
        '....dyvvy.....',
        '.....dyvvy....',
        '......dyyyv...',
        '.......ddvd...',
        '......d.dd.d..',
        '.....d..dd..d.',
        '....d...dd...d',
        '...dd..dddd..d',
      ],
    },
  ];
  const COSMIC_ORB_SPRITE = [
    '.ccc.',
    'cwppc',
    'cppvc',
    'cpvvc',
    '.vvv.',
  ];
  const COSMIC_MOTH_FRAMES = [
    ['c...c', 'cpwpc', '.pvp.', '.....'],
    ['.....', 'c.w.c', 'cpvpc', '.c.c.'],
  ];
  const COSMIC_CAT_BASE = [
    '......c.............', '.....cwc............', '..ll..c...ll........', '.lppd....dppl.......',
    '.lpmlmmmmmlpl....tt.', '.dmmmmmmmmmmb...tct.', 'dmmbmmmmmmbmmb..dml.', 'dmbcwmmmwcbmmb.dmmb.',
    'dmpmmwwwmmpmmb.dmb..', 'dmbmmwkwmmbmmbdmmb..', 'dmbmmmmmmmbmmbmmb...', '.dbbbbbbbbbbbbbd....',
    '.dbbwbbbbbbwbbbd....', '..dwwbddddbwwbd.....', '..dddd....dddd......', '....................',
  ];
  const COSMIC_CAT_TAILS = [
    ['...tt.', '..tct.', '..dml.', '.dmmb.', '.dmb..', 'dmmb..', 'mmb...'],
    ['..tt..', '.tct..', '.dml..', '.dmmb.', '.dmb..', 'dmmb..', 'mmb...'],
    ['....tt', '...tct', '...dml', '..dmmb', '.dmmb.', 'dmmb..', 'mmb...'],
    ['..ctc.', '..tlt.', '..dml.', '.dmmb.', '.dmb..', 'dmmb..', 'mmb...'],
  ];
  const COSMIC_CAT_LOAF = [
    '....................', '....................', '....................', '....................',
    '....ll....ll........', '...lppd..dppl.......', '..dmmmmmmmmmmb......', '.dmmbmmmmmmbmmb..tt.',
    'dmbddmmmmddmmmb.tct.', 'dmpmmwwwwmmpmmbtml..', 'dmbmmmmmmmmmmbmmb...', 'dbbbbbbbbbbbbbbb....',
    '.dbwwbbbbbwwbbbd....', '..ddddddddddddd.....', '....................', '....................',
  ];
  const COSMIC_CAT_STRETCH = [
    '................tt..', '...............tct..', '...............dml..', '..............dmmb..',
    '......c.......dmb...', '.....cwc.....dmmb...', '..ll..c..ll..mmb....', '.lppd...dpplbbbb....',
    '.lpmlmmmmlplbbbbd...', 'dmbddmmmddmbbbbbd...', 'dmpmmwwwmmpmbbbbd...', 'dmbmmmmmmmmbbbbbd...',
    '.dbbbbbbbbbdbbbbd...', 'dwwbdddd....bwwbd...', 'dddd........dddd....', '....................',
  ];
  const COSMIC_LUMI_BASE = [
    '.......ww.......', '......wccw......', '.....wcclvw.....', '....wccclvvw....',
    '...wccclvvvpw...', '..wcckllvvkpvw..', '.wccckllvvkpvvw.', '.wbbblllvvvpppw.',
    '..wbbllvvvppdw..', '...wblvvvppdw...', '....wlvvppdw....', '.....wvppdw.....',
    '......wpdw......', '.......ww.......', '................', '................',
  ];
  const COSMIC_JELLY_A = [
    '.....cccccc.....', '...ccwmmmmwcc...', '..cmmppmmppmmc..', '.cmppmvvvvmppmc.',
    '.cpvvvwwwwvvvpc.', '.cpvkcvvvvckvpc.', '.cpvvvppppvvvpc.', '..dvvvvvvvvvvd..',
    '..cc..mm..pp..c.', '...c..m...p..c..', '..c...m....p..c.', '...c..v...m..c..',
    '......v...m.....', '.......v........', '................', '................',
  ];
  const COSMIC_JELLY_B = [
    '................', '....cccccccc....', '..ccwmmmmmmwcc..', '.cmppmvvvvmppmc.',
    '.cpvvvwwwwvvvpc.', '.cpvkcvvvvckvpc.', '.cpvvvppppvvvpc.', '..dvvvvvvvvvvd..',
    '...c..m...p..c..', '..c....m..p...c.', '...c..m....p.c..', '....c.v...m.c...',
    '.....v.....m....', '................', '................', '................',
  ];
  const COSMIC_JELLY_C = [
    '....cccccccc....', '..ccwmmmmmmwcc..', '.cmmppmmmmppmmc.', '.cmppmvvvvmppmc.',
    '.cpvvvwwwwvvvpc.', '.cpvkcvvvvckvpc.', '.cpvvvppppvvvpc.', '..dvvvvvvvvvvd..',
    '...cc.mm..pp.c..', '..c...m...p...c.', '...c..m...p..c..', '..c...v....m..c.',
    '.....v....m.....', '......v.........', '................', '................',
  ];
  const COSMIC_CLAWD_BASE = [
    '.......wc.......', '......cpwc......', '..llllllllllll..', '..############..',
    '..##c######c##..', '..##w######w##..', '..############..', 'pp############pp',
    'ss############ss', '..ssssssssssss..', '...#.#....#.#...', '...#.#....#.#...',
    '................',
  ];
  const COSMIC_CLAWD_SLEEP = [
    '................', '................', '................', '................',
    '..llllllllllll..', '..############..', '..##ss####ss##..', '..############..',
    'ss############ss', '..ssssssssssss..', '................', '................',
    '................',
  ];
  const COSMIC_EMOTES = {
    heart: ['.p.p.', 'ppppp', 'ppwpp', '.ppp.', '..p..'],
    star: ['..c..', '..c..', 'ccwcc', '..c..', '..c..'],
    bang: ['..p..', '..p..', '..p..', '.....', '..w..'],
    q: ['.ggg.', 'g...g', '..gg.', '.....', '..g..'],
    note: ['..ccc', '..c.c', '..c..', 'ccc..', 'cc...'],
    anger: ['p...p', '.p.p.', '..p..', '.p.p.', 'p...p'],
    zzz: ['cccc.', '..c..', '.c...', 'cccc.'],
  };

  function cosmicCatGrid(expr, localLook, sec, action, walkBeat, earTwitch) {
    if (expr === 'sleep') {
      const g = COSMIC_CAT_LOAF.slice();
      if (Math.floor(sec * 1.4) % 2 === 1) g[7] = '.dmmbmmmmmmbmmb.tt..';
      return g;
    }
    if (action === 'stretch' && expr === 'normal') return COSMIC_CAT_STRETCH;
    const g = COSMIC_CAT_BASE.slice();
    const tail = COSMIC_CAT_TAILS[
      action === 'wiggle' ? Math.floor(sec * 14) % 4
      : action === 'walk' ? walkBeat % 4
      : Math.floor(sec * 2.2) % 4
    ];
    for (let i = 0; i < 7; i++) g[4 + i] = g[4 + i].slice(0, 14) + tail[i];
    if (earTwitch && expr === 'normal') {
      g[2] = '..ll..c....ll.......';
      g[3] = '.lppd.....dpp.......';
    }
    if (expr === 'blink') g[7] = 'dmbddmmmwddmmb' + tail[3];
    else if (expr === 'happy') {
      g[6] = 'dmbcmmmmmmcbmb' + tail[2];
      g[7] = 'dmcbcmwmmcbcmb' + tail[3];
      g[8] = 'dmpmmwpwmmpmmb' + tail[4];
    } else if (expr === 'starry') {
      g[6] = 'dmbybmmmmbybmb' + tail[2];
      g[7] = 'dmywybmmbywymb' + tail[3];
      g[8] = 'dmpybwwwmbypmb' + tail[4];
    } else if (expr === 'surprised') {
      g[6] = 'dmbcwmmmwcbmmb' + tail[2];
      g[9] = 'dmbmmpkpmmbmmb' + tail[5];
      const alt = Math.floor(sec * 12) % 2 === 0;
      g[13] = alt ? '.dwwbdddd..bwwd.....' : '...dwwbdddbwwbd.....';
      g[14] = alt ? '.dddd......dddd.....' : '...dddd...dddd......';
    } else if (expr === 'dizzy') {
      const f = Math.floor(sec * 8) % 2 === 0;
      g[6] = (f ? 'dmbcmwmmmwcbmb' : 'dmbwcmwmmcbwmb') + tail[2];
      g[7] = (f ? 'dmbwcmwmmcbwmb' : 'dmbcmwmmmwcbmb') + tail[3];
      g[9] = 'dmbmmpppmmbmmb' + tail[5];
    } else if (expr === 'yawn') {
      g[7] = 'dmbddmmmwddmmb' + tail[3];
      g[8] = 'dmpmmpkpmmpmmb' + tail[4];
      g[9] = 'dmbmmpkpmmbmmb' + tail[5];
    } else if (action === 'groom') {
      const alt = Math.floor(sec * 3.8) % 2 === 0;
      g[7] = 'dmbddmmmwddmmb' + tail[3];
      g[8] = 'dmpmmwpwmmpmmb' + tail[4];
      if (alt) {
        g[9] = 'dmbwwmwkwmbmmb' + tail[5];
        g[10] = 'dmbwwmmmmmbmmb' + tail[6];
      }
    } else if (action === 'eat') {
      const alt = Math.floor(sec * 5.2) % 2 === 0;
      g[7] = 'dmbddmmmwddmmb' + tail[3];
      g[9] = (alt ? 'dmbmmpkpmmbmmb' : 'dmbmmwkwmmbmmb') + tail[5];
    } else if (localLook !== 0) {
      g[7] = (localLook < 0 ? 'dmcwmmmmcwmmmb' : 'dmmbmmcwmmmwcb') + tail[3];
    }
    if (expr !== 'surprised') {
      if (action === 'pounce') {
        g[13] = 'dwwbddddddddbwwd....';
        g[14] = 'dddd........dddd....';
      } else if (action === 'walk') {
        if (walkBeat === 0) {
          g[13] = '.dwwbd..ddbwwbd.....';
          g[14] = '.dddd......dddd.....';
        } else if (walkBeat === 2) {
          g[13] = '...dwwbddbwwbd......';
          g[14] = '...dddd..dddd.......';
        }
      }
    }
    return g;
  }

  function cosmicLumiGrid(expr, lookDx, sec) {
    const g = COSMIC_LUMI_BASE.slice();
    if (expr === 'sleep' || expr === 'blink') { g[5] = '..wcccllvvvpvw..'; g[6] = '.wcckklvvkkpvvw.'; }
    else if (expr === 'happy') { g[6] = '.wcckclvvpkpvvw.'; g[7] = '.wbbbllplvvpppw.'; }
    else if (expr === 'starry') { g[5] = '..wcyyllvvyypw..'; g[6] = '.wccywyvvywypvw.'; }
    else if (expr === 'surprised') { g[5] = '..wckkllvvkkvw..'; g[6] = '.wcckkllvvkkvvw.'; g[7] = '.wbbblkkvvvpppw.'; }
    else if (expr === 'dizzy') {
      const f = Math.floor(sec * 8) % 2 === 0;
      g[5] = f ? '..wckcllvvkcpw..' : '..wcckllvvckpw..';
      g[6] = f ? '.wccckllvvckvvw.' : '.wcckcllvvkcvvw.';
    } else if (expr === 'yawn') { g[5] = '..wcccllvvvpvw..'; g[6] = '.wcckklvvkkpvvw.'; g[7] = '.wbbblkkvvvpppw.'; }
    else if (lookDx !== 0) {
      g[5] = lookDx < 0 ? '..wckclvvkpvvw..' : '..wccclkvvvkpw..';
      g[6] = lookDx < 0 ? '.wcckclvvkpvvvw.' : '.wcccclkvvvkpvw.';
    }
    return g;
  }

  function cosmicJellyGrid(expr, frameIdx, lookDx, sec) {
    const base = frameIdx === 1 ? COSMIC_JELLY_B : frameIdx === 2 ? COSMIC_JELLY_C : COSMIC_JELLY_A;
    const g = base.slice();
    if (expr === 'sleep' || expr === 'blink') g[5] = '.cpvkkvvvvkkvpc.';
    else if (expr === 'happy') { g[4] = '.cpvkvwvvvvkvpc.'; g[5] = '.cpkvkvvvvkvkpc.'; }
    else if (expr === 'starry') { g[4] = '.cpvyvvvvvvyvpc.'; g[5] = '.cpvywvvvvwyvpc.'; }
    else if (expr === 'surprised') {
      g[4] = '.cpvkkvvvvkkvpc.'; g[5] = '.cpvkkvvvvkkvpc.'; g[6] = '.cpvvvvkkvvvvpc.';
      g[10] = '................'; g[11] = '................'; g[12] = '................';
    } else if (expr === 'dizzy') {
      const f = Math.floor(sec * 8) % 2 === 0;
      g[5] = f ? '.cpvkwvvvvkwvpc.' : '.cpvwkvvvvwkvpc.';
    } else if (expr === 'yawn') { g[5] = '.cpvkkvvvvkkvpc.'; g[6] = '.cpvvvvkkvvvvpc.'; }
    else if (lookDx !== 0) {
      g[5] = lookDx < 0 ? '.cpkcvvvvckvvpc.' : '.cpvvckvvvvckpc.';
    }
    return g;
  }

  function cosmicClawdGrid(expr, lookDx, sec, action, thinkingNow, walkBeat) {
    if (expr === 'sleep') return COSMIC_CLAWD_SLEEP;
    const g = COSMIC_CLAWD_BASE.slice();
    if (thinkingNow && expr === 'normal') {
      g[3] = '..#cccc##cccc#..';
      g[4] = '..#cwwc##cwwc#..';
      g[5] = '..#cccc##cccc#..';
      g[6] = 'pp############pp';
    } else if (expr === 'blink') {
      g[4] = '..############..';
      g[5] = '..##ss####ss##..';
    } else if (expr === 'happy') {
      g[4] = '..##c######c##..';
      g[5] = '..#c#c####c#c#..';
      g[6] = 'pp#####pp#####pp';
    } else if (expr === 'starry') {
      g[4] = '..#ywy####ywy#..';
      g[5] = '..##y######y##..';
    } else if (expr === 'surprised') {
      g[4] = '..##cw####cw##..';
      g[5] = '..##wc####wc##..';
      g[6] = '..#####kk#####..';
      const alt = Math.floor(sec * 14) % 2 === 0;
      g[10] = alt ? '.#..#......#..#.' : '...#.#....#.#...';
      g[11] = alt ? '#....#....#....#' : '..#...#..#...#..';
      return g;
    } else if (expr === 'dizzy') {
      const f = Math.floor(sec * 8) % 2 === 0;
      g[4] = f ? '..##cw####wc##..' : '..##wc####cw##..';
      g[5] = f ? '..##wc####cw##..' : '..##cw####wc##..';
      g[6] = '..####pppp####..';
    } else if (expr === 'yawn') {
      g[4] = '..##ss####ss##..';
      g[5] = '..#####kk#####..';
      g[6] = '..#####kk#####..';
    } else if (lookDx !== 0) {
      g[4] = lookDx < 0 ? '..#c######c###..' : '..###c######c#..';
      g[5] = lookDx < 0 ? '..#w######w###..' : '..###w######w#..';
    }
    if (action === 'cheer' || action === 'wave') {
      const alt = Math.floor(sec * 7) % 2 === 0;
      if (alt) {
        g[5] = 'pp' + g[5].slice(2, 14) + 'pp';
        g[6] = 'ss' + g[6].slice(2, 14) + 'ss';
        g[7] = '..' + g[7].slice(2, 14) + '..';
      }
    } else if (action === 'eat') {
      const alt = Math.floor(sec * 7) % 2 === 0;
      g[6] = alt ? 'pp' + g[6].slice(2, 14) + 'pp' : '..' + g[6].slice(2, 14) + '..';
      g[7] = alt ? '..############..' : 'pp############pp';
    } else if (action === 'walk') {
      if (walkBeat % 2 === 0) {
        g[6] = 'pp' + g[6].slice(2, 14) + '..';
        g[7] = 'ss' + g[7].slice(2, 14) + 'pp';
        g[10] = '..#..#....#..#..';
        g[11] = '.#...#...#...#..';
      } else {
        g[6] = '..' + g[6].slice(2, 14) + 'pp';
        g[7] = 'pp' + g[7].slice(2, 14) + 'ss';
        g[10] = '...#.#....#.#...';
        g[11] = '...#..#..#..#...';
      }
    }
    return g;
  }

  function createCosmicSanctuary(ctx) {
    if (!ctx || !ctx.hostEl) return null;
    const {
      hostEl,
      doc = hostEl.ownerDocument,
      win = (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : G),
      markNoTrOwned = (el) => el,
      readStageWidth = () => hostEl.clientWidth || 720,
      readDpr = () => Math.min((win && win.devicePixelRatio) || 1, 2),
      isVramSleepState = () => false,
      isWindowBlurred = () => Boolean(doc && doc.hidden),
      getReducedMotion = () => false,
      getStreaming = () => false,
      getIsThinking = () => false,
      getHasError = () => false,
      getPeekHidden = () => false,
      getConfig = () => ({}),
      onDragStateChange = () => {},
      registerDragRelease = () => () => {},
    } = ctx;

    const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
    const wrap = markNoTrOwned(doc.createElement('div'));
    wrap.className = 'ag-v2-cat-sanctuary';
    wrap.setAttribute('data-cosmic-sanctuary', '1');
    hostEl.appendChild(wrap);

    const FX_H = 104;
    const readCfg = () => {
      const c = getConfig() || {};
      const attrStyle = doc?.documentElement?.getAttribute?.('data-ag-cosmic-style') || '';
      const rawSt = c.cosmicStyle || attrStyle || 'nova';
      return {
        catCount: c.catCount === '1' || c.catCount === '2' ? c.catCount : '4',
        mascotSize: c.mascotSize === 'sm' || c.mascotSize === 'lg' ? c.mascotSize : 'md',
        catProps: c.catProps === 'off' ? 'off' : 'on',
        catQuietMode: c.catQuietMode === 'nap' ? 'nap' : 'auto',
        cosmicStyle: rawSt === 'violet' || rawSt === 'cobalt' ? rawSt : 'nova',
      };
    };
    let sCfg = readCfg();
    let szSpec = COSMIC_SIZE_SPECS[sCfg.mascotSize] || COSMIC_SIZE_SPECS.md;
    let CPX = szSpec.cpx;
    let PPX = szSpec.ppx;
    let PET_CW = szSpec.cw;
    let PET_CH = szSpec.ch;
    let EPX = szSpec.epx;
    let disposed = false;
    let running = false;
    let pausedPower = false;
    let peekHidden = Boolean(getPeekHidden());
    let streaming = Boolean(getStreaming());
    let thinking = Boolean(getIsThinking());
    let hasError = Boolean(getHasError());
    let awaitingDecision = false;
    let focusNap = false;
    let vramReclaimed = false;
    let rafTimer = null;
    let lastStepAt = 0;
    let lastInteractAt = nowMs();
    let lastPortalClickAt = 0;
    let lastSocialAt = nowMs() - 2000;
    let partyUntil = 0;
    let lastPartyNoteAt = 0;
    let typingUntil = 0;
    let laserUntil = 0;
    let pointerX = 360;
    let pointerY = 48;
    let pointerIn = false;
    const treats = [];
    const particles = [];
    const bubbles = [];
    const notes = [];
    const beams = [];

    const ufoState = {
      mode: 'idle', // 'idle' | 'approach' | 'beam' | 'return'
      targetId: null,
      curX: 140,
      homeX: 140,
      until: 0,
      bornAt: 0,
      droppedTreat: false,
    };

    const starOrb = {
      active: false,
      x: 520,
      y: -10,
      vx: 0,
      vy: 0,
      until: 0,
      lastHitId: null,
      lastHitAt: 0,
    };
    const starMoth = {
      active: false,
      fleeing: false,
      x: 120,
      y: -26,
      baseY: -26,
      vx: 26,
      phase: 0,
      until: 0,
      nextSpawnAt: nowMs() + 20000 + Math.random() * 12000,
      hunterId: null,
    };

    const fxCv = markNoTrOwned(doc.createElement('canvas'));
    fxCv.className = 'ag-v2-cat-pet';
    fxCv.setAttribute('data-cosmic-fx', '1');
    fxCv.setAttribute('aria-hidden', 'true');
    fxCv.style.position = 'absolute';
    fxCv.style.left = '0';
    fxCv.style.bottom = '0';
    fxCv.style.height = `${FX_H}px`;
    fxCv.style.zIndex = '5';
    fxCv.style.pointerEvents = 'none';
    wrap.appendChild(fxCv);
    const fxCtx = typeof fxCv.getContext === 'function' ? fxCv.getContext('2d') : null;

    const spawnBurst = (x, y, count = 10) => {
      const cols = (COSMIC_DEC_TINT[sCfg.cosmicStyle] || COSMIC_DEC_TINT.nova).burst;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const sp = 28 + Math.random() * 68;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 28, life: 1, color: cols[i % cols.length], sz: 3 });
      }
    };
    const spawnBubble = (x, y, count = 2) => {
      const cols = (COSMIC_DEC_TINT[sCfg.cosmicStyle] || COSMIC_DEC_TINT.nova).burst;
      for (let i = 0; i < count; i++) {
        bubbles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y - Math.random() * 8,
          vx: (Math.random() - 0.5) * 14,
          vy: -(24 + Math.random() * 20),
          life: 1,
          color: cols[(i + 2) % cols.length],
          sz: i % 2 === 0 ? 5 : 4,
        });
      }
    };
    const addBeam = (ax, ay, bx, by, now, dur = 1900, petA = null, petB = null) => {
      beams.push({ ax, ay, bx, by, petA, petB, bornAt: now, until: now + dur });
      if (beams.length > 3) beams.shift();
    };

    const drawGrid = (c2, grid, pal, ox, oy, px, flip, halo) => {
      const h = grid.length, w = grid[0].length;
      if (halo) {
        c2.fillStyle = halo;
        const hl = Math.max(1, Math.round(px * 0.45));
        for (let r = 0; r < h; r++) {
          for (let c = 0; c < w; c++) {
            const ch = grid[r][flip ? w - 1 - c : c];
            if (ch === '.' || ch === ' ') continue;
            const eN = r === 0 || grid[r - 1][flip ? w - 1 - c : c] === '.';
            const eS = r === h - 1 || grid[r + 1][flip ? w - 1 - c : c] === '.';
            const eW = c === 0 || grid[r][flip ? w - c : c - 1] === '.';
            const eE = c === w - 1 || grid[r][flip ? w - 2 - c : c + 1] === '.';
            const x = Math.round(ox + c * px), y = Math.round(oy + r * px);
            if (eN) c2.fillRect(x, y - hl, px, hl);
            if (eS) c2.fillRect(x, y + px, px, hl);
            if (eW) c2.fillRect(x - hl, y, hl, px);
            if (eE) c2.fillRect(x + px, y, hl, px);
          }
        }
      }
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          const ch = grid[r][flip ? w - 1 - c : c];
          if (ch === '.' || ch === ' ' || !pal[ch]) continue;
          c2.fillStyle = pal[ch];
          c2.fillRect(Math.round(ox + c * px), Math.round(oy + r * px), px, px);
        }
      }
    };

    const activeIdsForCfg = (sw = 640) => {
      const sig = COSMIC_SIG_MAP[sCfg.cosmicStyle] || 'novaCat';
      if (sCfg.catCount === '1') return [sig];
      if (sCfg.catCount === '2') return [sig, sig === 'novaCat' ? 'voidClawd' : 'novaCat'];
      const widthMax = sw < 300 ? 2 : sw < 420 ? 3 : 4;
      if (widthMax >= 4) return COSMIC_ORDER.slice();
      const ordered = [sig, ...COSMIC_ORDER.filter((id) => id !== sig)];
      return ordered.slice(0, widthMax);
    };

    const isQuietNap = (now) =>
      Boolean(focusNap || sCfg.catQuietMode === 'nap' || (!streaming && !thinking && !awaitingDecision && !starOrb.active && treats.length === 0 && now >= laserUntil && now >= partyUntil && ufoState.mode === 'idle' && now - lastInteractAt > IDLE_NAP_AFTER_MS));

    // ── 4 Distinct Cosmic Sci-Fi Scene Toys (Portal / Hovering UFO / Holo-Turntable / Prism Telescope) ──
    const propById = {};
    let lastPropsKey = '';
    const propNodes = COSMIC_PROPS.map((sp) => {
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-cat-pet';
      cv.setAttribute('data-cosmic-prop', sp.id);
      cv.setAttribute('aria-hidden', 'true');
      cv.title = sp.title;
      const cw = Math.round((sp.rows[0].length + 2) * PPX);
      const ch = Math.round((sp.rows.length + 1) * PPX);
      cv.style.width = `${cw}px`;
      cv.style.height = `${ch}px`;
      cv.style.zIndex = sp.id === 'ufo' ? '5' : '1';
      cv.style.cursor = 'pointer';
      cv.style.pointerEvents = 'auto';
      wrap.appendChild(cv);

      const node = {
        ...sp,
        cv,
        ctx: typeof cv.getContext === 'function' ? cv.getContext('2d') : null,
        cw,
        ch,
        x: 24,
        y: sp.hoverY || 0,
        visible: true,
        drawnKey: '',
        cleanup: () => {},
      };
      propById[sp.id] = node;
      return node;
    });

    const pets = COSMIC_ORDER.map((id, idx) => {
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-cat-pet';
      cv.setAttribute('data-cosmic-pet', id);
      cv.setAttribute('aria-hidden', 'true');
      cv.style.width = `${PET_CW}px`;
      cv.style.height = `${PET_CH}px`;
      cv.style.zIndex = '4';
      cv.style.cursor = 'grab';
      cv.style.pointerEvents = 'auto';
      wrap.appendChild(cv);
      const now0 = nowMs();
      return {
        id,
        idx,
        cv,
        ctx: typeof cv.getContext === 'function' ? cv.getContext('2d') : null,
        visible: true,
        placed: false,
        x: 96 + idx * 124,
        y: 0,
        vx: 0,
        vy: 0,
        dir: idx % 2 === 0 ? 1 : -1,
        squishX: 1,
        squishY: 1,
        dragging: false,
        dragMoved: false,
        dragStartX: 0,
        dragStartY: 0,
        dragOffX: 0,
        dragOffY: 0,
        dragPrevX: 0,
        dragPrevY: 0,
        stackedOn: null,
        autoStackUntil: 0,
        exprOverride: null,
        exprUntil: 0,
        emote: '',
        emoteUntil: 0,
        action: 'idle',
        actionUntil: 0,
        targetProp: null,
        atProp: null,
        cuddleTarget: null,
        boopOffset: 0,
        boopBornAt: 0,
        boopUntil: 0,
        nextTwitch: now0 + 3200 + idx * 1400,
        twitchUntil: 0,
        rapidClicks: 0,
        lastClickAt: 0,
        rubEnergy: 0,
        lastRubX: 0,
        wanderAt: now0 + 2200 + idx * 1500,
        targetX: null,
        lastTx: '',
        lastSig: '',
        lastZ: '4',
        cleanup: () => {},
      };
    });
    let lastRimSig = '';
    let fxHasInk = false;
    let wrapRectCache = null;
    let wrapRectAt = 0;

    const setPetReaction = (p, expr, emote, now, dur = 1800, action = null) => {
      if (expr) { p.exprOverride = expr; p.exprUntil = now + dur; }
      if (emote) { p.emote = emote; p.emoteUntil = now + dur; }
      if (action) { p.action = action; p.actionUntil = now + dur; }
    };

    const applySizeMetrics = () => {
      szSpec = COSMIC_SIZE_SPECS[sCfg.mascotSize] || COSMIC_SIZE_SPECS.md;
      CPX = szSpec.cpx;
      PPX = szSpec.ppx;
      PET_CW = szSpec.cw;
      PET_CH = szSpec.ch;
      EPX = szSpec.epx;
      for (const p of pets) {
        p.cv.style.width = `${PET_CW}px`;
        p.cv.style.height = `${PET_CH}px`;
        p.lastSig = '';
        p.lastTx = '';
      }
      for (const pr of propNodes) {
        pr.cw = Math.round((pr.rows[0].length + 2) * PPX);
        pr.ch = Math.round((pr.rows.length + 1) * PPX);
        pr.cv.style.width = `${pr.cw}px`;
        pr.cv.style.height = `${pr.ch}px`;
        pr.drawnKey = '';
      }
      lastPropsKey = '';
    };

    const launchStarOrb = (originX, now, originY = -22) => {
      const sw = Math.max(220, readStageWidth());
      focusNap = false;
      starMoth.active = false;
      starMoth.hunterId = null;
      starOrb.active = true;
      starOrb.x = Math.max(24, Math.min(sw - 24, originX));
      starOrb.y = originY;
      starOrb.vx = (originX > sw * 0.5 ? -1 : 1) * (140 + Math.random() * 60);
      starOrb.vy = -135;
      starOrb.until = now + 10000;
      starOrb.lastHitId = null;
      starOrb.lastHitAt = 0;
      spawnBurst(starOrb.x, starOrb.y, 12);
      scheduleNext(true);
    };

    const triggerPortalWarp = (p, sw, now) => {
      const pr = propById.portal;
      const fromX = pr ? pr.x + pr.cw * 0.5 : p.x + PET_CW * 0.5;
      spawnBurst(fromX, -18, 12);
      const destX = Math.max(24, Math.min(sw - PET_CW - 28, Math.round(sw * (0.62 + Math.random() * 0.22))));
      p.x = destX;
      p.y = -36;
      p.vy = -65;
      p.vx = -(32 + Math.random() * 30);
      p.dir = -1;
      p.squishX = 0.84;
      p.squishY = 1.22;
      p.atProp = null;
      p.targetProp = null;
      p.targetX = null;
      setPetReaction(p, 'starry', 'star', now, 1800, 'pounce');
      spawnBurst(destX + PET_CW * 0.5, -34, 14);
      addBeam(fromX, -18, destX + PET_CW * 0.5, -34, now, 750);
    };

    const triggerUfoBeam = (targetPet, now) => {
      const pr = propById.ufo;
      if (!pr || !pr.visible || !targetPet || !targetPet.visible) return;
      focusNap = false;
      targetPet.targetX = null;
      targetPet.targetProp = null;
      targetPet.atProp = null;
      targetPet.stackedOn = null;
      targetPet.vx = 0;
      ufoState.mode = 'approach';
      ufoState.targetId = targetPet.id;
      ufoState.curX = pr.x;
      ufoState.homeX = pr.x;
      ufoState.bornAt = now;
      ufoState.until = now + 2600;
      ufoState.droppedTreat = false;
      setPetReaction(targetPet, 'starry', 'bang', now, 2200);
      scheduleNext(true);
    };

    const spawnStarMoth = (sw, now) => {
      const fromLeft = Math.random() < 0.5;
      starMoth.active = true;
      starMoth.fleeing = false;
      starMoth.x = fromLeft ? 28 : sw - 34;
      starMoth.baseY = -(24 + Math.round(Math.random() * 10));
      starMoth.y = starMoth.baseY;
      starMoth.vx = (fromLeft ? 1 : -1) * (32 + Math.random() * 14);
      starMoth.phase = Math.random() * Math.PI * 2;
      starMoth.until = now + 8200 + Math.random() * 2400;
      starMoth.hunterId = null;
    };

    const drawProps = (sw, force = false) => {
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const sk = sCfg.cosmicStyle;
      const isDec = awaitingDecision ? 1 : 0;
      const key = `${sw}:${curDpr}:${sk}:${isDec}:${sCfg.catProps}:${sCfg.mascotSize}:${sw < 420 ? 1 : 0}`;
      if (!force && key === lastPropsKey) return;
      lastPropsKey = key;

      const enabled = sCfg.catProps !== 'off';
      const compact = sw < 420;
      const basePal = COSMIC_PROP_PALS[sk] || COSMIC_PROP_PALS.nova;
      const decInfo = COSMIC_DEC_TINT[sk] || COSMIC_DEC_TINT.nova;
      const pal = isDec ? { ...basePal, c: decInfo.hi, p: decInfo.a, y: decInfo.hi } : basePal;

      for (const pr of propNodes) {
        const show = enabled && (!compact || pr.compactVisible);
        pr.visible = show;
        pr.cv.style.display = show ? '' : 'none';
        if (!show) continue;

        const minX = 14;
        const maxX = Math.max(minX + 4, sw - minX - pr.cw);
        const homeX = pr.id === 'portal'
          ? Math.min(maxX, Math.max(minX, Math.round(sw * pr.pct)))
          : Math.max(minX, Math.min(maxX, Math.round(sw * pr.pct - pr.cw * 0.5)));
        if (pr.id === 'ufo') {
          ufoState.homeX = homeX;
          if (ufoState.mode === 'idle') {
            pr.x = homeX;
            ufoState.curX = homeX;
          }
        } else {
          pr.x = homeX;
        }
        const tx = `translate3d(${Math.round(pr.x)}px,${Math.round(pr.y || 0)}px,0)`;
        if (pr.cv.style.transform !== tx) pr.cv.style.transform = tx;

        const dKey = `${curDpr}:${sk}:${isDec}:${PPX}`;
        if (pr.ctx && (force || pr.drawnKey !== dKey || pr.cv.width === 0)) {
          pr.drawnKey = dKey;
          const pw = Math.round(pr.cw * curDpr);
          const ph = Math.round(pr.ch * curDpr);
          pr.cv.width = pw;
          pr.cv.height = ph;
          pr.ctx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
          pr.ctx.clearRect(0, 0, pr.cw, pr.ch);
          pr.ctx.imageSmoothingEnabled = false;
          drawGrid(pr.ctx, pr.rows, pal, PPX, PPX, PPX, false, isDec ? decInfo.a + '55' : pal.halo);
        }
      }
    };

    const propAnchorX = (p, propId, sw) => {
      const pr = propById[propId];
      if (!pr || !pr.visible) return p.x;
      const minX = 12;
      const maxX = Math.max(minX + 8, sw - PET_CW - 12);
      let tx = pr.x + pr.cw * 0.5 - PET_CW * 0.5;
      if (propId === 'portal') tx = pr.x + pr.cw * 0.5 - PET_CW * 0.5 + 4;
      else if (propId === 'turntable') tx = pr.x - PET_CW + 6;
      else if (propId === 'telescope') tx = pr.x - PET_CW + 4;
      return Math.max(minX, Math.min(maxX, Math.round(tx)));
    };

    const arriveAtProp = (p, propId, now) => {
      const sw = Math.max(220, readStageWidth());
      p.targetX = null;
      p.targetProp = null;
      p.atProp = propId;
      p.vx = 0;
      if (propId === 'portal') {
        triggerPortalWarp(p, sw, now);
      } else if (propId === 'turntable') {
        p.dir = 1;
        partyUntil = Math.max(partyUntil, now + 3200);
        setPetReaction(p, 'happy', 'note', now, 2800, p.id === 'voidClawd' ? 'cheer' : 'dance');
        p.wanderAt = now + 3400;
        const pr = propById.turntable;
        if (pr) spawnBurst(pr.x + pr.cw * 0.5, -14, 6);
      } else if (propId === 'ufo') {
        triggerUfoBeam(p, now);
      } else if (propId === 'telescope') {
        p.dir = 1;
        setPetReaction(p, 'starry', 'star', now, 1800, p.id === 'voidClawd' ? 'cheer' : 'idle');
        p.wanderAt = now + 2200;
      }
    };

    const sendPetToProp = (p, propId, now, fromClick) => {
      const pr = propById[propId];
      if (!pr || !pr.visible) return;
      const sw = Math.max(220, readStageWidth());
      drawProps(sw);
      p.stackedOn = null;
      p.atProp = null;
      p.cuddleTarget = null;
      if (p.y < 0 && p.vy === 0) p.y = 0;
      const tx = propAnchorX(p, propId, sw);
      if (Math.abs(tx - p.x) <= 10) {
        p.x = tx;
        arriveAtProp(p, propId, now);
      } else {
        p.targetX = tx;
        p.targetProp = propId;
        p.dir = tx > p.x ? 1 : -1;
        p.action = 'walk';
        p.actionUntil = now + 6000;
        if (fromClick) { p.emote = 'star'; p.emoteUntil = now + 900; }
      }
    };

    for (const pr of propNodes) {
      const onPropDown = (ev) => {
        if (disposed || peekHidden || !pr.visible) return;
        ev?.stopPropagation?.();
        ev?.preventDefault?.();
        const now = nowMs();
        lastInteractAt = now;
        const sw = Math.max(220, readStageWidth());
        if (pr.id === 'telescope') {
          focusNap = false;
          if (starOrb.active) {
            // Second click while comet is active -> 3-star mini Meteor Shower!
            for (let k = 0; k < 3; k++) {
              treats.push({
                x: Math.max(36, Math.min(sw - 36, sw * (0.28 + k * 0.20) + (Math.random() - 0.5) * 24)),
                y: -(56 + k * 14),
                vx: -(24 + Math.random() * 26),
                vy: 10,
                eaten: false,
              });
            }
            spawnBurst(pr.x + 2, -pr.ch + 2, 14);
            scheduleNext(true);
            return;
          }
          launchStarOrb(pr.x + 2, now, -Math.max(18, pr.ch - 2));
          return;
        }
        if (pr.id === 'turntable') {
          focusNap = false;
          partyUntil = now + 5500;
          lastPartyNoteAt = 0;
          spawnBurst(pr.x + pr.cw * 0.5, -14, 12);
          for (const p of pets) {
            if (!p.visible || p.dragging) continue;
            p.vy = -85;
            setPetReaction(p, 'happy', 'note', now, 2800, p.id === 'voidClawd' ? 'cheer' : 'dance');
            if (p.id === 'astralJelly') spawnBubble(p.x + PET_CW * 0.5, -24, 3);
          }
          scheduleNext(true);
          return;
        }
        if (pr.id === 'ufo') {
          focusNap = false;
          let best = null;
          let bestD = Infinity;
          for (const p of pets) {
            if (!p.visible || p.dragging) continue;
            const d = Math.abs(p.x + PET_CW * 0.5 - (pr.x + pr.cw * 0.5));
            if (d < bestD) { bestD = d; best = p; }
          }
          if (best) triggerUfoBeam(best, now);
          return;
        }
        if (pr.id === 'portal') {
          if (now - lastPortalClickAt < 420) {
            lastPortalClickAt = 0;
            focusNap = !focusNap;
            for (const p of pets) {
              if (!p.visible || p.dragging) continue;
              p.targetX = null; p.targetProp = null; p.atProp = null; p.stackedOn = null;
              if (focusNap) setPetReaction(p, 'sleep', 'zzz', now, 12000);
              else setPetReaction(p, 'happy', 'star', now, 1200);
            }
            spawnBurst(pr.x + pr.cw * 0.5, -18, 10);
            scheduleNext(true);
            return;
          }
          lastPortalClickAt = now;
          focusNap = false;
          let best = null;
          let bestD = Infinity;
          for (const p of pets) {
            if (!p.visible || p.dragging) continue;
            const d = Math.abs(p.x + PET_CW * 0.5 - (pr.x + pr.cw * 0.5)) - (p.id === 'novaCat' ? 28 : 0);
            if (d < bestD) { bestD = d; best = p; }
          }
          if (best) {
            if (Math.abs(best.x - (pr.x + pr.cw * 0.5 - PET_CW * 0.5)) < 80) {
              triggerPortalWarp(best, sw, now);
            } else {
              sendPetToProp(best, 'portal', now, true);
            }
          }
          scheduleNext(true);
        }
      };
      pr.cv.addEventListener('pointerdown', onPropDown);
      pr.cleanup = () => pr.cv.removeEventListener('pointerdown', onPropDown);
    }

    const pickClearSpot = (p, sw) => {
      const minX = sCfg.catProps !== 'off' ? 46 : 16;
      const maxX = Math.max(minX + 16, sw - PET_CW - (sCfg.catProps !== 'off' ? 44 : 16));
      let bestX = Math.max(minX, Math.min(maxX, p.x));
      let bestScore = -1e9;
      for (let tries = 0; tries < 14; tries++) {
        const cand = Math.round(minX + Math.random() * (maxX - minX));
        let nearestPet = Infinity;
        for (const o of pets) {
          if (!o.visible || o === p) continue;
          nearestPet = Math.min(nearestPet, Math.abs(cand - o.x));
        }
        let propPenalty = 0;
        for (const pr of propNodes) {
          if (!pr.visible || pr.id === 'ufo') continue;
          const overlap = Math.min(cand + PET_CW - 8, pr.x + pr.cw + 4) - Math.max(cand + 8, pr.x - 4);
          if (overlap > 0) propPenalty += 120 + overlap * 2;
        }
        const score = Math.min(nearestPet, 130) - propPenalty;
        if (score > bestScore) {
          bestScore = score;
          bestX = cand;
        }
      }
      return bestX;
    };

    const syncVisibility = (sw) => {
      const w = Math.max(220, sw || 640);
      drawProps(w);
      const ids = activeIdsForCfg(w);
      const propsOn = sCfg.catProps !== 'off';
      const portalRight = propsOn && propById.portal?.visible ? propById.portal.x + propById.portal.cw + 8 : 16;
      const ufoRight = propsOn && propById.ufo?.visible ? propById.ufo.x + propById.ufo.cw + 4 : portalRight;
      const deckLeft = propsOn && propById.turntable?.visible ? propById.turntable.x - PET_CW - 4 : w - PET_CW - 44;
      const scopeLeft = propsOn && propById.telescope?.visible ? propById.telescope.x - PET_CW - 6 : w - PET_CW - 16;
      const leftBound = Math.max(14, ufoRight < deckLeft - 110 ? ufoRight : portalRight);
      const rightBound = Math.max(leftBound + 48, deckLeft > leftBound + 90 ? deckLeft : scopeLeft);
      const span = Math.max(48, rightBound - leftBound);
      for (const p of pets) {
        const ord = ids.indexOf(p.id);
        const vis = ord >= 0;
        p.visible = vis;
        p.cv.style.display = vis ? '' : 'none';
        if (vis && (!p.placed || p.x < 8 || p.x > w - PET_CW - 8 || ids.length === 1)) {
          if (ids.length === 1) {
            p.x = Math.max(12, Math.min(scopeLeft, Math.round(leftBound + span * 0.72)));
          } else {
            const t = ord / Math.max(1, ids.length - 1);
            p.x = Math.max(12, Math.min(w - PET_CW - 12, Math.round(leftBound + span * t)));
          }
          p.placed = true;
        }
        if (!vis) {
          p.stackedOn = null;
          p.dragging = false;
          p.targetProp = null;
          p.atProp = null;
        }
      }
    };

    const paintPet = (p, now, sec) => {
      if (!p.visible || !p.ctx) return;
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const pw = Math.round(PET_CW * curDpr);
      const ph = Math.round(PET_CH * curDpr);
      if (p.cv.width !== pw || p.cv.height !== ph) {
        p.cv.width = pw;
        p.cv.height = ph;
        p.lastSig = '';
      }
      let boopDx = 0;
      if (now < p.boopUntil && p.boopOffset) {
        const bp = Math.max(0, Math.min(1, (now - p.boopBornAt) / Math.max(1, p.boopUntil - p.boopBornAt)));
        boopDx = Math.round(Math.sin(bp * Math.PI) * p.boopOffset);
      }
      const tx = `translate3d(${Math.round(p.x + boopDx)}px,${Math.round(p.y)}px,0)`;
      if (p.lastTx !== tx) {
        p.lastTx = tx;
        p.cv.style.transform = tx;
      }
      const isLifted = Boolean(p.dragging && p.dragMoved);
      const isBeamed = ufoState.mode === 'beam' && ufoState.targetId === p.id;
      const isParty = now < partyUntil && !isLifted && !isBeamed;
      const nextZ = isLifted ? '6' : p.stackedOn || isBeamed ? '5' : '4';
      if (p.lastZ !== nextZ) {
        p.lastZ = nextZ;
        p.cv.style.zIndex = nextZ;
      }

      const napNow = isQuietNap(now);
      const isStream = streaming || now < typingUntil;
      const isDec = awaitingDecision && !napNow;
      const sk = sCfg.cosmicStyle;
      const decInfo = COSMIC_DEC_TINT[sk] || COSMIC_DEC_TINT.nova;
      const reduced = getReducedMotion();

      const walkingNow = !isLifted && !isBeamed && !p.stackedOn && Math.abs(p.vx) > 3.5;
      const activeAction = isLifted ? 'dangle'
        : isBeamed ? 'pounce'
        : p.y < -5 ? 'pounce'
        : walkingNow ? 'walk'
        : isParty ? (p.id === 'voidClawd' ? 'cheer' : 'dance')
        : now < p.actionUntil ? p.action
        : 'idle';

      let expr = 'normal';
      if (isLifted) expr = 'surprised';
      else if (isBeamed) expr = 'starry';
      else if (p.exprOverride && now < p.exprUntil) expr = p.exprOverride;
      else if (hasError) expr = 'surprised';
      else if (napNow) expr = 'sleep';
      else if (now < laserUntil || treats.length > 0 || starOrb.active || (starMoth.active && starMoth.hunterId === p.id)) expr = 'starry';
      else if (isStream || isParty) expr = 'happy';
      else if (Math.sin(sec * 1.15 + p.idx * 2.1) > 0.965) expr = 'blink';

      const worldLookDx = walkingNow
        ? (p.dir > 0 ? 1 : -1)
        : pointerIn
        ? (pointerX < p.x + PET_CW * 0.5 - 24 ? -1 : pointerX > p.x + PET_CW * 0.5 + 24 ? 1 : 0)
        : 0;
      const earTwitch = !reduced && now < p.twitchUntil;
      let em = now < p.emoteUntil ? p.emote : '';
      if (!em) {
        if (expr === 'sleep') em = 'zzz';
        else if (expr === 'surprised') em = 'bang';
        else if (expr === 'dizzy') em = 'anger';
        else if (expr === 'starry') em = 'star';
        else if (isParty || activeAction === 'groom') em = 'note';
        else if (isDec) em = 'q';
      }
      const emBob = em && !reduced ? Math.round(Math.sin(sec * 6.5 + p.idx) * 1.6) : 0;
      const walkBeat = walkingNow && !reduced ? Math.floor((sec * 7.8) + p.idx * 0.9) % 4 : 1;
      const animTick = p.id === 'novaCat'
        ? ((isStream || isParty) && !reduced ? Math.floor(sec * 12) % 8 : activeAction === 'wiggle' ? Math.floor(sec * 14) % 4 : walkingNow ? walkBeat : Math.floor(sec * 3.5) % 4)
        : p.id === 'voidClawd'
        ? (expr === 'surprised' ? Math.floor(sec * 14) % 2 : walkingNow ? walkBeat % 2 : activeAction === 'cheer' || activeAction === 'eat' ? Math.floor(sec * 7) % 2 : Math.floor(sec * 2.5) % 2)
        : p.id === 'lumiPrism'
        ? (expr === 'sleep' ? 0 : Math.floor(sec * (expr === 'surprised' ? 14 : isStream || isParty || activeAction === 'resonate' ? 10 : 5)) % 24)
        : (expr === 'sleep' ? 0 : Math.floor(sec * (isStream || isParty || activeAction === 'resonate' ? 9 : 4.5)) % 12);

      // CRITICAL FIX: COSMIC_CAT_BASE faces LEFT naturally (head left, tail right), so dir > 0 flips RIGHT!
      const flipFlag = p.id === 'novaCat' ? (p.dir > 0 && !isLifted ? 1 : 0) : 0;
      const tiltQ = reduced || isLifted || expr === 'sleep' || p.id === 'novaCat' || p.id === 'voidClawd'
        ? 0
        : Math.round(Math.max(-0.12, Math.min(0.12, p.vx * 0.002)) * 25);
      const sqKey = `${Math.round(p.squishX * 20)},${Math.round(p.squishY * 20)}`;
      const sig = `${curDpr}|${CPX}|${sk}|${isDec ? 1 : 0}|${expr}|${activeAction}|${worldLookDx}|${flipFlag}|${earTwitch ? 1 : 0}|${isStream ? 1 : 0}|${isParty ? 1 : 0}|${thinking ? 1 : 0}|${em}|${emBob}|${animTick}|${tiltQ}|${sqKey}`;
      if (p.lastSig === sig) return;
      p.lastSig = sig;

      const c2 = p.ctx;
      c2.setTransform(curDpr, 0, 0, curDpr, 0, 0);
      c2.clearRect(0, 0, PET_CW, PET_CH);
      c2.imageSmoothingEnabled = false;
      c2.save();
      c2.translate(PET_CW * 0.5, PET_CH - 1);
      if (tiltQ !== 0 && typeof c2.rotate === 'function') c2.rotate(tiltQ / 25);
      c2.scale(p.squishX, p.squishY);

      let topLocal = -16 * CPX;
      const px = CPX;
      const danceBob = isParty && !reduced ? Math.abs(Math.round(Math.sin(sec * 10 + p.idx * 0.9) * px * 1.25)) : 0;
      if (p.id === 'novaCat') {
        const flip = flipFlag === 1;
        const localLook = flip ? -worldLookDx : worldLookDx;
        const g = cosmicCatGrid(expr, localLook, sec, activeAction, walkBeat, earTwitch);
        const bp = COSMIC_CAT_PALS[sk] || COSMIC_CAT_PALS.nova;
        const pal = isDec ? { ...bp, c: decInfo.hi, t: decInfo.a, l: decInfo.a } : bp;
        const gaitBob = !reduced && activeAction === 'walk' && (walkBeat === 0 || walkBeat === 2) ? Math.max(1.5, px * 0.8) : 0;
        const streamBob = isStream && !reduced ? Math.abs(Math.round(Math.sin(sec * 12) * px)) : 0;
        const eatBob = activeAction === 'eat' && !reduced && Math.floor(sec * 5.2) % 2 === 0 ? -1 : 0;
        const w = g[0].length * px, h = g.length * px;
        topLocal = -h - Math.max(gaitBob, streamBob, danceBob) - eatBob;
        drawGrid(c2, g, pal, -w * 0.5, topLocal, px, flip, isDec ? decInfo.a + '70' : bp.halo);
        if (isStream && expr !== 'sleep') {
          c2.fillStyle = pal.c;
          c2.fillRect(-5 * px, -2 * px, 10 * px, px);
          c2.fillStyle = pal.p;
          c2.fillRect(-4 * px + ((Math.floor(sec * 16) % 4) * 2.2 * px), -3 * px, px, px);
        }
      } else if (p.id === 'voidClawd') {
        const g = cosmicClawdGrid(expr, worldLookDx, sec, activeAction, thinking, walkBeat);
        const bp = COSMIC_CLAWD_PALS[sk] || COSMIC_CLAWD_PALS.nova;
        const pal = isDec ? { ...bp, c: decInfo.hi, p: decInfo.a, l: decInfo.a } : bp;
        const gaitBob = !reduced && activeAction === 'walk' && walkBeat % 2 === 0 ? 1.4 : 0;
        const streamBob = isStream && !reduced ? Math.abs(Math.round(Math.sin(sec * 11 + 1) * px)) : 0;
        const w = g[0].length * px, h = g.length * px;
        topLocal = -h - Math.max(gaitBob, streamBob, danceBob);
        drawGrid(c2, g, pal, -w * 0.5, topLocal, px, false, isDec ? decInfo.a + '70' : bp.halo);
      } else if (p.id === 'lumiPrism') {
        const g = cosmicLumiGrid(expr, worldLookDx, sec);
        const bp = COSMIC_LUMI_PALS[sk] || COSMIC_LUMI_PALS.nova;
        const pal = isDec ? { ...bp, c: decInfo.hi, b: decInfo.a, p: decInfo.a } : bp;
        const fl = expr === 'sleep' ? px : Math.round((Math.sin(sec * (isStream || isParty || activeAction === 'resonate' ? 5.6 : 2.6)) * 1.4 + 1.8) * px);
        const w = g[0].length * px, h = g.length * px;
        topLocal = -h - fl;
        if ((thinking || expr === 'dizzy' || activeAction === 'resonate') && !reduced) {
          const sh = Math.round(Math.sin(sec * 9) * 1.4 * px);
          c2.save(); c2.globalAlpha = 0.34;
          drawGrid(c2, g, { ...pal, c: bp.p, b: bp.p, v: bp.p }, -w * 0.5 - sh, topLocal, px, false, null);
          drawGrid(c2, g, { ...pal, c: bp.c, b: bp.c, v: bp.c }, -w * 0.5 + sh, topLocal, px, false, null);
          c2.restore();
        }
        drawGrid(c2, g, pal, -w * 0.5, topLocal, px, false, isDec ? decInfo.a + '70' : bp.halo);
        if (expr !== 'sleep') {
          const ang = sec * (expr === 'surprised' ? 8 : isStream || isParty || activeAction === 'resonate' ? 5.4 : 2.1);
          for (let k = 0; k < 2; k++) {
            const a = ang + k * Math.PI;
            const front = Math.sin(a) >= 0;
            const sz = Math.max(2, Math.round((front ? 1.55 : 1.15) * px));
            c2.fillStyle = k === 0 ? (isDec ? decInfo.hi : pal.c) : (isDec ? decInfo.a : pal.p);
            c2.fillRect(Math.round(Math.cos(a) * 8.4 * px), Math.round(topLocal + 7 * px + Math.sin(a) * 2.2 * px), sz, sz);
          }
        }
      } else {
        const fIdx = expr === 'sleep' || reduced ? 0 : Math.floor(sec * (isStream || isParty || activeAction === 'resonate' ? 6.5 : 3)) % 3;
        const g = cosmicJellyGrid(expr, fIdx, worldLookDx, sec);
        const bp = COSMIC_JELLY_PALS[sk] || COSMIC_JELLY_PALS.nova;
        const pal = isDec ? { ...bp, c: decInfo.hi, p: decInfo.a, m: decInfo.a } : bp;
        const wave = Math.sin(sec * (isStream || isParty || activeAction === 'resonate' ? 5.4 : 2.3) + 1.4);
        const fl = expr === 'sleep' ? 0 : Math.round((wave * 1.4 + 1.8) * px);
        const w = g[0].length * px, h = g.length * px;
        topLocal = -h - fl;
        c2.save();
        if (expr !== 'sleep' && !reduced) {
          c2.scale(1 - wave * 0.04, 1 + wave * 0.04);
        }
        drawGrid(c2, g, pal, -w * 0.5, topLocal, px, false, isDec ? decInfo.a + '70' : bp.halo);
        c2.restore();
      }

      if (em && COSMIC_EMOTES[em]) {
        const eg = COSMIC_EMOTES[em];
        const epal = { p: decInfo.burst[0], c: decInfo.burst[2], w: '#ffffff', g: decInfo.hi };
        drawGrid(c2, eg, epal, -(eg[0].length * EPX) * 0.5, topLocal - eg.length * EPX - 2 + emBob, EPX, false, null);
      }
      c2.restore();
    };

    const paintFx = (sw, now) => {
      if (!fxCtx) return;
      const ufoBeamOn = ufoState.mode === 'beam' && propById.ufo?.visible;
      const partyActive = now < partyUntil && propById.turntable?.visible;
      const hasInk = treats.length > 0 || particles.length > 0 || bubbles.length > 0 || notes.length > 0 || beams.length > 0 || starOrb.active || starMoth.active || ufoBeamOn || partyActive || (now < laserUntil && pointerIn);
      if (!hasInk && !fxHasInk) return;
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const w = Math.max(220, sw || 640);
      const pw = Math.round(w * curDpr);
      const ph = Math.round(FX_H * curDpr);
      if (fxCv.width !== pw || fxCv.height !== ph) {
        fxCv.style.width = `${w}px`;
        fxCv.width = pw;
        fxCv.height = ph;
      }
      fxCtx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
      fxCtx.clearRect(0, 0, w, FX_H);
      fxCtx.imageSmoothingEnabled = false;
      fxHasInk = hasInk;
      if (!hasInk) return;

      const sk = sCfg.cosmicStyle;
      const decInfo = COSMIC_DEC_TINT[sk] || COSMIC_DEC_TINT.nova;
      const ppal = COSMIC_PROP_PALS[sk] || COSMIC_PROP_PALS.nova;

      // Mini-UFO Zero-Gravity Cone Tractor Beam!
      if (ufoBeamOn) {
        const pr = propById.ufo;
        const cx = Math.round(pr.x + pr.cw * 0.5);
        const topY = Math.round(FX_H + pr.y - 2);
        const botY = FX_H;
        const rows = Math.max(8, Math.floor((botY - topY) / 3));
        for (let r = 0; r < rows; r++) {
          const u = r / rows;
          const halfW = Math.round(4 + u * 16);
          const scan = ((r + Math.floor(now / 70)) % 4 === 0) ? 0.34 : 0.14;
          fxCtx.globalAlpha = scan * (1 - u * 0.35);
          fxCtx.fillStyle = r % 2 === 0 ? decInfo.burst[2] : decInfo.burst[1];
          fxCtx.fillRect(cx - halfW, topY + r * 3, halfW * 2, 2);
        }
        fxCtx.globalAlpha = 1;
      }

      // Holo-Turntable Party Neon Equalizer Pulses
      if (partyActive) {
        const pr = propById.turntable;
        const bx = Math.round(pr.x + pr.cw * 0.5);
        const by = FX_H - pr.ch - 2;
        for (let k = 0; k < 4; k++) {
          const h = 2 + Math.round((0.5 + 0.5 * Math.sin(now * 0.018 + k * 1.4)) * 7);
          fxCtx.fillStyle = decInfo.burst[k % decInfo.burst.length];
          fxCtx.fillRect(bx - 8 + k * 5, by - h, 3, h);
        }
      }

      // Optical Resonance & Portal Warp Starlight Beams
      for (const bm of beams) {
        const pA = bm.petA ? pets.find((x) => x.id === bm.petA && x.visible) : null;
        const pB = bm.petB ? pets.find((x) => x.id === bm.petB && x.visible) : null;
        const x1 = pA ? pA.x + PET_CW * 0.5 : bm.ax;
        const y1 = FX_H + (pA ? pA.y - Math.round(PET_CH * 0.45) : bm.ay);
        const x2 = pB ? pB.x + PET_CW * 0.5 : bm.bx;
        const y2 = FX_H + (pB ? pB.y - Math.round(PET_CH * 0.45) : bm.by);
        const prog = Math.max(0, Math.min(1, (now - bm.bornAt) / Math.max(1, bm.until - bm.bornAt)));
        const fade = Math.sin(prog * Math.PI);
        const steps = 11;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const arc = Math.sin(u * Math.PI) * 11;
          const bx = Math.round(x1 + (x2 - x1) * u);
          const by = Math.round(y1 + (y2 - y1) * u - arc);
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.016 - i * 0.7);
          fxCtx.globalAlpha = Math.max(0.08, fade * (0.35 + pulse * 0.65));
          fxCtx.fillStyle = i % 2 === 0 ? decInfo.burst[2] : decInfo.burst[0];
          fxCtx.fillRect(bx - 1, by - 1, 3, 3);
        }
      }
      fxCtx.globalAlpha = 1;

      // Floating Pixel Music Notes (Holo-Turntable Beat Party!)
      for (const nt of notes) {
        fxCtx.globalAlpha = Math.max(0, nt.life);
        drawGrid(fxCtx, COSMIC_EMOTES.note, { c: nt.color }, Math.round(nt.x), Math.round(FX_H + nt.y), 1.5, false, null);
      }
      fxCtx.globalAlpha = 1;

      // Stardust Cookie / Wish-Star Treats
      for (const tr of treats) {
        const tx = Math.round(tr.x);
        const ty = Math.round(FX_H + tr.y - 5);
        fxCtx.fillStyle = 'rgba(245,208,169,0.32)';
        fxCtx.fillRect(tx - 5, ty - 5, 10, 10);
        fxCtx.fillStyle = '#fde68a';
        fxCtx.fillRect(tx - 4, ty - 4, 8, 8);
        fxCtx.fillStyle = decInfo.burst[0];
        fxCtx.fillRect(tx - 2, ty - 1, 2, 2);
        fxCtx.fillStyle = decInfo.burst[2];
        fxCtx.fillRect(tx + 1, ty, 2, 2);
        fxCtx.fillStyle = '#ffffff';
        fxCtx.fillRect(tx - 1, ty - 3, 2, 2);
      }

      // Shooting Comet / Prism Pinball (launched from Prism Telescope!)
      if (starOrb.active) {
        const ox = Math.round(starOrb.x - 4);
        const oy = Math.round(FX_H + starOrb.y - 8);
        const spd = Math.hypot(starOrb.vx, starOrb.vy);
        if (spd > 30) {
          for (let t = 1; t <= 4; t++) {
            fxCtx.globalAlpha = 0.55 - t * 0.11;
            fxCtx.fillStyle = decInfo.burst[t % decInfo.burst.length];
            const tx = Math.round(starOrb.x - (starOrb.vx / spd) * t * 5);
            const ty = Math.round(FX_H + starOrb.y - 4 - (starOrb.vy / spd) * t * 5);
            const sz = Math.max(2, 5 - t);
            fxCtx.fillRect(tx, ty, sz, sz);
          }
          fxCtx.globalAlpha = 1;
        }
        drawGrid(fxCtx, COSMIC_ORB_SPRITE, ppal, ox, oy, Math.max(1.5, PPX), false, ppal.halo);
      }

      // Starlight Moth / Butterfly
      if (starMoth.active) {
        const mf = COSMIC_MOTH_FRAMES[Math.floor(now / 140) % 2];
        drawGrid(fxCtx, mf, ppal, Math.round(starMoth.x - 5), Math.round(FX_H + starMoth.y - 4), Math.max(1.5, PPX), starMoth.vx < 0, ppal.halo);
      }

      // Starlight Laser Pointer
      if (now < laserUntil && pointerIn) {
        fxCtx.fillStyle = 'rgba(244,63,94,0.34)';
        fxCtx.beginPath();
        fxCtx.arc(pointerX, FX_H - 12, 7, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.fillStyle = '#fb7185';
        fxCtx.beginPath();
        fxCtx.arc(pointerX, FX_H - 12, 3, 0, Math.PI * 2);
        fxCtx.fill();
      }

      // Rising Hollow Starlight Bubbles (Astral Jelly)
      for (const bb of bubbles) {
        const bx = Math.round(bb.x);
        const by = Math.round(FX_H + bb.y);
        const s = bb.sz;
        fxCtx.globalAlpha = Math.max(0, bb.life * 0.85);
        fxCtx.fillStyle = bb.color;
        fxCtx.fillRect(bx, by, s, 1);
        fxCtx.fillRect(bx, by + s - 1, s, 1);
        fxCtx.fillRect(bx, by, 1, s);
        fxCtx.fillRect(bx + s - 1, by, 1, s);
        fxCtx.fillStyle = '#ffffff';
        fxCtx.fillRect(bx + 1, by + 1, 1, 1);
      }

      // 4px Stardust Burst Particles
      for (const pt of particles) {
        fxCtx.globalAlpha = Math.max(0, pt.life);
        fxCtx.fillStyle = pt.color;
        fxCtx.fillRect(Math.round(pt.x), Math.round(FX_H + pt.y), pt.sz, pt.sz);
      }
      fxCtx.globalAlpha = 1;
    };

    const publishRim = (activeNow, sw, now) => {
      if (!win) return;
      if (!activeNow) {
        lastRimSig = '';
        if (win.__agPrismCatRimState && win.__agPrismCatRimState.active) {
          win.__agPrismCatRimState = { active: false, ts: now || nowMs(), cats: [] };
          try { win.__agPrismNotifyCatRim?.(); } catch (_) {}
        }
        return;
      }
      const w = Math.max(220, sw || 640);
      const list = [];
      let sig = '';
      for (const p of pets) {
        if (!p.visible) continue;
        const nx = Math.max(0.02, Math.min(0.98, (p.x + PET_CW * 0.5) / w));
        const mv = Boolean(p.dragging || Math.abs(p.vx) > 2 || Math.abs(p.vy) > 2);
        list.push({ nx, breed: p.id, active: true, moving: mv });
        sig += `${p.id}:${Math.round(nx * 200)}:${mv ? 1 : 0};`;
      }
      win.__agPrismCatRimState = { active: list.length > 0, ts: now || nowMs(), cats: list };
      if (sig !== lastRimSig) {
        lastRimSig = sig;
        try { win.__agPrismNotifyCatRim?.(); } catch (_) {}
      }
    };

    const shouldSuspend = () => Boolean(disposed || !running || pausedPower || peekHidden || isVramSleepState() || isWindowBlurred());
    const cancelSched = () => {
      if (rafTimer !== null) {
        try { clearTimeout(rafTimer); } catch (_) {}
        rafTimer = null;
      }
    };

    const cancelAllDrags = () => {
      let had = false;
      for (const p of pets) {
        if (p.dragging) {
          p.dragging = false;
          p.cv.style.cursor = 'grab';
          had = true;
        }
      }
      if (had) onDragStateChange(false);
    };
    const unregisterDragRelease = registerDragRelease(cancelAllDrags);

    const triggerSocialEncounter = (a, b, now) => {
      lastSocialAt = now;
      a.targetX = b.targetX = null;
      a.targetProp = b.targetProp = null;
      a.vx = 0; b.vx = 0;
      const aLeft = a.x <= b.x;
      a.dir = aLeft ? 1 : -1;
      b.dir = -a.dir;
      a.boopOffset = aLeft ? 4 : -4;
      b.boopOffset = -a.boopOffset;
      a.boopBornAt = b.boopBornAt = now;
      a.boopUntil = b.boopUntil = now + 460;
      const pair = [a.id, b.id].sort().join('+');
      const midX = (a.x + b.x + PET_CW) * 0.5;
      if (pair === 'astralJelly+lumiPrism') {
        setPetReaction(a, 'starry', 'star', now, 2200, 'resonate');
        setPetReaction(b, 'happy', 'heart', now, 2200, 'resonate');
        addBeam(a.x + PET_CW * 0.5, -28, b.x + PET_CW * 0.5, -28, now, 2100, a.id, b.id);
        const jel = a.id === 'astralJelly' ? a : b;
        spawnBubble(jel.x + PET_CW * 0.5, -30, 4);
        spawnBurst(midX, -32, 10);
      } else if (pair === 'novaCat+voidClawd') {
        const cat = a.id === 'novaCat' ? a : b;
        const crab = a.id === 'voidClawd' ? a : b;
        setPetReaction(cat, 'happy', 'heart', now, 2000, 'idle');
        setPetReaction(crab, 'happy', 'note', now, 2000, 'cheer');
        cat.vy = -105; crab.vy = -95;
        cat.squishX = 0.88; cat.squishY = 1.14;
        spawnBurst(midX, -24, 10);
      } else {
        setPetReaction(a, 'happy', 'heart', now, 1800, a.id === 'voidClawd' ? 'cheer' : 'idle');
        setPetReaction(b, 'happy', 'star', now, 1800, b.id === 'voidClawd' ? 'cheer' : 'idle');
        if (Math.random() < 0.65) b.vy = -95;
        if (a.id === 'astralJelly' || b.id === 'astralJelly') {
          const jel = a.id === 'astralJelly' ? a : b;
          spawnBubble(jel.x + PET_CW * 0.5, -28, 3);
        }
        spawnBurst(midX, -24, 8);
      }
      a.wanderAt = now + 3800 + Math.random() * 2400;
      b.wanderAt = now + 4200 + Math.random() * 2400;
    };

    const step = (now = nowMs()) => {
      if (disposed) return;
      const dt = lastStepAt > 0 ? Math.min(0.05, Math.max(0.008, (now - lastStepAt) / 1000)) : 0.033;
      lastStepAt = now;
      vramReclaimed = false;
      const sw = Math.max(220, readStageWidth());
      const sec = now / 1000;
      const reduced = getReducedMotion();
      const napNow = isQuietNap(now);
      drawProps(sw);

      // Update treats
      for (let i = treats.length - 1; i >= 0; i--) {
        const tr = treats[i];
        tr.vy += 420 * dt;
        tr.x = Math.max(20, Math.min(sw - 20, tr.x + tr.vx * dt));
        tr.y += tr.vy * dt;
        if (tr.y >= 0) {
          tr.y = 0;
          tr.vy = Math.abs(tr.vy) > 60 ? -tr.vy * 0.36 : 0;
          tr.vx *= 0.84;
        }
        if (tr.eaten) treats.splice(i, 1);
      }
      // Update particles & bubbles & beams
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.vy += 240 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt * 1.5;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const bb = bubbles[i];
        bb.x += (bb.vx + Math.sin(sec * 5 + i) * 8) * dt;
        bb.y += bb.vy * dt;
        bb.life -= dt * 0.72;
        if (bb.life <= 0) bubbles.splice(i, 1);
      }
      for (let i = notes.length - 1; i >= 0; i--) {
        const nt = notes[i];
        nt.x += (nt.vx + Math.sin(sec * 4.5 + i) * 10) * dt;
        nt.y += nt.vy * dt;
        nt.life -= dt * 0.78;
        if (nt.life <= 0) notes.splice(i, 1);
      }
      for (let i = beams.length - 1; i >= 0; i--) {
        if (now >= beams[i].until) beams.splice(i, 1);
      }

      // Holo-Turntable Beat Party floating pixel music notes
      if (now < partyUntil && propById.turntable?.visible && now - lastPartyNoteAt >= 420) {
        lastPartyNoteAt = now;
        const deck = propById.turntable;
        const cols = (COSMIC_DEC_TINT[sCfg.cosmicStyle] || COSMIC_DEC_TINT.nova).burst;
        notes.push({
          x: deck.x + deck.cw * 0.5 + (Math.random() - 0.5) * 14,
          y: -(deck.ch + 6),
          vx: (Math.random() - 0.5) * 14,
          vy: -(24 + Math.random() * 14),
          life: 1,
          color: cols[Math.floor(Math.random() * cols.length)],
        });
      }

      // Mini-UFO gentle hover + Tractor Beam Levitation State Machine!
      if (propById.ufo?.visible) {
        const ufo = propById.ufo;
        const baseHoverY = Math.round(-Math.max(10, Math.round(PPX * 7)) + (napNow || reduced ? 0 : Math.sin(sec * 2.6) * 2.5));
        if (ufoState.mode === 'idle') {
          ufo.y = baseHoverY;
        } else {
          const tgt = pets.find((x) => x.id === ufoState.targetId && x.visible && !x.dragging) || null;
          if (ufoState.mode === 'approach') {
            if (!tgt) {
              ufoState.mode = 'return';
            } else {
              const goalX = Math.max(14, Math.min(sw - ufo.cw - 14, tgt.x + PET_CW * 0.5 - ufo.cw * 0.5));
              const dx = goalX - ufoState.curX;
              ufoState.curX += Math.sign(dx) * Math.min(Math.abs(dx), 190 * dt);
              ufo.x = ufoState.curX;
              ufo.y = Math.round(-Math.max(48, Math.round(PET_CH * 1.12)) + Math.sin(sec * 6) * 1.8);
              if (Math.abs(dx) < 5) {
                ufoState.mode = 'beam';
                ufoState.until = now + 1550;
                spawnBurst(tgt.x + PET_CW * 0.5, -26, 8);
              }
            }
          } else if (ufoState.mode === 'beam') {
            if (!tgt || now >= ufoState.until) {
              if (tgt && !ufoState.droppedTreat) {
                ufoState.droppedTreat = true;
                treats.push({ x: Math.max(30, Math.min(sw - 30, tgt.x + PET_CW * 0.5 + (Math.random() > 0.5 ? 28 : -28))), y: -32, vx: (Math.random() - 0.5) * 40, vy: 10, eaten: false });
              }
              ufoState.mode = 'return';
              ufoState.targetId = null;
            } else {
              ufoState.curX += (tgt.x + PET_CW * 0.5 - ufo.cw * 0.5 - ufoState.curX) * Math.min(1, dt * 10);
              ufo.x = Math.max(14, Math.min(sw - ufo.cw - 14, ufoState.curX));
              ufo.y = Math.round(-Math.max(50, Math.round(PET_CH * 1.15)) + Math.sin(sec * 7) * 1.5);
              const floatTargetY = -Math.max(14, Math.round(CPX * 8)) + Math.sin(sec * 7) * 2.2;
              tgt.y += (floatTargetY - tgt.y) * Math.min(1, dt * 7);
              tgt.vy = 0;
              tgt.vx = 0;
            }
          } else if (ufoState.mode === 'return') {
            const dx = ufoState.homeX - ufoState.curX;
            ufoState.curX += Math.sign(dx) * Math.min(Math.abs(dx), 175 * dt);
            ufo.x = ufoState.curX;
            ufo.y += (baseHoverY - ufo.y) * Math.min(1, dt * 7);
            if (Math.abs(dx) < 3 && Math.abs(ufo.y - baseHoverY) < 2) {
              ufo.x = ufoState.homeX;
              ufo.y = baseHoverY;
              ufoState.mode = 'idle';
            }
          }
        }
        const utx = `translate3d(${Math.round(ufo.x)}px,${Math.round(ufo.y)}px,0)`;
        if (ufo.cv.style.transform !== utx) ufo.cv.style.transform = utx;
      }

      // Starlight Moth (calm idle ambient toy)
      const allowMoth = !reduced && !streaming && !thinking && !napNow && !starOrb.active && treats.length === 0 && sw >= 300;
      if (!allowMoth) {
        starMoth.active = false;
        starMoth.hunterId = null;
      } else if (!starMoth.active && now >= starMoth.nextSpawnAt) {
        spawnStarMoth(sw, now);
      }
      if (starMoth.active) {
        starMoth.phase += dt * 4.8;
        starMoth.x += starMoth.vx * (starMoth.fleeing ? 2.2 : 1) * dt;
        if (starMoth.fleeing) starMoth.y -= 55 * dt;
        else starMoth.y = starMoth.baseY + Math.sin(starMoth.phase) * 6;
        if (now >= starMoth.until || starMoth.x < 8 || starMoth.x > sw - 12 || starMoth.y < -82) {
          starMoth.active = false;
          starMoth.hunterId = null;
          starMoth.nextSpawnAt = now + 22000 + Math.random() * 12000;
        } else {
          let hunter = pets.find((p) => p.visible && !p.dragging && !p.stackedOn && p.id === starMoth.hunterId) || null;
          if (!hunter) {
            hunter = pets.find((p) => p.visible && !p.dragging && !p.stackedOn && p.id === 'novaCat')
              || pets.find((p) => p.visible && !p.dragging && !p.stackedOn && p.id === 'voidClawd') || null;
            if (hunter) starMoth.hunterId = hunter.id;
          }
          if (hunter && !starMoth.fleeing) {
            const dist = starMoth.x - (hunter.x + PET_CW * 0.5);
            hunter.dir = dist >= 0 ? 1 : -1;
            if (Math.abs(dist) < 38) {
              if (hunter.action !== 'wiggle') {
                hunter.targetX = null; hunter.targetProp = null; hunter.atProp = null;
                hunter.action = 'wiggle';
                hunter.actionUntil = now + 520;
                hunter.squishX = 1.14; hunter.squishY = 0.86;
              } else if (now >= hunter.actionUntil - 60) {
                hunter.action = 'pounce';
                hunter.actionUntil = now + 700;
                hunter.vy = -155;
                hunter.y = -2;
                hunter.squishX = 0.86; hunter.squishY = 1.18;
                setPetReaction(hunter, 'happy', 'star', now, 1300);
                starMoth.fleeing = true;
                starMoth.vx = (dist >= 0 ? 1 : -1) * 58;
                spawnBurst(starMoth.x, starMoth.y, 8);
              }
            } else if (Math.abs(dist) < 230 && hunter.action !== 'wiggle') {
              hunter.targetX = starMoth.x - PET_CW * 0.5;
              hunter.targetProp = null;
              hunter.atProp = null;
            }
          }
        }
      }

      // Interactive Prism Star-Orb Soccer (2 nearest pets chase & pass back and forth!)
      let orbChasers = null;
      let orbPrimaryId = null;
      if (starOrb.active) {
        if (now >= starOrb.until) {
          starOrb.active = false;
        } else {
          starOrb.vy += 460 * dt;
          starOrb.x += starOrb.vx * dt;
          starOrb.y += starOrb.vy * dt;
          starOrb.vx *= Math.pow(0.62, dt);
          if (starOrb.x <= 14) { starOrb.x = 14; starOrb.vx = Math.abs(starOrb.vx) * 0.86; }
          else if (starOrb.x >= sw - 14) { starOrb.x = sw - 14; starOrb.vx = -Math.abs(starOrb.vx) * 0.86; }
          if (starOrb.y >= 0) {
            starOrb.y = 0;
            starOrb.vy = Math.abs(starOrb.vy) > 55 ? -starOrb.vy * 0.58 : 0;
          }
          if (!reduced && Math.abs(starOrb.vx) > 55 && Math.random() < dt * 14) {
            const cols = (COSMIC_DEC_TINT[sCfg.cosmicStyle] || COSMIC_DEC_TINT.nova).burst;
            particles.push({ x: starOrb.x, y: starOrb.y - 4, vx: -starOrb.vx * 0.15, vy: -18, life: 0.55, color: cols[Math.floor(Math.random() * cols.length)], sz: 2 });
          }
          const elig = pets.filter((p) => p.visible && !p.dragging && !p.stackedOn);
          elig.sort((a, b) => {
            const da = Math.abs(a.x + PET_CW * 0.5 - starOrb.x) - (a.id === 'novaCat' || a.id === 'voidClawd' ? 50 : 0);
            const db = Math.abs(b.x + PET_CW * 0.5 - starOrb.x) - (b.id === 'novaCat' || b.id === 'voidClawd' ? 50 : 0);
            return da - db;
          });
          const orbOrder = elig.slice(0, 2);
          orbPrimaryId = orbOrder[0]?.id || null;
          orbChasers = new Set(orbOrder);
        }
      }

      const propsOn = sCfg.catProps !== 'off';
      for (const p of pets) {
        if (!p.visible) continue;
        p.squishX += (1 - p.squishX) * Math.min(1, dt * 10);
        p.squishY += (1 - p.squishY) * Math.min(1, dt * 10);
        if (!reduced && now >= p.nextTwitch) {
          p.twitchUntil = now + 240;
          p.nextTwitch = now + 4200 + Math.random() * 4800;
        }
        if (p.dragging) continue;
        if (ufoState.mode === 'beam' && ufoState.targetId === p.id) continue;

        if (p.stackedOn) {
          const base = pets.find((b) => b.id === p.stackedOn && b.visible && !b.dragging);
          if (base && (p.autoStackUntil === 0 || now < p.autoStackUntil)) {
            const sway = reduced ? 0 : Math.sin(sec * 2.4 + p.idx) * 1.8;
            p.x += (base.x + sway - p.x) * Math.min(1, dt * 14);
            p.y = base.y - (base.id === 'voidClawd' ? szSpec.stackClawd : szSpec.stackOther);
            p.vx = 0; p.vy = 0;
            continue;
          }
          p.stackedOn = null;
          p.autoStackUntil = 0;
          p.vy = -95;
          p.vx = (p.dir || 1) * 55;
        }

        if (!napNow && !reduced) {
          let tx = null;
          if (now < laserUntil && pointerIn) {
            tx = pointerX - PET_CW * 0.5;
            p.targetProp = null; p.atProp = null;
          } else if (treats.length > 0) {
            tx = treats[0].x - PET_CW * 0.5;
            p.targetProp = null; p.atProp = null;
          } else if (starOrb.active && orbChasers && orbChasers.has(p)) {
            p.targetProp = null; p.atProp = null;
            const dist = starOrb.x - (p.x + PET_CW * 0.5);
            if (Math.abs(dist) < 26 && (starOrb.lastHitId !== p.id || now - starOrb.lastHitAt > 380)) {
              starOrb.lastHitId = p.id;
              starOrb.lastHitAt = now;
              let batDir = dist >= 0 ? 1 : -1;
              for (const other of orbChasers) {
                if (other !== p) batDir = other.x >= p.x ? 1 : -1;
              }
              starOrb.vx = batDir * (145 + Math.random() * 65);
              starOrb.vy = -135 - Math.random() * 45;
              p.dir = batDir;
              p.vy = -105;
              p.squishX = 0.88; p.squishY = 1.15;
              setPetReaction(p, 'happy', 'star', now, 900, p.id === 'voidClawd' ? 'cheer' : 'pounce');
              spawnBurst(starOrb.x, starOrb.y - 6, 8);
              if (p.id === 'astralJelly') spawnBubble(p.x + PET_CW * 0.5, -24, 2);
            } else {
              // Secondary chaser holds a pass-receiving stance 54px opposite the primary striker!
              const isSecond = orbPrimaryId && p.id !== orbPrimaryId;
              const offset = isSecond ? (p.x >= starOrb.x - PET_CW * 0.5 ? 54 : -54) : 0;
              tx = Math.max(14, Math.min(sw - PET_CW - 14, starOrb.x - PET_CW * 0.5 + offset));
            }
          } else if (now > p.wanderAt && !streaming && !awaitingDecision && p.action !== 'wiggle' && now >= partyUntil) {
            p.wanderAt = now + 3800 + Math.random() * 4800;
            p.atProp = null;
            p.cuddleTarget = null;
            const r = Math.random();
            if (p.id === 'novaCat' && r < 0.16) {
              p.action = 'groom'; p.actionUntil = now + 2400;
              p.emote = 'note'; p.emoteUntil = now + 2000;
            } else if (p.id === 'novaCat' && r < 0.28) {
              p.action = 'stretch'; p.actionUntil = now + 1850;
            } else if (r < 0.37) {
              p.exprOverride = 'yawn'; p.exprUntil = now + 1500;
              if (p.id === 'astralJelly') spawnBubble(p.x + PET_CW * 0.5, -26, 2);
            } else if (propsOn && propById.portal?.visible && r < 0.45 && (p.id === 'novaCat' || p.id === 'voidClawd')) {
              sendPetToProp(p, 'portal', now, false);
            } else if (propsOn && propById.turntable?.visible && r < 0.54 && !pets.some((o) => o !== p && (o.atProp === 'turntable' || o.targetProp === 'turntable'))) {
              sendPetToProp(p, 'turntable', now, false);
            } else if (propsOn && propById.ufo?.visible && ufoState.mode === 'idle' && r < 0.61) {
              triggerUfoBeam(p, now);
            } else if (r < 0.78) {
              // Social visit: intentionally stroll over toward a companion!
              const buddies = pets.filter((o) => o.visible && o !== p && !o.dragging && !o.stackedOn);
              if (buddies.length > 0) {
                const buddy = buddies[Math.floor(Math.random() * buddies.length)];
                if (buddy.id === 'voidClawd' && p.id !== 'voidClawd' && !pets.some((o) => o.stackedOn === buddy.id) && Math.abs(buddy.vx) < 3 && Math.random() < 0.28) {
                  p.targetX = buddy.x;
                  p.cuddleTarget = 'stack:' + buddy.id;
                } else {
                  const side = buddy.x > sw * 0.5 ? -44 : 44;
                  p.targetX = Math.max(16, Math.min(sw - PET_CW - 16, buddy.x + side));
                  p.cuddleTarget = 'greet:' + buddy.id;
                }
              }
            } else {
              p.targetX = pickClearSpot(p, sw);
            }
          }

          if (tx === null && p.targetX !== null) {
            if (Math.abs(p.targetX - p.x) < 9) {
              p.x = p.targetX;
              const arrivedProp = p.targetProp;
              const cuddle = p.cuddleTarget;
              p.targetX = null;
              p.targetProp = null;
              p.cuddleTarget = null;
              if (arrivedProp) {
                arriveAtProp(p, arrivedProp, now);
              } else if (cuddle && cuddle.startsWith('stack:')) {
                const bId = cuddle.slice(6);
                const base = pets.find((o) => o.id === bId && o.visible && !o.dragging);
                if (base && !pets.some((o) => o.stackedOn === bId)) {
                  p.stackedOn = bId;
                  p.autoStackUntil = now + 5600 + Math.random() * 2400;
                  p.squishX = 1.2; p.squishY = 0.82;
                  setPetReaction(p, 'happy', 'star', now, 2000);
                  setPetReaction(base, 'happy', 'note', now, 2200, 'cheer');
                  spawnBurst(base.x + PET_CW * 0.5, -28, 10);
                }
              } else if (cuddle && cuddle.startsWith('greet:')) {
                const bId = cuddle.slice(6);
                const buddy = pets.find((o) => o.id === bId && o.visible && !o.dragging);
                if (buddy && Math.abs(buddy.x - p.x) < 70 && now - lastSocialAt > 4500) {
                  triggerSocialEncounter(p, buddy, now);
                }
              }
            } else {
              tx = p.targetX;
            }
          }

          if (tx !== null) {
            const dx = tx - p.x;
            if (Math.abs(dx) > 8) {
              p.dir = dx > 0 ? 1 : -1;
              const maxSpd = treats.length > 0 || now < laserUntil || starOrb.active
                ? (p.id === 'novaCat' ? 132 : p.id === 'voidClawd' ? 118 : 108)
                : (p.id === 'novaCat' ? 54 : p.id === 'voidClawd' ? 46 : 38);
              p.vx += Math.sign(dx) * 340 * dt;
              p.vx = Math.max(-maxSpd, Math.min(maxSpd, p.vx));
            } else if (treats.length > 0 && Math.abs(p.y) < 6) {
              treats[0].eaten = true;
              setPetReaction(p, 'happy', 'heart', now, 2100, p.id === 'voidClawd' ? 'cheer' : 'eat');
              p.vy = -125;
              p.squishX = 1.2; p.squishY = 0.82;
              spawnBurst(p.x + PET_CW * 0.5, -24, 10);
              if (p.id === 'astralJelly') spawnBubble(p.x + PET_CW * 0.5, -26, 3);
            }
          }
        }

        p.vy += 560 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.08, dt);
        if (p.x < 10) { p.x = 10; p.dir = 1; p.vx = Math.abs(p.vx) * 0.4; }
        if (p.x > sw - PET_CW - 10) { p.x = sw - PET_CW - 10; p.dir = -1; p.vx = -Math.abs(p.vx) * 0.4; }
        if (p.y >= 0) {
          if (p.vy > 80) { p.squishX = 1.20; p.squishY = 0.80; }
          p.y = 0;
          p.vy = 0;
        }
      }

      // Gentle crowd separation for non-stacked wandering pets
      const freePets = pets.filter((p) => p.visible && !p.dragging && !p.stackedOn && !p.atProp && !p.cuddleTarget);
      if (freePets.length >= 2) {
        freePets.sort((a, b) => a.x - b.x);
        for (let i = 0; i < freePets.length - 1; i++) {
          const a = freePets[i];
          const b = freePets[i + 1];
          if (Math.abs(a.vx) <= 2 && Math.abs(b.vx) <= 2) continue;
          const gap = b.x - a.x;
          if (gap < 46) {
            const push = (46 - gap) * 0.35;
            a.x = Math.max(10, a.x - push);
            b.x = Math.min(sw - PET_CW - 10, b.x + push);
          }
        }
      }

      // Spontaneous Encounter Greeting / Optical Resonance when passing close!
      if (!reduced && !napNow && !streaming && !thinking && !starOrb.active && treats.length === 0 && now - lastSocialAt > 7800) {
        outer: for (let i = 0; i < pets.length; i++) {
          for (let j = i + 1; j < pets.length; j++) {
            const a = pets[i];
            const b = pets[j];
            if (!a.visible || !b.visible || a.dragging || b.dragging || a.stackedOn || b.stackedOn || a.atProp || b.atProp) continue;
            if (Math.abs(a.vx) < 4 && Math.abs(b.vx) < 4) continue;
            const dist = Math.abs(a.x - b.x);
            if (dist < 54 && dist > 18) {
              triggerSocialEncounter(a, b, now);
              break outer;
            }
          }
        }
      }

      for (const p of pets) paintPet(p, now, sec);
      paintFx(sw, now);
      publishRim(true, sw, now);
    };

    const scheduleNext = (immediate = false) => {
      cancelSched();
      if (shouldSuspend()) return;
      const now = nowMs();
      const napNow = isQuietNap(now);
      const activeMotion = pets.some((p) => p.dragging || Math.abs(p.vx) > 2 || Math.abs(p.vy) > 2 || p.y < 0 || now < p.boopUntil)
        || particles.length > 0 || bubbles.length > 0 || notes.length > 0 || beams.length > 0 || treats.length > 0 || starOrb.active || starMoth.active || ufoState.mode !== 'idle' || now < partyUntil || now < laserUntil || now < typingUntil;
      const delay = immediate ? 16 : getReducedMotion() ? 520 : activeMotion ? 33 : napNow ? 520 : streaming || thinking ? 50 : 120;
      rafTimer = setTimeout(() => {
        rafTimer = null;
        if (shouldSuspend()) return;
        step(nowMs());
        scheduleNext(false);
      }, delay);
    };

    const readWrapRect = (force = false) => {
      const t = nowMs();
      if (!force && wrapRectCache && wrapRectCache.width > 0 && t - wrapRectAt < 1000) return wrapRectCache;
      if (typeof wrap.getBoundingClientRect !== 'function') return null;
      wrapRectCache = wrap.getBoundingClientRect();
      wrapRectAt = t;
      return wrapRectCache;
    };
    const onGlobalMove = (ev) => {
      if (disposed || shouldSuspend()) return;
      const dragged = pets.find((p) => p.dragging);
      const rect = readWrapRect(Boolean(dragged && (!wrapRectCache || nowMs() - wrapRectAt > 250)));
      if (!rect) return;
      pointerX = ev.clientX - rect.left;
      pointerY = ev.clientY - rect.top;
      pointerIn = pointerX >= -20 && pointerX <= rect.width + 20 && pointerY >= -60 && pointerY <= rect.height + 40;
      if (dragged) {
        if (!dragged.dragMoved && (Math.abs(pointerX - dragged.dragStartX) > 4 || Math.abs(pointerY - dragged.dragStartY) > 4)) {
          dragged.dragMoved = true;
          dragged.cv.style.cursor = 'grabbing';
          onDragStateChange(true);
        }
        if (dragged.dragMoved) {
          const sw = Math.max(220, readStageWidth());
          dragged.x = Math.max(8, Math.min(sw - PET_CW - 8, pointerX + dragged.dragOffX));
          dragged.y = Math.max(-78, Math.min(0, pointerY + dragged.dragOffY));
          dragged.vx = (pointerX - dragged.dragPrevX) * 14;
          dragged.vy = (pointerY - dragged.dragPrevY) * 14;
          dragged.dragPrevX = pointerX;
          dragged.dragPrevY = pointerY;
          lastInteractAt = nowMs();
        }
      }
    };
    const onGlobalUp = () => {
      const dragged = pets.find((p) => p.dragging);
      if (!dragged) return;
      const wasMoved = dragged.dragMoved;
      dragged.dragging = false;
      dragged.dragMoved = false;
      dragged.cv.style.cursor = 'grab';
      if (wasMoved) onDragStateChange(false);
      const now = nowMs();
      if (!wasMoved) {
        // Playful single-tap reaction per companion!
        dragged.vy = dragged.id === 'novaCat' ? -120 : -95;
        dragged.squishX = 1.16; dragged.squishY = 0.84;
        if (dragged.id === 'novaCat') {
          setPetReaction(dragged, 'happy', 'heart', now, 1700);
          spawnBurst(dragged.x + PET_CW * 0.5, -26, 8);
        } else if (dragged.id === 'voidClawd') {
          setPetReaction(dragged, 'happy', 'note', now, 1800, 'cheer');
          spawnBurst(dragged.x + PET_CW * 0.5, -24, 8);
        } else if (dragged.id === 'lumiPrism') {
          setPetReaction(dragged, 'starry', 'star', now, 1900, 'resonate');
          spawnBurst(dragged.x + PET_CW * 0.5, -30, 8);
          const jelly = pets.find((o) => o.id === 'astralJelly' && o.visible && !o.dragging);
          if (jelly && Math.abs(jelly.x - dragged.x) < 280) {
            setPetReaction(jelly, 'happy', 'heart', now, 1900, 'resonate');
            addBeam(dragged.x + PET_CW * 0.5, -28, jelly.x + PET_CW * 0.5, -28, now, 1800, dragged.id, jelly.id);
            spawnBubble(jelly.x + PET_CW * 0.5, -30, 4);
          }
        } else {
          setPetReaction(dragged, 'happy', 'heart', now, 1800);
          spawnBubble(dragged.x + PET_CW * 0.5, -30, 4);
          spawnBurst(dragged.x + PET_CW * 0.5, -28, 6);
        }
        scheduleNext(true);
        return;
      }
      for (const other of pets) {
        if (!other.visible || other.id === dragged.id) continue;
        if (Math.abs(dragged.x - other.x) < 34 && Math.abs(dragged.y - (other.y - 30)) < 30) {
          dragged.stackedOn = other.id;
          dragged.autoStackUntil = 0;
          dragged.vx = 0; dragged.vy = 0;
          setPetReaction(dragged, 'happy', 'star', now, 1800);
          setPetReaction(other, 'happy', 'note', now, 1800, other.id === 'voidClawd' ? 'cheer' : 'idle');
          spawnBurst(dragged.x + PET_CW * 0.5, dragged.y - 22, 10);
          break;
        }
      }
      scheduleNext(true);
    };
    const onTossToy = () => {
      if (disposed || shouldSuspend() || streaming || vramReclaimed) return;
      const now = nowMs();
      const sw = Math.max(220, readStageWidth());
      lastInteractAt = now;
      launchStarOrb(sw - 34, now);
    };
    const onKeyPulse = () => {
      if (disposed || shouldSuspend()) return;
      const now = nowMs();
      lastInteractAt = now;
      typingUntil = now + 520;
      const sig = pets.find((p) => p.id === (COSMIC_SIG_MAP[sCfg.cosmicStyle] || 'novaCat') && p.visible) || pets.find((p) => p.visible);
      if (sig) { sig.squishX = 1.09; sig.squishY = 0.91; }
      scheduleNext(true);
    };

    for (const p of pets) {
      const onDown = (ev) => {
        if (disposed || peekHidden || !p.visible) return;
        ev?.stopPropagation?.();
        const now = nowMs();
        lastInteractAt = now;
        focusNap = false;
        if (ev?.shiftKey || ev?.button === 2) {
          ev?.preventDefault?.();
          laserUntil = now < laserUntil ? 0 : now + 10000;
          scheduleNext(true);
          return;
        }
        p.rapidClicks = now - p.lastClickAt < 460 ? p.rapidClicks + 1 : 1;
        p.lastClickAt = now;
        if (p.rapidClicks >= 4) {
          p.rapidClicks = 0;
          setPetReaction(p, 'dizzy', 'anger', now, 2600);
          spawnBurst(p.x + PET_CW * 0.5, p.y - 26, 10);
          scheduleNext(true);
          return;
        }
        const rect = typeof wrap.getBoundingClientRect === 'function' ? wrap.getBoundingClientRect() : { left: 0, top: 0 };
        const lx = (ev?.clientX ?? 0) - rect.left;
        const ly = (ev?.clientY ?? 0) - rect.top;
        p.dragging = true;
        p.dragMoved = false;
        p.dragStartX = lx;
        p.dragStartY = ly;
        p.stackedOn = null;
        p.autoStackUntil = 0;
        p.targetProp = null;
        p.atProp = null;
        for (const o of pets) if (o.stackedOn === p.id) { o.stackedOn = null; o.autoStackUntil = 0; }
        p.dragOffX = p.x - lx;
        p.dragOffY = p.y - ly;
        p.dragPrevX = lx;
        p.dragPrevY = ly;
        scheduleNext(true);
      };
      const onDbl = (ev) => {
        if (disposed || peekHidden || !p.visible) return;
        ev?.stopPropagation?.();
        const now = nowMs();
        lastInteractAt = now;
        focusNap = false;
        const sw = Math.max(220, readStageWidth());
        treats.push({ x: Math.max(36, Math.min(sw - 36, p.x + (p.dir > 0 ? 74 : -50))), y: -56, vx: (Math.random() - 0.5) * 32, vy: 10, eaten: false });
        scheduleNext(true);
      };
      const onPetMove = (ev) => {
        if (disposed || p.dragging || peekHidden || !p.visible) return;
        const lx = ev?.clientX ?? 0;
        p.rubEnergy += Math.abs(lx - p.lastRubX);
        p.lastRubX = lx;
        if (p.rubEnergy > 52) {
          p.rubEnergy = 0;
          const now = nowMs();
          lastInteractAt = now;
          focusNap = false;
          setPetReaction(p, 'happy', 'heart', now, 1600, p.id === 'voidClawd' ? 'cheer' : null);
          p.squishX = 1.12; p.squishY = 0.88;
          spawnBurst(p.x + PET_CW * 0.5, p.y - 28, 6);
          if (p.id === 'astralJelly') spawnBubble(p.x + PET_CW * 0.5, p.y - 30, 3);
          scheduleNext(true);
        }
      };
      const onCtxMenu = (ev) => {
        ev?.preventDefault?.();
        ev?.stopPropagation?.();
        const now = nowMs();
        lastInteractAt = now;
        focusNap = false;
        laserUntil = now < laserUntil ? 0 : now + 10000;
        scheduleNext(true);
      };
      p.cv.addEventListener('pointerdown', onDown);
      p.cv.addEventListener('dblclick', onDbl);
      p.cv.addEventListener('pointermove', onPetMove);
      p.cv.addEventListener('contextmenu', onCtxMenu);
      p.cleanup = () => {
        p.cv.removeEventListener('pointerdown', onDown);
        p.cv.removeEventListener('dblclick', onDbl);
        p.cv.removeEventListener('pointermove', onPetMove);
        p.cv.removeEventListener('contextmenu', onCtxMenu);
      };
    }

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pointermove', onGlobalMove, { passive: true });
      win.addEventListener('pointerup', onGlobalUp, { passive: true });
      win.addEventListener('ag-prism-toss-yarn', onTossToy);
    }
    const anchorParent = hostEl.parentElement;
    if (anchorParent && typeof anchorParent.addEventListener === 'function') {
      anchorParent.addEventListener('keydown', onKeyPulse, { passive: true });
    }

    const reclaimVram = () => {
      cancelSched();
      vramReclaimed = true;
      fxHasInk = false;
      wrapRectCache = null;
      lastPropsKey = '';
      publishRim(false, 0, nowMs());
      fxCv.width = 0; fxCv.height = 0;
      for (const pr of propNodes) {
        pr.drawnKey = '';
        pr.cv.width = 0; pr.cv.height = 0;
        if (pr.frontCv) { pr.frontCv.width = 0; pr.frontCv.height = 0; }
      }
      for (const p of pets) { p.cv.width = 0; p.cv.height = 0; p.lastSig = ''; }
    };

    const onSemanticEvent = (evName, payload = {}) => {
      if (disposed) return;
      const on = Boolean(payload && payload.on);
      const now = nowMs();
      if (evName === 'streaming') { streaming = on; if (on) lastInteractAt = now; }
      else if (evName === 'isThinking') { thinking = on; if (on) lastInteractAt = now; }
      else if (evName === 'hasError') { hasError = on; if (on) lastInteractAt = now; }
      else if (evName === 'awaitingDecision') {
        awaitingDecision = on;
        lastPropsKey = '';
        if (on) lastInteractAt = now;
      } else if (evName === 'user-send' || evName === 'send') {
        lastInteractAt = now;
        focusNap = false;
        typingUntil = now + 700;
        for (const p of pets) {
          if (p.visible && !p.dragging) {
            p.vy = -105;
            if (p.id === 'voidClawd') setPetReaction(p, 'happy', 'note', now, 1100, 'cheer');
            spawnBurst(p.x + PET_CW * 0.5, -20, 6);
          }
        }
      } else if (evName === 'streamDone' && !payload?.error && Number(payload?.durationMs || 0) >= 5000) {
        lastInteractAt = now;
        for (const p of pets) {
          if (p.visible && !p.dragging) {
            p.vy = -125;
            p.squishX = 0.86; p.squishY = 1.18;
            setPetReaction(p, 'happy', 'heart', now, 1800, p.id === 'voidClawd' ? 'cheer' : null);
            spawnBurst(p.x + PET_CW * 0.5, -28, 8);
          }
        }
      }
      if (!shouldSuspend()) scheduleNext(true);
    };

    const updateConfig = (nextCfg = {}) => {
      if (disposed) return;
      const merged = { ...sCfg };
      if (nextCfg.catCount !== undefined) merged.catCount = nextCfg.catCount === '1' || nextCfg.catCount === '2' ? nextCfg.catCount : '4';
      if (nextCfg.mascotSize !== undefined) merged.mascotSize = nextCfg.mascotSize === 'sm' || nextCfg.mascotSize === 'lg' ? nextCfg.mascotSize : 'md';
      if (nextCfg.catProps !== undefined) merged.catProps = nextCfg.catProps === 'off' ? 'off' : 'on';
      if (nextCfg.catQuietMode !== undefined) merged.catQuietMode = nextCfg.catQuietMode === 'nap' ? 'nap' : 'auto';
      if (nextCfg.cosmicStyle !== undefined) merged.cosmicStyle = nextCfg.cosmicStyle === 'violet' || nextCfg.cosmicStyle === 'cobalt' ? nextCfg.cosmicStyle : 'nova';
      const sizeChanged = merged.mascotSize !== sCfg.mascotSize;
      sCfg = merged;
      if (sizeChanged) applySizeMetrics();
      lastPropsKey = '';
      for (const p of pets) p.lastSig = '';
      syncVisibility(readStageWidth());
      if (!shouldSuspend()) {
        step(nowMs());
        scheduleNext(true);
      }
    };

    const syncPowerState = (paused) => {
      if (disposed) return;
      pausedPower = Boolean(paused || isVramSleepState() || isWindowBlurred());
      if (pausedPower) {
        cancelAllDrags();
        cancelSched();
        publishRim(false, 0, nowMs());
      } else if (running && !peekHidden) {
        lastStepAt = 0;
        step(nowMs());
        scheduleNext(true);
      }
    };

    const setPeek = (hidden) => {
      const next = Boolean(hidden);
      if (peekHidden === next) return;
      peekHidden = next;
      if (peekHidden) {
        cancelAllDrags();
        cancelSched();
        publishRim(false, 0, nowMs());
      } else if (running && !pausedPower && !disposed) {
        lastStepAt = 0;
        step(nowMs());
        scheduleNext(true);
      }
    };

    const start = () => {
      if (disposed) return;
      running = true;
      wrap.style.display = '';
      syncVisibility(readStageWidth());
      pausedPower = Boolean(isVramSleepState() || isWindowBlurred());
      peekHidden = Boolean(getPeekHidden());
      if (shouldSuspend()) { cancelSched(); publishRim(false, 0, nowMs()); return; }
      lastStepAt = 0;
      step(nowMs());
      scheduleNext(true);
    };

    const stop = () => {
      running = false;
      cancelAllDrags();
      cancelSched();
      starMoth.active = false;
      wrap.style.display = 'none';
      publishRim(false, 0, nowMs());
    };

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      stop();
      try { unregisterDragRelease(); } catch (_) {}
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('pointermove', onGlobalMove);
        win.removeEventListener('pointerup', onGlobalUp);
        win.removeEventListener('ag-prism-toss-yarn', onTossToy);
      }
      if (anchorParent && typeof anchorParent.removeEventListener === 'function') {
        anchorParent.removeEventListener('keydown', onKeyPulse);
      }
      reclaimVram();
      for (const pr of propNodes) { try { pr.cleanup(); } catch (_) {} }
      for (const p of pets) { try { p.cleanup(); } catch (_) {} }
      if (typeof wrap.remove === 'function') wrap.remove();
      else if (wrap.parentNode && typeof wrap.parentNode.removeChild === 'function') wrap.parentNode.removeChild(wrap);
    };

    return {
      start,
      stop,
      step,
      setPeek,
      syncPowerState,
      reclaimVram,
      onResize: () => { if (!disposed) { wrapRectCache = null; wrapRectAt = 0; lastPropsKey = ''; syncVisibility(readStageWidth()); if (!shouldSuspend()) step(nowMs()); } },
      onThemeChange: () => {
        if (disposed) return;
        sCfg = readCfg();
        lastPropsKey = '';
        for (const p of pets) p.lastSig = '';
        syncVisibility(readStageWidth());
        if (!shouldSuspend()) step(nowMs());
      },
      updateConfig,
      onSemanticEvent,
      onStreamingChange: (on) => onSemanticEvent('streaming', { on }),
      isDragging: () => pets.some((p) => p.dragging && p.dragMoved),
      dispose,
    };
  }

  function createCatSanctuary(ctx) {
    if (!ctx || !ctx.hostEl) return null;
    const initCfg = typeof ctx.getConfig === 'function' ? ctx.getConfig() : {};
    const docEl = (ctx.doc || ctx.hostEl.ownerDocument)?.documentElement;
    if (initCfg?.mascotMode === 'cosmic' || docEl?.getAttribute?.('data-ag-cs-mascot') === 'cosmic') {
      return createCosmicSanctuary(ctx);
    }
    const {
      hostEl,
      doc = hostEl.ownerDocument,
      win = (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : G),
      markNoTrOwned = (el) => el,
      readStageWidth = () => hostEl.clientWidth || 720,
      readDpr = () => Math.min((win && win.devicePixelRatio) || 1, 2),
      isVramSleepState = () => false,
      isWindowBlurred = () => Boolean(doc && doc.hidden),
      getReducedMotion = () => false,
      getStreaming = () => false,
      getIsThinking = () => false,
      getHasError = () => false,
      getPeekHidden = () => false,
      getConfig = () => ({}),
      onDragStateChange = () => {},
      registerDragRelease = () => () => {},
    } = ctx;

    const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
    const wrap = markNoTrOwned(doc.createElement('div'));
    wrap.className = 'ag-v2-cat-sanctuary';
    hostEl.appendChild(wrap);

    let disposed = false;
    let running = false;
    let pausedPower = false;
    let peekHidden = Boolean(getPeekHidden());
    let streaming = Boolean(getStreaming());
    let thinking = Boolean(getIsThinking());
    let hasError = Boolean(getHasError());
    let focusNap = false;
    let vramReclaimed = false;

    const readCfg = () => {
      const c = getConfig() || {};
      return {
        catCount: c.catCount === '1' || c.catCount === '2' ? c.catCount : '4',
        mascotSize: c.mascotSize === 'sm' || c.mascotSize === 'lg' ? c.mascotSize : 'md',
        catProps: c.catProps === 'off' ? 'off' : 'on',
        catQuietMode: c.catQuietMode === 'nap' ? 'nap' : 'auto',
      };
    };
    let sCfg = readCfg();
    const catSizeMul = () => (sCfg.mascotSize === 'sm' ? 0.84 : sCfg.mascotSize === 'lg' ? 1.18 : 1);

    const isDarkThemeNow = () => {
      const rootEl = doc && doc.documentElement;
      const attr = rootEl && typeof rootEl.getAttribute === 'function' ? rootEl.getAttribute('data-ag-cs-theme') : '';
      if (attr === 'light') return false;
      if (attr === 'dark') return true;
      const bodyCl = doc && doc.body && doc.body.classList;
      if (bodyCl && (bodyCl.contains('theme-light') || bodyCl.contains('light-theme') || bodyCl.contains('light'))) return false;
      return true;
    };

    const drawCrispGrid = (c2, rows, p, curDpr, xOffGrid, yOffGrid, colorOf, flipX, cwPhys, darkHalo) => {
      const step = p * curDpr;
      const rCount = rows.length;
      const cCount = rCount > 0 ? rows[0].length : 0;

      if (darkHalo) {
        c2.fillStyle = darkHalo;
        const hasPx = (gx, gy) => {
          if (gy < 0 || gy >= rCount || gx < 0 || gx >= cCount) return false;
          const ch = rows[gy][gx];
          return Boolean(ch && ch !== '.' && colorOf(ch, gx, gy));
        };
        for (let gy = -1; gy <= rCount; gy++) {
          const y0 = Math.round((yOffGrid + gy) * step);
          const y1 = Math.round((yOffGrid + gy + 1) * step);
          const rh = y1 - y0;
          if (rh <= 0) continue;
          for (let gx = -1; gx <= cCount; gx++) {
            if (hasPx(gx, gy)) continue;
            if (!hasPx(gx - 1, gy) && !hasPx(gx + 1, gy) && !hasPx(gx, gy - 1) && !hasPx(gx, gy + 1)) continue;
            const lx0 = Math.round((xOffGrid + gx) * step);
            const lx1 = Math.round((xOffGrid + gx + 1) * step);
            const rw = lx1 - lx0;
            if (rw <= 0) continue;
            c2.fillRect(flipX ? cwPhys - lx1 : lx0, y0, rw, rh);
          }
        }
      }

      for (let gy = 0; gy < rCount; gy++) {
        const r = rows[gy];
        const y0 = Math.round((yOffGrid + gy) * step);
        const y1 = Math.round((yOffGrid + gy + 1) * step);
        const rh = y1 - y0;
        if (rh <= 0) continue;
        for (let gx = 0; gx < r.length; gx++) {
          const col = colorOf(r[gx], gx, gy);
          if (!col) continue;
          const lx0 = Math.round((xOffGrid + gx) * step);
          const lx1 = Math.round((xOffGrid + gx + 1) * step);
          const rw = lx1 - lx0;
          if (rw <= 0) continue;
          c2.fillStyle = col;
          c2.fillRect(flipX ? cwPhys - lx1 : lx0, y0, rw, rh);
        }
      }
    };

    let lastRimSig = '';
    const publishRimState = (activeNow, sw, now) => {
      if (!win) return;
      if (!activeNow) {
        lastRimSig = '';
        if (win.__agPrismCatRimState && win.__agPrismCatRimState.active) {
          win.__agPrismCatRimState = { active: false, ts: now || nowMs(), cats: [] };
          if (typeof win.__agPrismNotifyCatRim === 'function') {
            try { win.__agPrismNotifyCatRim(); } catch (_) {}
          }
        }
        return;
      }
      const list = [];
      let sig = '';
      const w = Math.max(220, sw || 720);
      for (let i = 0; i < cats.length; i++) {
        const c = cats[i];
        if (!c.visible) continue;
        const nx = Math.max(0.02, Math.min(0.98, (c.x + c.cw * 0.5) / w));
        const mv = Boolean(c.state === 'walk' || c.dragging || c.vy !== 0);
        list.push({
          nx,
          hue: c.hue,
          moving: mv,
        });
        sig += `${c.id}:${Math.round(nx * 200)}:${mv ? 1 : 0};`;
      }
      win.__agPrismCatRimState = { active: list.length > 0, ts: now || nowMs(), cats: list };
      if (sig !== lastRimSig) {
        lastRimSig = sig;
        if (typeof win.__agPrismNotifyCatRim === 'function') {
          try { win.__agPrismNotifyCatRim(); } catch (_) {}
        }
      }
    };

    const FX_H = 104;
    let lastInteractionAt = nowMs();
    let lastPlantClickAt = 0;
    let partyUntil = 0;
    let lastPartyNoteAt = 0;
    let laserUntil = 0;
    let typingUntil = 0;
    let fxHasInk = false;
    let wrapRectCache = null;
    let wrapRectAt = 0;
    const treats = [];
    const particles = [];
    const bubbles = [];
    const notes = [];
    const beams = [];

    const markUserInteraction = (now) => {
      lastInteractionAt = typeof now === 'number' ? now : nowMs();
    };

    const setCatState = (c, nextState, now, dur) => {
      c.state = nextState;
      c.stateBornAt = now;
      c.until = now + dur;
    };

    const fxCv = markNoTrOwned(doc.createElement('canvas'));
    fxCv.className = 'ag-v2-cat-pet';
    fxCv.setAttribute('data-sanctuary-fx', 'overlay');
    fxCv.setAttribute('aria-hidden', 'true');
    fxCv.style.position = 'absolute';
    fxCv.style.left = '0';
    fxCv.style.bottom = '0';
    fxCv.style.height = `${FX_H}px`;
    fxCv.style.zIndex = '5';
    fxCv.style.pointerEvents = 'none';
    wrap.appendChild(fxCv);
    const fxCtx = typeof fxCv.getContext === 'function' ? fxCv.getContext('2d') : null;

    const spawnBurst = (x, y, count = 8) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.45;
        const sp = 26 + Math.random() * 62;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 26,
          life: 1,
          color: CLASSIC_BURST_COLS[i % CLASSIC_BURST_COLS.length],
          sz: i % 2 === 0 ? 3 : 2,
        });
      }
    };
    const spawnBubble = (x, y, count = 2) => {
      for (let i = 0; i < count; i++) {
        bubbles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y - Math.random() * 8,
          vx: (Math.random() - 0.5) * 12,
          vy: -(22 + Math.random() * 18),
          life: 1,
          color: CLASSIC_BURST_COLS[(i + 2) % CLASSIC_BURST_COLS.length],
          sz: i % 2 === 0 ? 5 : 4,
        });
      }
    };
    const addBeam = (ax, ay, bx, by, now, dur = 1800, catA = null, catB = null) => {
      beams.push({ ax, ay, bx, by, catA, catB, bornAt: now, until: now + dur });
      if (beams.length > 3) beams.shift();
    };
    const spawnFishTreat = (x, y, vx, vy) => {
      const sw = Math.max(220, readStageWidth());
      treats.push({
        x: Math.max(28, Math.min(sw - 28, x)),
        y,
        vx,
        vy,
        eaten: false,
      });
      if (treats.length > 6) treats.shift();
    };

    const drawMiniGrid = (c2, rows, pal, ox, oy, px) => {
      for (let r = 0; r < rows.length; r++) {
        const line = rows[r];
        for (let col = 0; col < line.length; col++) {
          const ch = line[col];
          if (ch === '.' || !pal[ch]) continue;
          c2.fillStyle = pal[ch];
          c2.fillRect(Math.round(ox + col * px), Math.round(oy + r * px), px, px);
        }
      }
    };

    const paintFx = (sw, now) => {
      if (!fxCtx) return;
      const partyActive = now < partyUntil && propById.plant?.visible;
      const laserActive = now < laserUntil && ptr.inStage;
      const hasInk = treats.length > 0 || particles.length > 0 || bubbles.length > 0 || notes.length > 0 || beams.length > 0 || partyActive || laserActive;
      if (!hasInk && !fxHasInk) return;
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const w = Math.max(220, sw || 720);
      const pw = Math.round(w * curDpr);
      const ph = Math.round(FX_H * curDpr);
      if (fxCv.width !== pw || fxCv.height !== ph) {
        fxCv.style.width = `${w}px`;
        fxCv.width = pw;
        fxCv.height = ph;
      }
      fxCtx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
      fxCtx.clearRect(0, 0, w, FX_H);
      fxCtx.imageSmoothingEnabled = false;
      fxHasInk = hasInk;
      if (!hasInk) return;

      const dark = isDarkThemeNow();
      const mul = catSizeMul();
      const tpx = Math.max(1.2, +(PX * mul).toFixed(2));

      // Catnip Rhythm Party pulsing pastel equalizer bars above plant
      if (partyActive) {
        const pl = propById.plant;
        const bx = Math.round(pl.x + pl.cw * 0.5);
        const by = FX_H - pl.ch - 2;
        for (let k = 0; k < 4; k++) {
          const h = 2 + Math.round((0.5 + 0.5 * Math.sin(now * 0.018 + k * 1.4)) * 7);
          fxCtx.fillStyle = CLASSIC_BURST_COLS[k % CLASSIC_BURST_COLS.length];
          fxCtx.fillRect(bx - 8 + k * 5, by - h, 3, h);
        }
      }

      // Cozy Heart-Ribbon / Purr Resonance Arcs between buddy cats
      for (const bm of beams) {
        const cA = bm.catA ? cats.find((x) => x.id === bm.catA && x.visible) : null;
        const cB = bm.catB ? cats.find((x) => x.id === bm.catB && x.visible) : null;
        const x1 = cA ? cA.x + cA.cw * 0.5 : bm.ax;
        const y1 = FX_H + (cA ? cA.y - Math.round(cA.bodyRows * cA.px * 0.65) : bm.ay);
        const x2 = cB ? cB.x + cB.cw * 0.5 : bm.bx;
        const y2 = FX_H + (cB ? cB.y - Math.round(cB.bodyRows * cB.px * 0.65) : bm.by);
        const prog = Math.max(0, Math.min(1, (now - bm.bornAt) / Math.max(1, bm.until - bm.bornAt)));
        const fade = Math.sin(prog * Math.PI);
        const steps = 10;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const arc = Math.sin(u * Math.PI) * 10;
          const bx = Math.round(x1 + (x2 - x1) * u);
          const by = Math.round(y1 + (y2 - y1) * u - arc);
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.016 - i * 0.7);
          fxCtx.globalAlpha = Math.max(0.1, fade * (0.4 + pulse * 0.6));
          fxCtx.fillStyle = i % 2 === 0 ? '#F472B6' : '#FDE68A';
          fxCtx.fillRect(bx - 1, by - 1, 3, 3);
        }
      }
      fxCtx.globalAlpha = 1;

      // Floating Pixel Music Notes (Catnip Rhythm Party)
      for (const nt of notes) {
        fxCtx.globalAlpha = Math.max(0, nt.life);
        drawMiniGrid(fxCtx, SANCTUARY_SYMS.note, { b: nt.color }, Math.round(nt.x), Math.round(FX_H + nt.y), 1.5);
      }
      fxCtx.globalAlpha = 1;

      // Bouncing Pixel Dried-Fish Treats (小鱼干零食)
      for (const tr of treats) {
        const fw = FISH_TREAT_SPRITE[0].length * tpx;
        const fh = FISH_TREAT_SPRITE.length * tpx;
        const fx0 = Math.round(tr.x - fw * 0.5);
        const fy0 = Math.round(FX_H + tr.y - fh);
        fxCtx.fillStyle = dark ? 'rgba(253,230,138,0.28)' : 'rgba(245,158,11,0.22)';
        fxCtx.fillRect(fx0 - 1, fy0 - 1, Math.round(fw + 2), Math.round(fh + 2));
        drawMiniGrid(fxCtx, FISH_TREAT_SPRITE, FISH_TREAT_PAL, fx0, fy0, tpx);
      }

      // Classic Red-Dot Laser Pointer (逗猫红点激光)
      if (laserActive) {
        const lx = Math.max(12, Math.min(w - 12, ptr.localX));
        const ly = FX_H - 10;
        fxCtx.fillStyle = 'rgba(244,63,94,0.34)';
        if (typeof fxCtx.beginPath === 'function' && typeof fxCtx.arc === 'function') {
          fxCtx.beginPath();
          fxCtx.arc(lx, ly, 7, 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.fillStyle = '#FB7185';
          fxCtx.beginPath();
          fxCtx.arc(lx, ly, 3, 0, Math.PI * 2);
          fxCtx.fill();
        } else {
          fxCtx.fillRect(Math.round(lx - 4), Math.round(ly - 4), 8, 8);
          fxCtx.fillStyle = '#FB7185';
          fxCtx.fillRect(Math.round(lx - 2), Math.round(ly - 2), 4, 4);
        }
      }

      // Rising Hollow Pastel Catnip / Purr Bubbles
      for (const bb of bubbles) {
        const bx = Math.round(bb.x);
        const by = Math.round(FX_H + bb.y);
        const s = bb.sz;
        fxCtx.globalAlpha = Math.max(0, bb.life * 0.85);
        fxCtx.fillStyle = bb.color;
        fxCtx.fillRect(bx, by, s, 1);
        fxCtx.fillRect(bx, by + s - 1, s, 1);
        fxCtx.fillRect(bx, by, 1, s);
        fxCtx.fillRect(bx + s - 1, by, 1, s);
        fxCtx.fillStyle = '#ffffff';
        fxCtx.fillRect(bx + 1, by + 1, 1, 1);
      }

      // Pastel Sparkle / Confetti Particles
      for (const pt of particles) {
        fxCtx.globalAlpha = Math.max(0, pt.life);
        fxCtx.fillStyle = pt.color;
        fxCtx.fillRect(Math.round(pt.x), Math.round(FX_H + pt.y), pt.sz, pt.sz);
      }
      fxCtx.globalAlpha = 1;
    };

    const propById = {};
    const propNodes = SHELF_PROPS.map((sp) => {
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-cat-pet';
      cv.setAttribute('data-shelf-prop', sp.id);
      cv.setAttribute('aria-hidden', 'true');
      if (sp.title) cv.title = sp.title;
      const cols = sp.rows[0].length;
      const rowsLen = sp.rows.length;
      const cw = Math.round((cols + 2) * sp.px);
      const ch = Math.round((rowsLen + 1) * sp.px);
      cv.style.width = `${cw}px`;
      cv.style.height = `${ch}px`;
      cv.style.zIndex = '1';
      cv.style.cursor = 'pointer';
      wrap.appendChild(cv);

      let frontCv = null;
      let frontCtx = null;
      let frontCh = 0;
      if (sp.frontRows) {
        frontCv = markNoTrOwned(doc.createElement('canvas'));
        frontCv.className = 'ag-v2-cat-pet';
        frontCv.setAttribute('data-shelf-prop', sp.id + '-front');
        frontCv.setAttribute('aria-hidden', 'true');
        frontCh = Math.round((sp.frontRows.length + 1) * sp.px);
        frontCv.style.width = `${cw}px`;
        frontCv.style.height = `${frontCh}px`;
        frontCv.style.zIndex = '3';
        frontCv.style.pointerEvents = 'none';
        wrap.appendChild(frontCv);
        frontCtx = typeof frontCv.getContext === 'function' ? frontCv.getContext('2d') : null;
      }

      const node = {
        ...sp,
        cv,
        ctx: typeof cv.getContext === 'function' ? cv.getContext('2d') : null,
        frontCv,
        frontCtx,
        frontCh,
        cw,
        ch,
        x: 24,
        visible: true,
        drawnKey: '',
      };
      propById[sp.id] = node;

      const onPropClick = (ev) => {
        if (peekHidden || disposed || !node.visible) return;
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        const now = nowMs();
        const sw = Math.max(220, readStageWidth());
        markUserInteraction(now);
        if (sp.id === 'post') {
          focusNap = false;
          if (yarn.active) {
            yarn.vx = (yarn.x > sw * 0.5 ? -1 : 1) * (5.0 + Math.random() * 1.4);
            yarn.vy = -4.2;
            yarn.until = now + 7500;
            spawnBurst(yarn.x + 6, yarn.y - 6, 12);
            if (!butterfly.active && sw >= 300) {
              spawnButterfly(sw, now, true);
            }
            scheduleNext(true);
            return;
          }
          spawnYarn(node.x, now);
          spawnBurst(node.x + node.cw * 0.5, -node.ch * 0.7, 10);
          return;
        }
        if (sp.id === 'bowl') {
          focusNap = false;
          if (treats.length > 0) {
            for (let k = 0; k < 3; k++) {
              spawnFishTreat(
                sw * (0.24 + k * 0.22) + (Math.random() - 0.5) * 24,
                -(48 + k * 14),
                (Math.random() - 0.5) * 32,
                12
              );
            }
            spawnBurst(node.x + node.cw * 0.5, -14, 12);
          } else {
            spawnFishTreat(node.x + node.cw + 8, -14, 88 + Math.random() * 56, -130);
            spawnBurst(node.x + node.cw * 0.5, -10, 8);
          }
          scheduleNext(true);
          return;
        }
        if (sp.id === 'plant') {
          if (now - lastPlantClickAt < 420) {
            lastPlantClickAt = 0;
            partyUntil = 0;
            focusNap = !focusNap;
            applyFocusNapState(now);
            spawnBurst(node.x + node.cw * 0.5, -14, 8);
            return;
          }
          lastPlantClickAt = now;
          focusNap = false;
          partyUntil = now + 5500;
          lastPartyNoteAt = 0;
          spawnBurst(node.x + node.cw * 0.5, -node.ch, 10);
          spawnBubble(node.x + node.cw * 0.5, -node.ch, 4);
          for (const c of cats) {
            if (!c.visible || c.dragging) continue;
            c.targetX = null;
            c.targetProp = null;
            c.cuddleTarget = null;
            if (c.atProp === 'cushion' && c.y < 0) c.y = 0;
            c.atProp = null;
            if (!c.stackedOn) {
              c.vy = -3.4;
              c.y = -1;
            }
            setCatState(c, c.breed === 'tabby' ? 'knead' : c.breed === 'kitten' ? 'happy' : 'wave', now, 2800);
            setSym(c, 'note', now, 2200);
            paintCat(c, now);
          }
          scheduleNext(true);
          return;
        }
        if (sp.id === 'cushion') {
          focusNap = false;
          const lounger = cats.find((c) => c.visible && !c.dragging && c.atProp === 'cushion') || null;
          if (lounger && !cats.some((o) => o.visible && o.stackedOn === lounger.id)) {
            const buddy = cats.find((c) => c.visible && !c.dragging && c !== lounger && !c.stackedOn && c.breed === 'kitten')
              || cats.find((c) => c.visible && !c.dragging && c !== lounger && !c.stackedOn) || null;
            if (buddy) {
              buddy.atProp = null;
              buddy.targetProp = null;
              const goalX = lounger.x + (lounger.cw - buddy.cw) * 0.5;
              if (Math.abs(goalX - buddy.x) <= 22) {
                buddy.stackedOn = lounger.id;
                buddy.autoStackUntil = now + 7200;
                buddy.targetX = null;
                buddy.cuddleTarget = null;
                setCatState(buddy, 'happy', now, 1600);
                setSym(buddy, 'heart', now, 1600);
                lounger.squishUntil = now + 260;
                setSym(lounger, 'hearts2', now, 1600);
                spawnBurst(lounger.x + lounger.cw * 0.5, -22, 10);
                addBeam(buddy.x + buddy.cw * 0.5, -24, lounger.x + lounger.cw * 0.5, -14, now, 1500, buddy.id, lounger.id);
              } else {
                buddy.targetX = Math.max(18, Math.min(sw - 18 - buddy.cw, Math.round(goalX)));
                buddy.cuddleTarget = 'stack:' + lounger.id;
                setCatState(buddy, 'walk', now, 6200);
                buddy.dir = buddy.targetX >= buddy.x ? 1 : -1;
                setSym(buddy, 'heart', now, 900);
              }
              paintCat(buddy, now);
              scheduleNext(true);
              return;
            }
          }
        }
        focusNap = false;
        let best = null;
        let bestD = Infinity;
        for (const c of cats) {
          if (!c.visible || c.dragging) continue;
          const d = Math.abs(c.x + c.cw * 0.5 - (node.x + node.cw * 0.5));
          if (d < bestD) {
            bestD = d;
            best = c;
          }
        }
        if (best) {
          sendCatToProp(best, sp.id, now, true);
          spawnBurst(node.x + node.cw * 0.5, -12, 7);
          paintCat(best, now);
          scheduleNext(true);
        }
      };
      cv.addEventListener('pointerdown', onPropClick);
      node.cleanup = () => cv.removeEventListener('pointerdown', onPropClick);
      return node;
    });

    let lastPropsSw = 0;
    let lastPropsKey = '';
    const computePropX = (pr, sw) => {
      const minX = 18;
      const maxX = Math.max(minX + 4, sw - minX - pr.cw);
      if (pr.id === 'bowl') return Math.min(maxX, Math.max(minX, Math.round(sw * pr.pct)));
      return Math.max(minX, Math.min(maxX, Math.round(sw * pr.pct - pr.cw * 0.5)));
    };

    const drawProps = (sw, force = false) => {
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const dark = isDarkThemeNow();
      const propsKey = `${sw}:${curDpr}:${dark ? 1 : 0}:${sCfg.catProps}:${sCfg.mascotSize}:${sw < 420 ? 1 : 0}`;
      if (!force && sw === lastPropsSw && propsKey === lastPropsKey) return;
      lastPropsSw = sw;
      lastPropsKey = propsKey;

      const propsEnabled = sCfg.catProps !== 'off';
      const compact = sw < 420;
      const halo = dark ? DARK_HALO_COLOR : null;

      for (const pr of propNodes) {
        const show = propsEnabled && (!compact || pr.compactVisible);
        pr.visible = show;
        pr.cv.style.display = show ? '' : 'none';
        if (pr.frontCv) pr.frontCv.style.display = show ? '' : 'none';
        if (!show) continue;

        pr.x = computePropX(pr, sw);
        const tx = `translate3d(${Math.round(pr.x)}px,0px,0)`;
        if (pr.cv.style.transform !== tx) pr.cv.style.transform = tx;
        if (pr.frontCv && pr.frontCv.style.transform !== tx) pr.frontCv.style.transform = tx;

        const dKey = `${curDpr}:${dark ? 1 : 0}:${pr.px}`;
        if (pr.ctx && (force || pr.drawnKey !== dKey || pr.cv.width === 0)) {
          pr.drawnKey = dKey;
          const pw = Math.round((pr.rows[0].length + 2) * pr.px * curDpr);
          const ph = Math.round((pr.rows.length + 1) * pr.px * curDpr);
          pr.cv.width = pw;
          pr.cv.height = ph;
          pr.ctx.setTransform(1, 0, 0, 1, 0, 0);
          pr.ctx.clearRect(0, 0, pw, ph);
          pr.ctx.imageSmoothingEnabled = false;
          drawCrispGrid(pr.ctx, pr.rows, pr.px, curDpr, 1, 1, (ch) => (ch === '.' ? null : pr.pal[ch]), false, pw, halo);

          if (pr.frontCv && pr.frontCtx && pr.frontRows) {
            const fph = Math.round((pr.frontRows.length + 1) * pr.px * curDpr);
            pr.frontCv.width = pw;
            pr.frontCv.height = fph;
            pr.frontCtx.setTransform(1, 0, 0, 1, 0, 0);
            pr.frontCtx.clearRect(0, 0, pw, fph);
            pr.frontCtx.imageSmoothingEnabled = false;
            drawCrispGrid(pr.frontCtx, pr.frontRows, pr.px, curDpr, 1, 1, (ch) => (ch === '.' ? null : pr.pal[ch]), false, pw, null);
          }
        }
      }
    };

    // Shared interactive pixel yarn ball (scales cleanly with mascotSize)
    const yarnCv = markNoTrOwned(doc.createElement('canvas'));
    yarnCv.className = 'ag-v2-cat-pet';
    yarnCv.setAttribute('aria-hidden', 'true');
    let yarnPx = PX;
    let yarnSize = Math.round((YARN_SPRITE[0].length + 2) * yarnPx);
    yarnCv.style.width = `${yarnSize}px`;
    yarnCv.style.height = `${yarnSize}px`;
    yarnCv.style.zIndex = '5';
    yarnCv.style.display = 'none';
    yarnCv.style.pointerEvents = 'none';
    wrap.appendChild(yarnCv);
    const yarn = {
      cv: yarnCv,
      ctx: typeof yarnCv.getContext === 'function' ? yarnCv.getContext('2d') : null,
      active: false,
      x: 120,
      y: 0,
      vx: 0,
      vy: 0,
      until: 0,
      lastHitCat: null,
      lastHitAt: 0,
      drawnKey: '',
    };
    const drawYarn = () => {
      if (!yarn.ctx) return;
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const dark = isDarkThemeNow();
      const dKey = `${curDpr}:${dark ? 1 : 0}:${yarnPx}`;
      const pw = Math.round(yarnSize * curDpr);
      if (yarn.cv.width !== pw || yarn.drawnKey !== dKey) {
        yarn.drawnKey = dKey;
        yarn.cv.width = pw;
        yarn.cv.height = pw;
        yarn.ctx.setTransform(1, 0, 0, 1, 0, 0);
        yarn.ctx.clearRect(0, 0, pw, pw);
        yarn.ctx.imageSmoothingEnabled = false;
        drawCrispGrid(
          yarn.ctx,
          YARN_SPRITE,
          yarnPx,
          curDpr,
          1,
          1,
          (ch) => (ch === '.' ? null : ch === 'O' ? '#2D1D28' : ch === 'p' ? '#FBCFE8' : '#F472B6'),
          false,
          pw,
          dark ? DARK_HALO_COLOR : null
        );
      }
      yarn.cv.style.transform = `translate3d(${Math.round(yarn.x)}px,${Math.round(yarn.y)}px,0)`;
    };
    const spawnYarn = (originX, now) => {
      const sw = Math.max(220, readStageWidth());
      dismissButterfly();
      yarn.active = true;
      yarn.x = Math.max(24, Math.min(sw - 38, originX));
      yarn.y = -8;
      yarn.vx = (originX > sw * 0.5 ? -1 : 1) * (3.6 + Math.random() * 1.6);
      yarn.vy = -3.8;
      yarn.until = now + 8500;
      yarn.lastHitCat = null;
      yarn.lastHitAt = 0;
      yarn.cv.style.display = '';
      drawYarn();
      scheduleNext(true);
    };

    // Occasional pastel pixel butterfly (idle / manual summon, scales cleanly with mascotSize)
    const bfCv = markNoTrOwned(doc.createElement('canvas'));
    bfCv.className = 'ag-v2-cat-pet';
    bfCv.setAttribute('data-sanctuary-fx', 'butterfly');
    bfCv.setAttribute('aria-hidden', 'true');
    let bfPx = PX;
    let bfW = Math.round((5 + 2) * bfPx);
    let bfH = Math.round((4 + 2) * bfPx);
    bfCv.style.width = `${bfW}px`;
    bfCv.style.height = `${bfH}px`;
    bfCv.style.zIndex = '5';
    bfCv.style.display = 'none';
    bfCv.style.pointerEvents = 'none';
    wrap.appendChild(bfCv);
    const butterfly = {
      cv: bfCv,
      ctx: typeof bfCv.getContext === 'function' ? bfCv.getContext('2d') : null,
      active: false,
      fleeing: false,
      manual: false,
      x: 120,
      y: -18,
      baseY: -18,
      vx: 0.9,
      phase: 0,
      tint: 0,
      bornAt: 0,
      until: 0,
      nextSpawnAt: nowMs() + 20000 + Math.random() * 12000,
      hunterId: null,
      drawnKey: '',
    };
    const BUTTERFLY_TINTS = [
      { p: '#F9A8D4', y: '#FDE68A', O: '#4A3348' },
      { p: '#93C5FD', y: '#DDD6FE', O: '#2E3B55' },
      { p: '#FDE68A', y: '#FCA5A5', O: '#4A3828' },
    ];
    const dismissButterfly = () => {
      if (!butterfly.active) return;
      butterfly.active = false;
      butterfly.fleeing = false;
      butterfly.manual = false;
      butterfly.hunterId = null;
      butterfly.cv.style.display = 'none';
    };
    const drawButterfly = (now) => {
      if (!butterfly.ctx) return;
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const dark = isDarkThemeNow();
      const frameIdx = Math.floor(now / 150) % 2;
      const dKey = `${frameIdx}:${butterfly.tint}:${curDpr}:${dark ? 1 : 0}:${bfPx}`;
      const pw = Math.round(bfW * curDpr);
      const ph = Math.round(bfH * curDpr);
      if (butterfly.cv.width !== pw || butterfly.cv.height !== ph || butterfly.drawnKey !== dKey) {
        butterfly.drawnKey = dKey;
        butterfly.cv.width = pw;
        butterfly.cv.height = ph;
        butterfly.ctx.setTransform(1, 0, 0, 1, 0, 0);
        butterfly.ctx.clearRect(0, 0, pw, ph);
        butterfly.ctx.imageSmoothingEnabled = false;
        const pal = BUTTERFLY_TINTS[butterfly.tint % BUTTERFLY_TINTS.length];
        drawCrispGrid(
          butterfly.ctx,
          BUTTERFLY_FRAMES[frameIdx],
          bfPx,
          curDpr,
          1,
          1,
          (ch) => (ch === '.' ? null : pal[ch] || pal.p),
          butterfly.vx < 0,
          pw,
          dark ? DARK_HALO_COLOR : null
        );
      }
      butterfly.cv.style.transform = `translate3d(${Math.round(butterfly.x)}px,${Math.round(butterfly.y)}px,0)`;
    };
    const spawnButterfly = (sw, now, manual = false) => {
      const fromLeft = Math.random() < 0.5;
      butterfly.active = true;
      butterfly.fleeing = false;
      butterfly.manual = Boolean(manual);
      butterfly.x = fromLeft ? 24 : sw - 36;
      butterfly.baseY = -(18 + Math.round(Math.random() * 8));
      butterfly.y = butterfly.baseY;
      butterfly.vx = (fromLeft ? 1 : -1) * (0.95 + Math.random() * 0.45);
      butterfly.phase = Math.random() * Math.PI * 2;
      butterfly.tint = Math.floor(Math.random() * BUTTERFLY_TINTS.length);
      butterfly.bornAt = now;
      butterfly.until = now + 7500 + Math.random() * 2500;
      butterfly.hunterId = null;
      butterfly.cv.style.display = '';
      drawButterfly(now);
    };

    const readWrapRect = (force = false) => {
      const t = nowMs();
      if (!force && wrapRectCache && wrapRectCache.width > 0 && t - wrapRectAt < 1000) return wrapRectCache;
      if (typeof wrap.getBoundingClientRect !== 'function') return null;
      wrapRectCache = wrap.getBoundingClientRect();
      wrapRectAt = t;
      return wrapRectCache;
    };

    const ptr = { active: false, clientX: 0, clientY: 0, localX: 360, localY: 20, inStage: false, lastAt: 0 };
    const onGlobalMove = (ev) => {
      if (disposed || shouldSuspend()) return;
      const now = nowMs();
      ptr.active = true;
      ptr.clientX = (ev && ev.clientX) || 0;
      ptr.clientY = (ev && ev.clientY) || 0;
      ptr.lastAt = now;
      const rect = readWrapRect(false);
      if (rect) {
        ptr.localX = ptr.clientX - rect.left;
        ptr.localY = ptr.clientY - rect.top;
        ptr.inStage = ptr.localX >= -20 && ptr.localX <= rect.width + 20 && ptr.localY >= -60 && ptr.localY <= rect.height + 40;
      }
    };
    const onTossYarn = () => {
      if (shouldSuspend() || streaming || vramReclaimed) return;
      const now = nowMs();
      const sw = Math.max(220, readStageWidth());
      markUserInteraction(now);
      focusNap = false;
      spawnYarn(sw - 34, now);
      spawnBurst(sw - 34, -14, 9);
    };
    const onKeyPulse = () => {
      if (disposed || shouldSuspend() || focusNap || sCfg.catQuietMode === 'nap') return;
      const now = nowMs();
      markUserInteraction(now);
      typingUntil = now + 520;
      const lead = cats.find((c) => c.visible && !c.dragging) || null;
      if (lead) {
        lead.squishUntil = now + 150;
        if (lead.breed === 'tabby' && (lead.state === 'sit' || lead.state === 'loaf')) {
          setCatState(lead, 'knead', now, 700);
        }
        paintCat(lead, now);
      }
      scheduleNext(true);
    };
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pointermove', onGlobalMove, { passive: true });
      win.addEventListener('ag-prism-toss-yarn', onTossYarn);
    }
    const anchorParent = hostEl.parentElement;
    if (anchorParent && typeof anchorParent.addEventListener === 'function') {
      anchorParent.addEventListener('keydown', onKeyPulse, { passive: true });
    }

    const setSym = (c, sym, now, dur) => {
      c.sym = sym;
      c.symBornAt = now;
      c.symUntil = now + dur;
    };

    const notifyDragState = () => {
      let any = false;
      for (const c of cats) {
        if (c.dragging) {
          any = true;
          break;
        }
      }
      try { onDragStateChange(any); } catch (_) {}
    };

    const cats = CAT_PRESETS.map((pr, idx) => {
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-cat-pet';
      cv.setAttribute('data-cat-id', pr.id);
      cv.setAttribute('data-cat-breed', pr.breed);
      cv.setAttribute('aria-hidden', 'true');
      const totalCols = pr.bodyCols + PAD_X * 2;
      const totalRows = pr.bodyRows + HEADROOM_ROWS;
      const cw = Math.round(totalCols * pr.px);
      const ch = Math.round(totalRows * pr.px);
      cv.style.width = `${cw}px`;
      cv.style.height = `${ch}px`;
      cv.style.zIndex = '4';
      wrap.appendChild(cv);
      const now0 = nowMs();
      const initStates = ['loaf', 'sit', 'sit', 'sit'];
      const c = {
        ...pr,
        idx,
        totalCols,
        totalRows,
        cv,
        ctx: typeof cv.getContext === 'function' ? cv.getContext('2d') : null,
        cw,
        ch,
        x: 40 + idx * 96,
        y: 0,
        vy: 0,
        dir: idx % 2 === 0 ? -1 : 1,
        state: initStates[idx] || 'sit',
        stateBornAt: now0,
        until: now0 + 3400 + idx * 1200,
        targetX: null,
        targetProp: null,
        atProp: null,
        cuddleTarget: null,
        stackedOn: null,
        autoStackUntil: 0,
        queuedHop: false,
        tsundereUntil: 0,
        squishUntil: 0,
        landUntil: 0,
        boopOffset: 0,
        boopBornAt: 0,
        boopUntil: 0,
        blinkUntil: 0,
        nextBlink: now0 + 1600 + idx * 850,
        twitchUntil: 0,
        nextTwitch: now0 + 3200 + idx * 1350,
        sym: null,
        symBornAt: 0,
        symUntil: 0,
        petCount: 0,
        lastPetAt: 0,
        rapidClicks: 0,
        lastClickAt: 0,
        rubEnergy: 0,
        lastRubX: 0,
        partyJumpAt: 0,
        dragging: false,
        dragStartX: 0,
        dragStartY: 0,
        dragMoved: false,
        cancelDrag: null,
        visible: true,
        lastSig: '',
        lastTx: '',
        lastZ: '4',
        placed: false,
      };

      const readLocalY = (ev) => {
        if (ev && typeof ev.offsetY === 'number' && Number.isFinite(ev.offsetY)) return ev.offsetY;
        if (ev && typeof ev.clientY === 'number' && typeof cv.getBoundingClientRect === 'function') {
          const r = cv.getBoundingClientRect();
          if (r && r.height > 0) return ev.clientY - r.top;
        }
        return HEADROOM_ROWS * c.px;
      };

      const onHoverMove = (ev) => {
        if (peekHidden || disposed || !c.visible || c.dragging) return;
        const hitBody = readLocalY(ev) >= HEADROOM_ROWS * c.px;
        const nextCur = hitBody ? 'grab' : 'default';
        if (cv.style.cursor !== nextCur) cv.style.cursor = nextCur;
        if (!hitBody) return;
        const lx = (ev && ev.clientX) || 0;
        if (c.lastRubX) {
          c.rubEnergy += Math.min(28, Math.abs(lx - c.lastRubX));
        }
        c.lastRubX = lx;
        if (c.rubEnergy > 52) {
          c.rubEnergy = 0;
          const now = nowMs();
          markUserInteraction(now);
          focusNap = false;
          c.squishUntil = now + 260;
          setCatState(c, c.breed === 'tabby' ? 'knead' : 'happy', now, 1600);
          setSym(c, 'heart', now, 1400);
          spawnBurst(c.x + c.cw * 0.5, c.y - 18, 6);
          spawnBubble(c.x + c.cw * 0.5, c.y - 20, 2);
          paintCat(c, now);
          scheduleNext(true);
        }
      };

      const onDbl = (ev) => {
        if (peekHidden || disposed || !c.visible) return;
        if (readLocalY(ev) < HEADROOM_ROWS * c.px) return;
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        const now = nowMs();
        markUserInteraction(now);
        focusNap = false;
        spawnFishTreat(c.x + c.cw * 0.5 + (c.dir > 0 ? 58 : -58), -52, (Math.random() - 0.5) * 32, 10);
        spawnBurst(c.x + c.cw * 0.5, c.y - 20, 7);
        scheduleNext(true);
      };

      const onCtxMenu = (ev) => {
        if (peekHidden || disposed || !c.visible) return;
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        const now = nowMs();
        markUserInteraction(now);
        focusNap = false;
        laserUntil = now < laserUntil ? 0 : now + 10000;
        if (laserUntil > now) {
          ptr.inStage = true;
          spawnBurst(c.x + c.cw * 0.5, c.y - 18, 6);
        }
        scheduleNext(true);
      };

      const onPd = (ev) => {
        if (peekHidden || disposed || !c.visible) return;
        if (ev && (ev.shiftKey || ev.button === 2)) {
          if (ev.stopPropagation) ev.stopPropagation();
          if (ev.preventDefault) ev.preventDefault();
          const now = nowMs();
          markUserInteraction(now);
          focusNap = false;
          laserUntil = now < laserUntil ? 0 : now + 10000;
          if (laserUntil > now) {
            ptr.inStage = true;
            spawnBurst(c.x + c.cw * 0.5, c.y - 18, 6);
          }
          scheduleNext(true);
          return;
        }
        if (ev && ev.button !== undefined && ev.button !== 0) return;
        if (readLocalY(ev) < HEADROOM_ROWS * c.px) return;
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();

        const nowDown = nowMs();
        markUserInteraction(nowDown);
        c.rapidClicks = nowDown - c.lastClickAt < 460 ? c.rapidClicks + 1 : 1;
        c.lastClickAt = nowDown;
        if (c.rapidClicks >= 4) {
          c.rapidClicks = 0;
          focusNap = false;
          c.targetX = null;
          c.targetProp = null;
          c.atProp = null;
          c.stackedOn = null;
          c.autoStackUntil = 0;
          setCatState(c, c.poses.tilt ? 'tilt' : 'stand', nowDown, 1900);
          c.twitchUntil = nowDown + 700;
          c.vy = -2.6;
          c.y = -1;
          setSym(c, 'sweat', nowDown, 1700);
          spawnBurst(c.x + c.cw * 0.5, c.y - 18, 10);
          paintCat(c, nowDown);
          scheduleNext(true);
          return;
        }
        if (c.cancelDrag) c.cancelDrag();

        c.dragging = true;
        c.dragMoved = false;
        c.targetX = null;
        c.targetProp = null;
        c.atProp = null;
        c.cuddleTarget = null;
        c.stackedOn = null;
        c.autoStackUntil = 0;
        for (const o of cats) {
          if (o.stackedOn === c.id) {
            o.stackedOn = null;
            o.autoStackUntil = 0;
          }
        }
        c.dragStartX = (ev && ev.clientX) || 0;
        c.dragStartY = (ev && ev.clientY) || 0;
        const x0 = c.x;
        const y0 = c.y;

        const unbind = () => {
          if (win && typeof win.removeEventListener === 'function') {
            win.removeEventListener('pointermove', onPm);
            win.removeEventListener('pointerup', onPu);
            win.removeEventListener('pointercancel', onPu);
          }
          c.cancelDrag = null;
        };

        const onPm = (mv) => {
          if (!c.dragging || disposed || peekHidden) return;
          const dx = ((mv && mv.clientX) || 0) - c.dragStartX;
          const dy = ((mv && mv.clientY) || 0) - c.dragStartY;
          if (!c.dragMoved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
            c.dragMoved = true;
            notifyDragState();
          }
          if (c.dragMoved) {
            const sw = Math.max(220, readStageWidth());
            c.x = Math.max(18, Math.min(sw - 18 - c.cw, x0 + dx));
            c.y = Math.min(0, Math.max(-56, y0 + dy));
            setCatState(c, 'dangle', nowMs(), 900);
            paintCat(c, nowMs());
          }
        };

        const onPu = () => {
          unbind();
          const wasDragging = c.dragging;
          c.dragging = false;
          notifyDragState();
          if (!wasDragging || disposed || peekHidden) return;
          const now = nowMs();
          markUserInteraction(now);
          if (!c.dragMoved) {
            focusNap = false;
            c.petCount = now - c.lastPetAt < 2200 ? c.petCount + 1 : 1;
            c.lastPetAt = now;
            if (c.breed === 'tabby') {
              setCatState(c, 'happy', now, 1500);
              c.squishUntil = now + 260;
              setSym(c, c.petCount >= 3 ? 'hearts2' : 'heart', now, 1400);
              c.vy = -3.2;
              c.y = -1;
            } else if (c.breed === 'kitten') {
              setCatState(c, 'happy', now, 1500);
              c.queuedHop = true;
              setSym(c, 'spark', now, 1300);
              c.vy = -4.3;
              c.y = -1;
            } else if (c.breed === 'calico') {
              setCatState(c, 'happy', now, 1600);
              setSym(c, c.petCount >= 3 ? 'hearts2' : 'note', now, 1500);
              c.vy = -3.4;
              c.y = -1;
            } else {
              setCatState(c, 'tilt', now, 1800);
              c.tsundereUntil = now + 520;
              setSym(c, 'q', now, 520);
            }
            spawnBurst(c.x + c.cw * 0.5, c.y - 18, 7);
          } else {
            let stacked = false;
            for (const other of cats) {
              if (!other.visible || other === c || other.dragging || other.stackedOn) continue;
              const dxCenter = Math.abs((c.x + c.cw * 0.5) - (other.x + other.cw * 0.5));
              const targetStackY = other.y - Math.round(other.bodyRows * other.px * 0.72);
              if (dxCenter < 34 && Math.abs(c.y - targetStackY) < 32) {
                c.stackedOn = other.id;
                c.autoStackUntil = 0;
                c.vy = 0;
                setCatState(c, 'happy', now, 1600);
                setSym(c, 'spark', now, 1500);
                other.squishUntil = now + 260;
                setSym(other, 'heart', now, 1500);
                spawnBurst(c.x + c.cw * 0.5, c.y - 18, 10);
                addBeam(c.x + c.cw * 0.5, c.y - 12, other.x + other.cw * 0.5, other.y - 12, now, 1300, c.id, other.id);
                stacked = true;
                break;
              }
            }
            if (!stacked) {
              setCatState(c, 'happy', now, 1000);
              c.vy = 0;
              setSym(c, 'heart', now, 900);
              spawnBurst(c.x + c.cw * 0.5, c.y - 16, 6);
            }
          }
          paintCat(c, now);
          scheduleNext(true);
        };

        c.cancelDrag = () => {
          unbind();
          if (c.dragging) {
            c.dragging = false;
            c.dragMoved = false;
            c.y = 0;
            c.vy = 0;
            if (c.state === 'dangle') c.state = 'sit';
            notifyDragState();
          }
        };

        if (win && typeof win.addEventListener === 'function') {
          win.addEventListener('pointermove', onPm);
          win.addEventListener('pointerup', onPu);
          win.addEventListener('pointercancel', onPu);
        }
      };

      cv.addEventListener('pointerdown', onPd);
      cv.addEventListener('pointermove', onHoverMove, { passive: true });
      cv.addEventListener('dblclick', onDbl);
      cv.addEventListener('contextmenu', onCtxMenu);
      c.cleanup = () => {
        if (c.cancelDrag) c.cancelDrag();
        cv.removeEventListener('pointerdown', onPd);
        cv.removeEventListener('pointermove', onHoverMove);
        cv.removeEventListener('dblclick', onDbl);
        cv.removeEventListener('contextmenu', onCtxMenu);
      };
      return c;
    });

    const cancelAllDrags = () => {
      for (const c of cats) {
        if (c.cancelDrag) c.cancelDrag();
        else if (c.dragging) {
          c.dragging = false;
          c.y = 0;
          c.vy = 0;
        }
      }
      notifyDragState();
    };
    const unregisterDragRelease = registerDragRelease(cancelAllDrags);

    const syncActiveCatTiers = (sw) => {
      const cfgMax = sCfg.catCount === '1' ? 1 : sCfg.catCount === '2' ? 2 : 4;
      const widthMax = sw < 300 ? 2 : sw < 420 ? 3 : 4;
      const limit = Math.min(cfgMax, widthMax);
      for (let i = 0; i < cats.length; i++) {
        const c = cats[i];
        const show = i < limit;
        if (c.visible !== show) {
          c.visible = show;
          c.cv.style.display = show ? '' : 'none';
          if (!show && c.cancelDrag) c.cancelDrag();
        }
      }
    };

    const isPropBusy = (propId, excludeCat) =>
      cats.some((o) => o.visible && o !== excludeCat && (o.atProp === propId || o.targetProp === propId));

    const propAnchorX = (c, propId, sw) => {
      const pr = propById[propId];
      if (!pr || !pr.visible) return c.x;
      const minX = 18;
      const maxX = Math.max(minX + 8, sw - 18 - c.cw);
      let tx = pr.x + pr.cw * 0.5 - c.cw * 0.5;
      if (propId === 'bowl') tx = pr.x + pr.cw - 4;
      else if (propId === 'post') tx = pr.x - c.cw + 5;
      else if (propId === 'plant') tx = pr.x + pr.cw - 2;
      return Math.max(minX, Math.min(maxX, Math.round(tx)));
    };

    const arriveAtProp = (c, propId, now) => {
      c.targetX = null;
      c.targetProp = null;
      c.atProp = propId;
      if (propId === 'cushion') {
        setCatState(c, 'sleep', now, 7600 + Math.random() * 5200);
        c.y = -2;
        c.vy = 0;
        c.sym = null;
      } else if (propId === 'bowl') {
        c.dir = -1;
        setCatState(c, 'eat', now, (c.breed === 'tabby' ? 4200 : 3200) + Math.random() * 1800);
        setSym(c, c.breed === 'tabby' ? 'fish' : 'heart', now, 1600);
      } else if (propId === 'post') {
        c.dir = 1;
        setCatState(c, c.breed === 'ragdoll' ? 'scratch' : 'wave', now, (c.breed === 'ragdoll' ? 2600 : 2000) + Math.random() * 1200);
        setSym(c, 'spark', now, 1300);
      } else {
        c.dir = -1;
        setCatState(c, 'happy', now, 1800);
        setSym(c, 'note', now, 1300);
      }
    };

    const sendCatToProp = (c, propId, now, fromClick) => {
      const pr = propById[propId];
      if (!pr || !pr.visible) return;
      const sw = Math.max(220, readStageWidth());
      drawProps(sw);
      const tx = propAnchorX(c, propId, sw);
      c.atProp = null;
      c.cuddleTarget = null;
      if (c.y < 0 && c.vy === 0) c.y = 0;
      if (Math.abs(tx - c.x) <= 6) {
        c.x = tx;
        arriveAtProp(c, propId, now);
      } else {
        c.targetX = tx;
        c.targetProp = propId;
        setCatState(c, 'walk', now, 7000);
        c.dir = tx > c.x ? 1 : -1;
        if (fromClick) setSym(c, 'spark', now, 750);
      }
    };

    const overlapsAnyProp = (cx, cw) => {
      const a0 = cx + 2;
      const a1 = cx + cw - 2;
      for (const pr of propNodes) {
        if (!pr.visible) continue;
        if (a1 > pr.x - 4 && a0 < pr.x + pr.cw + 4) return pr;
      }
      return null;
    };

    const hasCrowdNear = (c, cx) => {
      for (const o of cats) {
        if (!o.visible || o === c || o.dragging) continue;
        const minSep = (c.cw + o.cw) * 0.54;
        if (Math.abs(cx + c.cw * 0.5 - (o.x + o.cw * 0.5)) < minSep) return o;
      }
      return null;
    };

    const pickClearSpot = (c, sw) => {
      const minX = 22;
      const maxX = Math.max(minX + 16, sw - 22 - c.cw);
      let bestX = c.x;
      let bestScore = -1e9;
      for (let tries = 0; tries < 14; tries++) {
        const cand = Math.round(minX + Math.random() * (maxX - minX));
        let nearestCat = Infinity;
        for (const o of cats) {
          if (!o.visible || o === c) continue;
          nearestCat = Math.min(nearestCat, Math.abs(cand + c.cw * 0.5 - (o.x + o.cw * 0.5)));
        }
        let propPenalty = 0;
        for (const pr of propNodes) {
          if (!pr.visible) continue;
          const overlap = Math.min(cand + c.cw, pr.x + pr.cw + 4) - Math.max(cand, pr.x - 4);
          if (overlap > 0) propPenalty += 120 + overlap * 2;
        }
        const score = Math.min(nearestCat, 140) - propPenalty;
        if (score > bestScore) {
          bestScore = score;
          bestX = cand;
        }
      }
      return bestX;
    };

    const resolvePoseKey = (c, now) => {
      // Per-cat phase desynchronization so the 4 cats never breathe/sway/walk in robotic lockstep
      const t = now + c.idx * 370;
      const elapsed = Math.max(0, now - (c.stateBornAt || 0));
      const fastStep = Math.floor(t / 150) % 2;
      const medStep = Math.floor(t / 280) % 2;
      const slowStep = Math.floor(t / 520) % 2;
      const sleepStep = Math.floor(t / 1050) % 2;
      const p = c.poses;

      if (c.dragging || c.state === 'dangle') return 'dangle';
      if (now < c.squishUntil && p.squish) return 'squish';
      if (now < c.landUntil) return p.squish ? 'squish' : 'sitA';
      if (c.state === 'pounce' || (c.y < -5 && p.pounce)) return p.pounce ? 'pounce' : 'happy';
      if (c.state === 'wiggle' && p.wiggle1) return fastStep === 0 ? 'wiggle1' : 'wiggle2';
      if (c.state === 'scratch' && p.scratch1) return Math.floor(t / 160) % 2 === 0 ? 'scratch1' : 'scratch2';
      if (c.state === 'loaf' && p.loaf1) return slowStep === 0 ? 'loaf1' : 'loaf2';
      if ((c.state === 'knead' || c.state === 'belly') && p.knead1) return Math.floor(t / 300) % 2 === 0 ? 'knead1' : 'knead2';
      if (c.state === 'yawn' && p.yawn1) {
        // Natural hold: open (0..280ms) -> full cozy yawn (280..1250ms) -> close
        return elapsed >= 280 && elapsed < 1250 ? 'yawn1' : 'yawn2';
      }
      if (c.state === 'stretch' && p.stretch1) {
        // Natural hold: prep (0..360ms) -> comfy stretch hold (360ms+)
        return elapsed < 360 ? 'stretch1' : 'stretch2';
      }
      if (c.state === 'tilt' && p.tilt) return 'tilt';
      if (c.state === 'walk') {
        // Smooth 4-beat walk cycle: walk1 -> standA -> walk2 -> standA
        const beat = Math.floor(t / (c.stepMs || 165)) % 4;
        return beat === 0 ? 'walk1' : beat === 2 ? 'walk2' : 'standA';
      }
      if (c.state === 'eat') return medStep === 0 ? 'eat1' : 'eat2';
      if (c.state === 'sleep') return sleepStep === 0 ? 'sleep1' : 'sleep2';
      if (c.state === 'sit') return slowStep === 0 ? 'sitA' : 'sitB';
      if (c.state === 'groom' && p.groom1) return Math.floor(t / 300) % 2 === 0 ? 'groom1' : 'groom2';
      if (c.state === 'wave') return Math.floor(t / 210) % 2 === 0 ? 'wave1' : 'wave2';
      if (c.state === 'happy') return 'happy';
      if (now < c.twitchUntil && p.earL) return 'earL';
      if (now < c.blinkUntil && p.blink) return 'blink';
      return slowStep === 0 ? 'standA' : 'standB';
    };

    const paintCat = (c, now) => {
      if (!c.visible) return;
      const ctx2 = c.ctx;
      if (!ctx2) return;
      const curDpr = Math.max(1, Math.min(2, readDpr() || 1));
      const dark = isDarkThemeNow();
      const pw = Math.round(c.totalCols * c.px * curDpr);
      const ph = Math.round(c.totalRows * c.px * curDpr);
      if (c.cv.width !== pw || c.cv.height !== ph) {
        c.cv.width = pw;
        c.cv.height = ph;
        c.lastSig = '';
      }
      const nextZ = c.dragging ? '6' : c.atProp === 'cushion' ? '2' : '4';
      if (c.lastZ !== nextZ) {
        c.lastZ = nextZ;
        c.cv.style.zIndex = nextZ;
      }
      let boopDx = 0;
      if (now < c.boopUntil && c.boopOffset) {
        const bp = Math.max(0, Math.min(1, (now - c.boopBornAt) / Math.max(1, c.boopUntil - c.boopBornAt)));
        boopDx = Math.round(Math.sin(bp * Math.PI) * c.boopOffset);
      }
      const tx = `translate3d(${Math.round(c.x + boopDx)}px,${Math.round(c.y)}px,0)`;
      if (c.lastTx !== tx) {
        c.lastTx = tx;
        c.cv.style.transform = tx;
      }

      const poseKey = resolvePoseKey(c, now);
      let activeSym = null;
      let symPhase = 0;
      if (c.sym && now < c.symUntil) {
        activeSym = c.sym;
        const dur = Math.max(400, c.symUntil - c.symBornAt);
        symPhase = Math.min(5, Math.floor(((now - c.symBornAt) / dur) * 6));
      } else if (c.state === 'sleep') {
        const zCycle = ((now + c.idx * 450) % 2000) / 2000;
        activeSym = zCycle < 0.5 ? 'z1' : 'z2';
        symPhase = Math.min(5, Math.floor(zCycle * 6));
      } else if (thinking && c.idx <= 1 && !focusNap && c.state === 'sit') {
        const tCycle = ((now + c.idx * 400) % 2200) / 2200;
        activeSym = c.idx === 0 ? 'think' : 'q';
        symPhase = Math.min(5, Math.floor(tCycle * 6));
      } else if (c.state === 'eat' && Math.floor((now + c.idx * 300) / 1100) % 2 === 0) {
        activeSym = c.breed === 'tabby' ? 'fish' : 'note';
        symPhase = Math.floor(((now + c.idx * 300) % 1100) / 220);
      } else if (c.state === 'groom' && Math.floor((now + c.idx * 300) / 1200) % 2 === 0) {
        activeSym = 'note';
        symPhase = Math.floor(((now + c.idx * 300) % 1200) / 240);
      }

      const scratchChipPhase = c.state === 'scratch' ? Math.floor((now + c.idx * 200) / 160) % 3 : -1;
      const sig = `${poseKey}:${c.dir}:${activeSym || ''}:${symPhase}:${scratchChipPhase}:${curDpr}:${dark ? 1 : 0}`;
      if (c.lastSig === sig) return;
      c.lastSig = sig;

      ctx2.setTransform(1, 0, 0, 1, 0, 0);
      ctx2.clearRect(0, 0, pw, ph);
      ctx2.imageSmoothingEnabled = false;
      const rows = c.poses[poseKey] || c.poses.standA;

      drawCrispGrid(
        ctx2,
        rows,
        c.px,
        curDpr,
        PAD_X,
        HEADROOM_ROWS,
        (ch) => (ch === '.' ? null : c.pal[ch] || null),
        c.dir > 0,
        pw,
        dark ? DARK_HALO_COLOR : null
      );

      // Gentle pastel woodchip sparkles during Ragdoll scratching-post pat
      if (scratchChipPhase >= 0) {
        const step = c.px * curDpr;
        const chips = [
          [21, HEADROOM_ROWS + 6 - scratchChipPhase, '#FDE68A'],
          [22, HEADROOM_ROWS + 9 - (scratchChipPhase % 2), '#E9C89B'],
        ];
        for (const [gx, gy, col] of chips) {
          const x0 = Math.round(gx * step);
          const y0 = Math.round(gy * step);
          const sz = Math.max(1, Math.round(step));
          ctx2.fillStyle = col;
          ctx2.fillRect(x0, y0, sz, sz);
        }
      }

      if (activeSym && SANCTUARY_SYMS[activeSym]) {
        const sRows = SANCTUARY_SYMS[activeSym];
        const sp = Math.max(1.25, c.px * 0.85);
        const sStep = sp * curDpr;
        const rise = symPhase * 0.42 * c.px * curDpr;
        const driftX = activeSym.startsWith('z') ? symPhase * 0.30 * c.px * curDpr : 0;
        const sx0 = Math.round(pw * 0.32 + driftX);
        const lowPose = poseKey.startsWith('sleep') || poseKey.startsWith('loaf');
        const sy0 = Math.round((lowPose ? 4.4 : 2.0) * c.px * curDpr - rise);
        ctx2.save();
        ctx2.globalAlpha = symPhase >= 5 ? 0.25 : symPhase >= 4 ? 0.55 : 0.95;
        for (let sy = 0; sy < sRows.length; sy++) {
          const sr = sRows[sy];
          const y0 = Math.round(sy0 + sy * sStep);
          const y1 = Math.round(sy0 + (sy + 1) * sStep);
          for (let sx = 0; sx < sr.length; sx++) {
            const sc = sr[sx];
            if (sc === '.') continue;
            const x0 = Math.round(sx0 + sx * sStep);
            const x1 = Math.round(sx0 + (sx + 1) * sStep);
            ctx2.fillStyle =
              sc === 'p' ? '#F472B6' :
              sc === 'y' ? '#F59E0B' :
              sc === 'w' ? '#FFFBEB' :
              sc === 'b' ? '#38BDF8' :
              sc === 'r' ? '#EF4444' :
              sc === 'i' ? (dark ? '#A5B4FC' : '#6366F1') :
              (dark ? '#CBD5E1' : '#94A3B8');
            ctx2.fillRect(x0, y0, x1 - x0, y1 - y0);
          }
        }
        ctx2.restore();
      }
    };

    const isQuietNapActive = (now) => {
      if (focusNap || sCfg.catQuietMode === 'nap') return true;
      if (streaming || thinking || yarn.active) return false;
      return now - lastInteractionAt >= IDLE_NAP_AFTER_MS;
    };

    const applyFocusNapState = (now) => {
      if (focusNap) dismissButterfly();
      for (const c of cats) {
        if (!c.visible || c.dragging) continue;
        c.targetX = null;
        c.targetProp = null;
        c.cuddleTarget = null;
        if (focusNap) {
          setCatState(c, 'sleep', now, 15000);
          setSym(c, 'z1', now, 1200);
        } else {
          setCatState(c, c.idx % 2 === 0 ? 'sit' : 'stand', now, 2800 + c.idx * 500);
          setSym(c, 'spark', now, 800);
        }
        paintCat(c, now);
      }
      scheduleNext(true);
    };

    const pickNextBehavior = (c, now, sw) => {
      c.targetX = null;
      c.targetProp = null;
      c.cuddleTarget = null;
      if (c.atProp === 'cushion' && c.y < 0) c.y = 0;
      c.atProp = null;

      if (isQuietNapActive(now)) {
        setCatState(c, 'sleep', now, 8500 + Math.random() * 5000);
        return;
      }
      if (thinking) {
        setCatState(c, c.idx <= 1 ? 'sit' : 'sleep', now, 3600 + Math.random() * 2000);
        return;
      }
      if (streaming) {
        setCatState(c, c.breed === 'tabby' ? 'loaf' : c.idx % 2 === 0 ? 'sit' : 'stand', now, 3400 + Math.random() * 2200);
        return;
      }

      if (hasCrowdNear(c, c.x) || overlapsAnyProp(c.x, c.cw)) {
        const tx = pickClearSpot(c, sw);
        c.targetX = tx;
        setCatState(c, 'walk', now, 4500);
        c.dir = tx >= c.x ? 1 : -1;
        return;
      }

      const r = Math.random();
      const propsOn = sCfg.catProps !== 'off';

      // ~75% calm cozy life (sit/loaf/sleep/stand/groom/tilt) + ~25% delightful strolls/treats/tricks
      if (c.breed === 'tabby') {
        if (r < 0.28) {
          setCatState(c, 'loaf', now, 5200 + Math.random() * 4200);
        } else if (r < 0.48) {
          setCatState(c, 'sit', now, 4200 + Math.random() * 3200);
        } else if (r < 0.64) {
          setCatState(c, 'sleep', now, 6200 + Math.random() * 4600);
        } else if (r < 0.74) {
          setCatState(c, 'stand', now, 3600 + Math.random() * 2400);
        } else if (r < 0.82) {
          setCatState(c, 'knead', now, 2800 + Math.random() * 1400);
          setSym(c, 'heart', now, 1300);
        } else if (r < 0.87) {
          setCatState(c, 'yawn', now, 1600);
        } else if (propsOn && propById.bowl?.visible && r < 0.92 && !isPropBusy('bowl', c)) {
          sendCatToProp(c, 'bowl', now, false);
        } else if (propsOn && propById.cushion?.visible && r < 0.96 && !isPropBusy('cushion', c)) {
          sendCatToProp(c, 'cushion', now, false);
        } else {
          const tx = pickClearSpot(c, sw);
          c.targetX = tx;
          setCatState(c, 'walk', now, 2600 + Math.random() * 2200);
          c.dir = tx >= c.x ? 1 : -1;
        }
        return;
      }

      if (c.breed === 'kitten') {
        const chonk = cats[0];
        if (r < 0.30) {
          setCatState(c, 'sit', now, 3600 + Math.random() * 2800);
        } else if (r < 0.50) {
          setCatState(c, 'stand', now, 3200 + Math.random() * 2600);
        } else if (r < 0.68) {
          setCatState(c, 'sleep', now, 5200 + Math.random() * 3800);
        } else if (chonk && chonk !== c && chonk.visible && !chonk.dragging && (chonk.state === 'sleep' || chonk.state === 'loaf') && r < 0.78) {
          const sideLeft = chonk.x - c.cw - 3;
          const sideRight = chonk.x + chonk.cw + 3;
          const minX = 18;
          const maxX = Math.max(minX + 8, sw - 18 - c.cw);
          const cand = sideLeft >= minX && !overlapsAnyProp(sideLeft, c.cw) ? sideLeft : Math.min(maxX, sideRight);
          c.targetX = Math.max(minX, Math.min(maxX, Math.round(cand)));
          c.cuddleTarget = chonk.id;
          setCatState(c, 'walk', now, 5200);
          c.dir = c.targetX >= c.x ? 1 : -1;
        } else if (r < 0.90) {
          const tx = pickClearSpot(c, sw);
          c.targetX = tx;
          setCatState(c, 'walk', now, 2200 + Math.random() * 2000);
          c.dir = tx >= c.x ? 1 : -1;
        } else if (propsOn && propById.bowl?.visible && r < 0.95 && !isPropBusy('bowl', c)) {
          sendCatToProp(c, 'bowl', now, false);
        } else {
          setCatState(c, 'wiggle', now, 720);
        }
        return;
      }

      if (c.breed === 'calico') {
        if (r < 0.28) {
          setCatState(c, 'sit', now, 4200 + Math.random() * 3200);
        } else if (r < 0.50) {
          setCatState(c, 'groom', now, 3200 + Math.random() * 2400);
        } else if (r < 0.66) {
          setCatState(c, 'sleep', now, 5600 + Math.random() * 4000);
        } else if (r < 0.76) {
          setCatState(c, 'stand', now, 3400 + Math.random() * 2400);
        } else if (r < 0.85) {
          setCatState(c, 'stretch', now, 1950);
        } else if (propsOn && propById.cushion?.visible && r < 0.91 && !isPropBusy('cushion', c)) {
          sendCatToProp(c, 'cushion', now, false);
        } else if (propsOn && propById.bowl?.visible && r < 0.95 && !isPropBusy('bowl', c)) {
          sendCatToProp(c, 'bowl', now, false);
        } else {
          const tx = pickClearSpot(c, sw);
          c.targetX = tx;
          setCatState(c, 'walk', now, 2600 + Math.random() * 2200);
          c.dir = tx >= c.x ? 1 : -1;
        }
        return;
      }

      // Soft Plush Ragdoll
      if (r < 0.30) {
        setCatState(c, 'sit', now, 4400 + Math.random() * 3200);
      } else if (r < 0.48) {
        setCatState(c, 'sleep', now, 5800 + Math.random() * 4200);
      } else if (r < 0.64) {
        setCatState(c, 'stand', now, 3600 + Math.random() * 2600);
      } else if (r < 0.76) {
        setCatState(c, 'tilt', now, 2200 + Math.random() * 1200);
        setSym(c, 'q', now, 1300);
      } else if (propsOn && propById.cushion?.visible && r < 0.85 && !isPropBusy('cushion', c)) {
        sendCatToProp(c, 'cushion', now, false);
      } else if (propsOn && propById.post?.visible && r < 0.92 && !isPropBusy('post', c)) {
        sendCatToProp(c, 'post', now, false);
      } else {
        const tx = pickClearSpot(c, sw);
        c.targetX = tx;
        setCatState(c, 'walk', now, 2600 + Math.random() * 2200);
        c.dir = tx >= c.x ? 1 : -1;
      }
    };

    const enforceCatSeparation = (minX, sw) => {
      const active = cats.filter((c) => c.visible && !c.dragging && !c.atProp && !c.cuddleTarget);
      if (active.length < 2) return;
      active.sort((a, b) => a.x - b.x);
      for (let i = 0; i < active.length - 1; i++) {
        const a = active[i];
        const b = active[i + 1];
        if (a.state !== 'walk' && b.state !== 'walk') continue;
        const minGap = (a.cw + b.cw) * 0.44;
        const curGap = b.x - a.x;
        if (curGap < minGap) {
          const push = (minGap - curGap) * 0.5;
          const aMax = Math.max(minX + 8, sw - 18 - a.cw);
          const bMax = Math.max(minX + 8, sw - 18 - b.cw);
          a.x = Math.max(minX, Math.min(aMax, a.x - push));
          b.x = Math.max(minX, Math.min(bMax, b.x + push));
        }
      }
    };

    let stepTimer = null;
    let lastStepAt = 0;
    let lastBoopAt = 0;

    const cancelSched = () => {
      if (stepTimer !== null) {
        clearTimeout(stepTimer);
        stepTimer = null;
      }
    };

    const shouldSuspend = () =>
      Boolean(disposed || !running || pausedPower || peekHidden || isVramSleepState() || isWindowBlurred());

    const computeNextDelayMs = (now) => {
      if (getReducedMotion()) return 0;
      if (yarn.active || butterfly.active) return 32;
      let anyFast = false;
      let allSleeping = true;
      for (const c of cats) {
        if (!c.visible) continue;
        if (
          c.dragging ||
          c.state === 'walk' ||
          c.state === 'scratch' ||
          c.state === 'wiggle' ||
          c.vy !== 0 ||
          now < c.squishUntil ||
          now < c.landUntil ||
          now < c.boopUntil ||
          (c.y < 0 && c.atProp !== 'cushion')
        ) {
          anyFast = true;
          allSleeping = false;
          break;
        }
        if (c.state !== 'sleep' || (c.sym && now < c.symUntil)) {
          allSleeping = false;
        }
      }
      if (anyFast) return 32;
      if (allSleeping && isQuietNapActive(now)) return 900;
      return 160;
    };

    const scheduleNext = (immediateReset = false) => {
      if (shouldSuspend()) {
        cancelSched();
        return;
      }
      if (immediateReset) cancelSched();
      if (stepTimer !== null) return;
      const delay = computeNextDelayMs(nowMs());
      if (delay <= 0) return;
      stepTimer = setTimeout(() => {
        stepTimer = null;
        if (shouldSuspend()) return;
        step(nowMs());
        scheduleNext(false);
      }, delay);
      if (stepTimer && typeof stepTimer.unref === 'function') stepTimer.unref();
    };

    const step = (nowArg) => {
      if (shouldSuspend()) {
        cancelSched();
        dismissButterfly();
        publishRimState(false, 0, nowMs());
        return;
      }
      const now = typeof nowArg === 'number' ? nowArg : nowMs();
      const dt = lastStepAt ? Math.min(80, Math.max(12, now - lastStepAt)) : 32;
      const dtScale = dt / 55;
      lastStepAt = now;
      vramReclaimed = false;

      const reduced = Boolean(getReducedMotion());
      const sw = Math.max(220, readStageWidth());
      const minX = 18;
      syncActiveCatTiers(sw);
      drawProps(sw);

      const quietNapNow = isQuietNapActive(now);

      // Occasional Pixel Butterfly lifecycle (calm idle only, never during streaming/thinking/nap/yarn)
      const allowButterfly = !reduced && !streaming && !thinking && !quietNapNow && !yarn.active && sw >= 300;
      if (!allowButterfly) {
        dismissButterfly();
      } else if (!butterfly.active && now >= butterfly.nextSpawnAt) {
        spawnButterfly(sw, now);
      }

      if (butterfly.active) {
        butterfly.phase += 0.22 * dtScale;
        butterfly.x += butterfly.vx * (butterfly.fleeing ? 2.4 : 1) * dtScale;
        if (butterfly.fleeing) {
          butterfly.y -= 1.6 * dtScale;
        } else {
          butterfly.y = butterfly.baseY + Math.sin(butterfly.phase) * 4.5;
        }
        if (now >= butterfly.until || butterfly.x < 6 || butterfly.x > sw - 16 || butterfly.y < -44) {
          dismissButterfly();
          butterfly.nextSpawnAt = now + 20000 + Math.random() * 12000;
        } else {
          drawButterfly(now);
          let hunter = cats.find((c) => c.visible && !c.dragging && c.id === butterfly.hunterId) || null;
          if (!hunter) {
            hunter = cats.find((c) => c.visible && !c.dragging && c.breed === 'kitten') ||
                     cats.find((c) => c.visible && !c.dragging && c.breed === 'ragdoll') || null;
            if (hunter) butterfly.hunterId = hunter.id;
          }
          if (hunter && !butterfly.fleeing && hunter.state !== 'pounce') {
            const dist = butterfly.x - (hunter.x + hunter.cw * 0.5);
            hunter.dir = dist >= 0 ? 1 : -1;
            if (Math.abs(dist) < 42) {
              if (hunter.state !== 'wiggle') {
                hunter.targetX = null;
                hunter.targetProp = null;
                hunter.atProp = null;
                setCatState(hunter, 'wiggle', now, 560);
              } else if (now >= hunter.until - 80) {
                setCatState(hunter, 'pounce', now, 850);
                hunter.vy = -4.5;
                hunter.y = -1;
                setSym(hunter, 'spark', now, 850);
                butterfly.fleeing = true;
                butterfly.vx = (dist >= 0 ? 1 : -1) * 1.8;
              }
            } else if (Math.abs(dist) < 220 && hunter.state !== 'wiggle') {
              hunter.targetX = null;
              hunter.targetProp = null;
              hunter.atProp = null;
              setCatState(hunter, 'walk', now, 600);
            }
          }
        }
      }

      // Multi-Cat Yarn Soccer (nearest 1-2 cats actively chase & bat yarn back and forth)
      let yarnChasers = null;
      if (yarn.active) {
        if (now >= yarn.until) {
          yarn.active = false;
          yarn.cv.style.display = 'none';
        } else {
          yarn.x += yarn.vx * dtScale;
          yarn.vx *= Math.pow(0.968, dtScale);
          if (yarn.x <= minX) {
            yarn.x = minX;
            yarn.vx = Math.abs(yarn.vx) * 0.86;
          } else if (yarn.x >= sw - 32) {
            yarn.x = sw - 32;
            yarn.vx = -Math.abs(yarn.vx) * 0.86;
          }
          if (yarn.y < 0 || yarn.vy !== 0) {
            yarn.y += yarn.vy * dtScale;
            yarn.vy += 0.95 * dtScale;
            if (yarn.y >= 0) {
              yarn.y = 0;
              yarn.vy = Math.abs(yarn.vy) > 1.5 ? -yarn.vy * 0.5 : 0;
            }
          }
          drawYarn();
          const eligible = cats.filter((c) => c.visible && !c.dragging && !focusNap);
          eligible.sort((a, b) => {
            const da = Math.abs(a.x + a.cw * 0.5 - yarn.x) - (a.breed === 'kitten' ? 60 : 0);
            const db = Math.abs(b.x + b.cw * 0.5 - yarn.x) - (b.breed === 'kitten' ? 60 : 0);
            return da - db;
          });
          yarnChasers = new Set(eligible.slice(0, 2));
        }
      }

      for (const c of cats) {
        if (!c.visible) continue;
        const maxX = Math.max(minX + 8, sw - 18 - c.cw);
        if (!c.placed) {
          c.x = Math.max(minX, Math.min(maxX, Math.round(minX + (maxX - minX) * c.xPct)));
          c.placed = true;
        } else if (!c.dragging && c.x > maxX) {
          c.x = maxX;
        }
        if (c.dragging) {
          paintCat(c, now);
          continue;
        }

        if (c.tsundereUntil > 0 && now >= c.tsundereUntil) {
          c.tsundereUntil = 0;
          setCatState(c, 'happy', now, 1300);
          setSym(c, 'heart', now, 1300);
        }

        if ((c.y < 0 && c.atProp !== 'cushion') || c.vy !== 0) {
          const prevVy = c.vy;
          c.y += c.vy * dtScale;
          c.vy += 1.42 * dtScale;
          if (c.y >= 0) {
            c.y = 0;
            c.vy = 0;
            if (c.queuedHop) {
              c.queuedHop = false;
              c.vy = -3.6;
              c.y = -1;
              setSym(c, 'heart', now, 1000);
            } else {
              // Soft Q-elastic landing cushion
              if (prevVy > 1.2) c.landUntil = now + 130;
              if (c.state === 'pounce') {
                setCatState(c, 'happy', now, 700);
              }
            }
          }
        }

        if (!reduced && now >= c.nextBlink) {
          c.blinkUntil = now + 170;
          c.nextBlink = now + 2800 + Math.random() * 3400;
        }
        if (!reduced && now >= c.nextTwitch) {
          c.twitchUntil = now + 220;
          c.nextTwitch = now + 4500 + Math.random() * 4800;
        }

        if (!reduced && yarn.active && yarnChasers && yarnChasers.has(c)) {
          c.targetX = null;
          c.targetProp = null;
          c.atProp = null;
          c.cuddleTarget = null;
          const cx = c.x + c.cw * 0.5;
          const dist = yarn.x + 7 - cx;
          if (Math.abs(dist) < c.cw * 0.52 && (yarn.lastHitCat !== c.id || now - yarn.lastHitAt > 360)) {
            yarn.lastHitCat = c.id;
            yarn.lastHitAt = now;
            let batDir = dist >= 0 ? 1 : -1;
            for (const other of yarnChasers) {
              if (other !== c) batDir = other.x >= c.x ? 1 : -1;
            }
            yarn.vx = batDir * (4.4 + Math.random() * 2.0);
            yarn.vy = -3.6;
            c.dir = batDir;
            setCatState(c, 'wave', now, 520);
            if (c.breed === 'kitten') {
              c.vy = -3.2;
              c.y = -1;
            }
            setSym(c, 'spark', now, 700);
          } else if (c.state !== 'wave' || now >= c.until) {
            setCatState(c, 'walk', now, 500);
            c.dir = dist < 0 ? -1 : 1;
          }
        } else if (!reduced && now >= c.until) {
          if (c.breed === 'kitten' && c.state === 'wiggle') {
            setCatState(c, 'pounce', now, 800);
            c.vy = -4.2;
            c.y = -1;
            setSym(c, 'spark', now, 850);
          } else {
            pickNextBehavior(c, now, sw);
          }
        }

        if (!reduced && c.state === 'walk') {
          const boost = yarn.active ? 1.38 : 1;
          const stepPx = c.speed * 2.1 * boost * dtScale;
          if (c.targetX !== null) {
            const rem = c.targetX - c.x;
            if (Math.abs(rem) <= stepPx + 1.5) {
              c.x = c.targetX;
              if (c.targetProp) {
                arriveAtProp(c, c.targetProp, now);
              } else if (c.cuddleTarget) {
                c.targetX = null;
                setCatState(c, 'sleep', now, 7200 + Math.random() * 4000);
                setSym(c, 'heart', now, 1400);
              } else {
                c.targetX = null;
                setCatState(c, c.breed === 'tabby' && Math.random() < 0.55 ? 'loaf' : 'sit', now, 3200 + Math.random() * 2800);
              }
            } else {
              c.dir = rem > 0 ? 1 : -1;
              c.x += c.dir * stepPx;
            }
          } else {
            c.x += c.dir * stepPx;
            if (c.x <= minX) {
              c.x = minX;
              c.dir = 1;
            } else if (c.x >= maxX) {
              c.x = maxX;
              c.dir = -1;
            }
          }
        }
      }

      enforceCatSeparation(minX, sw);

      // Nose Boop Greeting with smooth sinusoidal lean easing
      if (!reduced && !yarn.active && !streaming && !thinking && !quietNapNow && now - lastBoopAt > 9000) {
        for (let i = 0; i < cats.length; i++) {
          for (let j = i + 1; j < cats.length; j++) {
            const a = cats[i];
            const b = cats[j];
            if (!a.visible || !b.visible || a.dragging || b.dragging || a.atProp || b.atProp || (a.state !== 'walk' && b.state !== 'walk')) continue;
            const dist = Math.abs(a.x + a.cw * 0.5 - (b.x + b.cw * 0.5));
            const noseDist = (a.cw + b.cw) * 0.58;
            if (dist < noseDist && dist > noseDist * 0.42) {
              lastBoopAt = now;
              a.targetX = b.targetX = null;
              a.targetProp = b.targetProp = null;
              a.cuddleTarget = b.cuddleTarget = null;
              const aLeft = a.x <= b.x;
              a.dir = aLeft ? 1 : -1;
              b.dir = -a.dir;
              a.boopOffset = aLeft ? 2 : -2;
              b.boopOffset = -a.boopOffset;
              a.boopBornAt = b.boopBornAt = now;
              a.boopUntil = b.boopUntil = now + 420;
              setCatState(a, 'happy', now, 1300);
              setCatState(b, 'happy', now, 1300);
              setSym(a, 'heart', now, 1300);
              setSym(b, 'spark', now, 1200);
              if (b.breed === 'kitten' || Math.random() < 0.45) {
                b.vy = -3.2;
                b.y = -1;
              }
              break;
            }
          }
        }
      }

      for (const c of cats) {
        if (c.visible) paintCat(c, now);
      }

      publishRimState(true, sw, now);
    };

    const triggerErrorAlert = (now) => {
      dismissButterfly();
      let alerted = 0;
      for (const c of cats) {
        if (!c.visible || c.dragging || alerted >= 2) continue;
        c.targetX = null;
        c.targetProp = null;
        c.cuddleTarget = null;
        if (c.atProp === 'cushion' && c.y < 0) c.y = 0;
        c.atProp = null;
        setCatState(c, 'stand', now, 2400);
        c.twitchUntil = now + 650;
        setSym(c, alerted === 0 ? 'alert' : 'sweat', now, 2200);
        paintCat(c, now);
        alerted += 1;
      }
      scheduleNext(true);
    };

    const onSemanticEvent = (type, payload = {}) => {
      if (disposed) return;
      const now = nowMs();
      const pl = payload && typeof payload === 'object' ? payload : {};
      const activeCats = cats.filter((c) => c.visible && !c.dragging);
      const lead = activeCats[0] || null;
      const rightmost = activeCats.length ? activeCats.reduce((best, cur) => (cur.x > best.x ? cur : best), activeCats[0]) : null;

      if (type === 'activity') {
        markUserInteraction(now);
        if (!focusNap && sCfg.catQuietMode !== 'nap' && !shouldSuspend()) scheduleNext(false);
        return;
      }

      if (type === 'streaming') {
        const nextStream = Boolean(pl.on);
        if (nextStream === streaming) return;
        streaming = nextStream;
        if (streaming) {
          dismissButterfly();
          if (!focusNap && sCfg.catQuietMode !== 'nap') {
            for (const c of activeCats) {
              c.targetX = null;
              c.targetProp = null;
              c.cuddleTarget = null;
              if (c.state === 'walk' || c.state === 'pounce' || c.state === 'wiggle' || c.state === 'scratch') {
                setCatState(c, c.breed === 'tabby' ? 'loaf' : c.idx % 2 === 0 ? 'sit' : 'stand', now, 3400 + c.idx * 400);
              } else if (c.state === 'sleep' && c.idx === 0) {
                if (c.atProp === 'cushion' && c.y < 0) c.y = 0;
                c.atProp = null;
                setCatState(c, 'loaf', now, 3600);
              }
              paintCat(c, now);
            }
            scheduleNext(true);
          }
        }
        return;
      }

      if (type === 'isThinking') {
        const nextThink = Boolean(pl.on);
        if (nextThink === thinking) return;
        thinking = nextThink;
        if (thinking) {
          dismissButterfly();
          if (!focusNap) {
            for (let i = 0; i < Math.min(2, activeCats.length); i++) {
              const c = activeCats[i];
              c.targetX = null;
              c.targetProp = null;
              c.cuddleTarget = null;
              if (c.atProp === 'cushion' && c.y < 0) c.y = 0;
              c.atProp = null;
              setCatState(c, 'sit', now, 3800);
              setSym(c, i === 0 ? 'think' : 'q', now, 1800);
              paintCat(c, now);
            }
            scheduleNext(true);
          }
        }
        return;
      }

      if (type === 'hasError') {
        const nextErr = Boolean(pl.on);
        const rising = nextErr && !hasError;
        hasError = nextErr;
        if (rising) triggerErrorAlert(now);
        return;
      }

      if (type === 'awaitingDecision') return;

      if (type === 'streamDone') {
        if (pl.error) {
          triggerErrorAlert(now);
          return;
        }
        const dur = Number(pl.durationMs) || 0;
        if (dur >= 6000) {
          const reduced = Boolean(getReducedMotion());
          for (const c of activeCats) {
            c.targetX = null;
            c.targetProp = null;
            c.cuddleTarget = null;
            if (c.atProp === 'cushion' && c.y < 0) c.y = 0;
            c.atProp = null;
            setCatState(c, 'happy', now, 1200);
            setSym(c, 'heart', now, 1200);
            if (!reduced) {
              c.vy = c.breed === 'kitten' ? -4.0 : -3.2;
              c.y = -1;
            }
            paintCat(c, now);
          }
          scheduleNext(true);
        }
        return;
      }

      if (type === 'vial-high') {
        if (rightmost) {
          rightmost.targetX = null;
          rightmost.targetProp = null;
          rightmost.cuddleTarget = null;
          if (propById.post && propById.post.visible && !focusNap) {
            sendCatToProp(rightmost, 'post', now, false);
          } else {
            setCatState(rightmost, rightmost.breed === 'ragdoll' ? 'scratch' : 'wave', now, 1800);
          }
          setSym(rightmost, 'sweat', now, 1800);
          paintCat(rightmost, now);
          scheduleNext(true);
        }
        return;
      }

      if (focusNap || sCfg.catQuietMode === 'nap') return;

      if (type === 'send') {
        markUserInteraction(now);
        if (lead) {
          setCatState(lead, 'wave', now, 850);
          setSym(lead, 'spark', now, 850);
          paintCat(lead, now);
          scheduleNext(true);
        }
      } else if (type === 'slash-cmd') {
        markUserInteraction(now);
        const cmd = String(pl.cmd || '').toLowerCase();
        if (lead) {
          if (cmd === 'plan' || cmd === 'grill-me') {
            setCatState(lead, 'sit', now, 1500);
            setSym(lead, 'q', now, 1500);
          } else if (cmd === 'compact') {
            setCatState(lead, lead.poses.loaf1 ? 'loaf' : 'sit', now, 1500);
            setSym(lead, 'spark', now, 1400);
          } else {
            setCatState(lead, 'wave', now, 1500);
            setSym(lead, 'spark', now, 1200);
          }
          paintCat(lead, now);
          scheduleNext(true);
        }
      } else if (type === 'files-changed') {
        if (lead) {
          lead.twitchUntil = now + 320;
          setSym(lead, 'spark', now, 750);
          paintCat(lead, now);
          scheduleNext(false);
        }
      } else if (type === 'code-copied') {
        if (lead) {
          setSym(lead, 'note', now, 800);
          paintCat(lead, now);
          scheduleNext(false);
        }
      } else if (type === 'effort-tier' || type === 'model-shift' || type === 'orchestrator' || type === 'vial-opened' || type === 'aura-complete') {
        markUserInteraction(now);
        if (lead) {
          setSym(lead, type === 'aura-complete' ? 'heart' : 'spark', now, 950);
          if (type === 'orchestrator' && pl.on && activeCats[1]) {
            setSym(activeCats[1], 'spark', now, 950);
            paintCat(activeCats[1], now);
          }
          paintCat(lead, now);
          scheduleNext(false);
        }
      } else if (type === 'ripple') {
        markUserInteraction(now);
        const rx = Number(pl.x);
        if (Number.isFinite(rx)) {
          for (const c of activeCats) {
            if (Math.abs(rx - (c.x + c.cw * 0.5)) < 160) {
              c.twitchUntil = now + 260;
              paintCat(c, now);
            }
          }
        }
      }
    };

    const onResize = (prevW, newW) => {
      if (disposed) return;
      const pw = Math.max(220, Number(prevW) || 720);
      const nw = Math.max(220, Number(newW) || readStageWidth());
      const minX = 18;
      syncActiveCatTiers(nw);
      drawProps(nw, true);
      for (const c of cats) {
        if (c.dragging || !c.placed) continue;
        const prevSpan = Math.max(8, pw - 36 - c.cw);
        const nextSpan = Math.max(8, nw - 36 - c.cw);
        const ratio = Math.max(0, Math.min(1, (c.x - minX) / prevSpan));
        c.x = Math.round(minX + ratio * nextSpan);
        if (c.targetProp && propById[c.targetProp]?.visible) {
          c.targetX = propAnchorX(c, c.targetProp, nw);
        } else if (c.atProp && propById[c.atProp]?.visible) {
          c.x = propAnchorX(c, c.atProp, nw);
        }
        if (c.visible && !shouldSuspend()) paintCat(c, nowMs());
      }
      if (!shouldSuspend()) publishRimState(true, nw, nowMs());
    };

    const onThemeChange = () => {
      if (disposed || shouldSuspend()) return;
      const sw = Math.max(220, readStageWidth());
      drawProps(sw, true);
      if (yarn.active) drawYarn();
      if (butterfly.active) drawButterfly(nowMs());
      const now = nowMs();
      for (const c of cats) {
        c.lastSig = '';
        if (c.visible) paintCat(c, now);
      }
    };

    const applyClassicSize = () => {
      const mul = catSizeMul();
      for (const pr of propNodes) {
        const sp = SHELF_PROPS.find((s) => s.id === pr.id);
        const basePx = sp ? sp.px : PX;
        pr.px = +(basePx * mul).toFixed(3);
        pr.cw = Math.round((pr.rows[0].length + 2) * pr.px);
        pr.ch = Math.round((pr.rows.length + 1) * pr.px);
        pr.cv.style.width = `${pr.cw}px`;
        pr.cv.style.height = `${pr.ch}px`;
        if (pr.frontCv && pr.frontRows) {
          pr.frontCh = Math.round((pr.frontRows.length + 1) * pr.px);
          pr.frontCv.style.width = `${pr.cw}px`;
          pr.frontCv.style.height = `${pr.frontCh}px`;
        }
        pr.drawnKey = '';
      }
      for (const c of cats) {
        const pr = CAT_PRESETS[c.idx];
        const basePx = pr ? pr.px : PX;
        c.px = +(basePx * mul).toFixed(3);
        c.cw = Math.round(c.totalCols * c.px);
        c.ch = Math.round(c.totalRows * c.px);
        c.cv.style.width = `${c.cw}px`;
        c.cv.style.height = `${c.ch}px`;
        c.lastSig = '';
      }
      lastPropsKey = '';
    };
    if (sCfg.mascotSize !== 'md') applyClassicSize();

    const updateConfig = (nextCfg = {}) => {
      if (disposed) return;
      const merged = { ...sCfg };
      if (nextCfg.catCount !== undefined) merged.catCount = nextCfg.catCount === '1' || nextCfg.catCount === '2' ? nextCfg.catCount : '4';
      if (nextCfg.mascotSize !== undefined) merged.mascotSize = nextCfg.mascotSize === 'sm' || nextCfg.mascotSize === 'lg' ? nextCfg.mascotSize : 'md';
      if (nextCfg.catProps !== undefined) merged.catProps = nextCfg.catProps === 'off' ? 'off' : 'on';
      if (nextCfg.catQuietMode !== undefined) merged.catQuietMode = nextCfg.catQuietMode === 'nap' ? 'nap' : 'auto';
      const sizeChanged = merged.mascotSize !== sCfg.mascotSize;
      const changed = merged.catCount !== sCfg.catCount || sizeChanged || merged.catProps !== sCfg.catProps || merged.catQuietMode !== sCfg.catQuietMode;
      sCfg = merged;
      if (!changed) return;
      if (sizeChanged) applyClassicSize();
      const now = nowMs();
      const sw = Math.max(220, readStageWidth());
      syncActiveCatTiers(sw);
      drawProps(sw, true);
      if (sCfg.catQuietMode === 'nap') {
        dismissButterfly();
        for (const c of cats) {
          if (!c.visible || c.dragging) continue;
          c.targetX = null;
          c.targetProp = null;
          c.cuddleTarget = null;
          setCatState(c, 'sleep', now, 10000);
        }
      }
      if (!shouldSuspend()) {
        for (const c of cats) if (c.visible) paintCat(c, now);
        publishRimState(true, sw, now);
        scheduleNext(true);
      }
    };

    const reclaimVram = () => {
      cancelSched();
      dismissButterfly();
      vramReclaimed = true;
      lastPropsSw = 0;
      lastPropsKey = '';
      publishRimState(false, 0, nowMs());
      yarn.cv.width = 0;
      yarn.cv.height = 0;
      yarn.drawnKey = '';
      butterfly.cv.width = 0;
      butterfly.cv.height = 0;
      butterfly.drawnKey = '';
      for (const pr of propNodes) {
        pr.cv.width = 0;
        pr.cv.height = 0;
        pr.drawnKey = '';
        if (pr.frontCv) {
          pr.frontCv.width = 0;
          pr.frontCv.height = 0;
        }
      }
      for (const c of cats) {
        c.cv.width = 0;
        c.cv.height = 0;
        c.lastSig = '';
      }
    };

    const syncPowerState = (paused) => {
      if (disposed) return;
      const nextPaused = Boolean(paused || isVramSleepState() || isWindowBlurred());
      pausedPower = nextPaused;
      if (pausedPower) {
        cancelAllDrags();
        cancelSched();
        dismissButterfly();
        publishRimState(false, 0, nowMs());
      } else if (running && !peekHidden) {
        lastStepAt = 0;
        if (vramReclaimed) {
          lastPropsSw = 0;
          lastPropsKey = '';
        }
        step(nowMs());
        scheduleNext(true);
      }
    };

    const setPeek = (hidden) => {
      const next = Boolean(hidden);
      if (peekHidden === next) return;
      peekHidden = next;
      if (peekHidden) {
        cancelAllDrags();
        cancelSched();
        dismissButterfly();
        publishRimState(false, 0, nowMs());
      } else if (running && !pausedPower && !disposed) {
        lastStepAt = 0;
        step(nowMs());
        scheduleNext(true);
      }
    };

    const start = () => {
      if (disposed) return;
      const wasRunning = running;
      running = true;
      wrap.style.display = '';
      pausedPower = Boolean(isVramSleepState() || isWindowBlurred());
      peekHidden = Boolean(getPeekHidden());
      if (shouldSuspend()) {
        cancelSched();
        publishRimState(false, 0, nowMs());
        return;
      }
      if (!wasRunning || vramReclaimed || stepTimer === null) {
        lastStepAt = 0;
        step(nowMs());
        scheduleNext(true);
      }
    };

    const stop = () => {
      running = false;
      cancelAllDrags();
      cancelSched();
      dismissButterfly();
      wrap.style.display = 'none';
      publishRimState(false, 0, nowMs());
    };

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      stop();
      try { unregisterDragRelease(); } catch (_) {}
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('pointermove', onGlobalMove);
        win.removeEventListener('ag-prism-toss-yarn', onTossYarn);
      }
      reclaimVram();
      for (const pr of propNodes) {
        try { pr.cleanup(); } catch (_) {}
      }
      for (const c of cats) {
        try { c.cleanup(); } catch (_) {}
      }
      if (typeof wrap.remove === 'function') wrap.remove();
      else if (wrap.parentNode && typeof wrap.parentNode.removeChild === 'function') wrap.parentNode.removeChild(wrap);
    };

    return {
      start,
      stop,
      step,
      setPeek,
      syncPowerState,
      reclaimVram,
      onResize,
      onThemeChange,
      updateConfig,
      onSemanticEvent,
      onStreamingChange: (on) => onSemanticEvent('streaming', { on }),
      isDragging: () => cats.some((c) => c.dragging),
      dispose,
    };
  }

  const COSMIC_STYLE_ID = 'ag-prism-cosmic-css';
  const COSMIC_PULSE_STYLE_ID = 'ag-prism-cosmic-pulse-css';
  const COSMIC_LIGHT_SHELL = ':is(.light,.light-theme,.theme-light,[data-theme="light"],[data-agy-theme="light"])';
  const cosScope = (extra) => {
    const p = 'html[data-ag-cs-style][data-ag-cs-palette="cosmic"]' + (extra || '');
    return `${p},${p}>body,${p}>body>${COSMIC_LIGHT_SHELL},${p}>body>*>${COSMIC_LIGHT_SHELL},${p}>body>*>*>${COSMIC_LIGHT_SHELL}`;
  };
  const COSMIC_THEME_CSS = [
    `${cosScope('')}{color-scheme:dark!important;--background:#05040B!important;--color-background:#05040B!important;--content:#05040B!important;--shell:#05040B!important;--shell-canvas:#05040B!important;--body-background:#05040B!important;--sidebar:#080612!important;--color-sidebar:#080612!important;--sidebar-foreground:#ECE6FA!important;--color-sidebar-foreground:#ECE6FA!important;--sidebar-muted:rgba(216,180,254,.055)!important;--sidebar-secondary:rgba(216,180,254,.095)!important;--sidebar-accent:rgba(168,85,247,.16)!important;--color-sidebar-accent:rgba(168,85,247,.16)!important;--sidebar-accent-foreground:#ECE6FA!important;--color-sidebar-accent-foreground:#ECE6FA!important;--card:#0D0A1A!important;--color-card:#0D0A1A!important;--card-foreground:#ECE6FA!important;--color-card-foreground:#ECE6FA!important;--popover:#0F0B1E!important;--color-popover:#0F0B1E!important;--popover-foreground:#ECE6FA!important;--color-popover-foreground:#ECE6FA!important;--card-border:rgba(216,180,254,.16)!important;--color-card-border:rgba(216,180,254,.16)!important;--border:rgba(216,180,254,.12)!important;--color-border:rgba(216,180,254,.12)!important;--input:rgba(216,180,254,.16)!important;--color-input:rgba(216,180,254,.16)!important;--secondary:#151026!important;--color-secondary:#151026!important;--muted:#0E0B1C!important;--color-muted:#0E0B1C!important;--accent:#1C1433!important;--color-accent:#1C1433!important;--accent-foreground:#ECE6FA!important;--color-accent-foreground:#ECE6FA!important;--foreground:#ECE6FA!important;--color-foreground:#ECE6FA!important;--secondary-foreground:#C8BCE8!important;--color-secondary-foreground:#C8BCE8!important;--muted-foreground:#9284BC!important;--color-muted-foreground:#9284BC!important;--placeholder:#72649B!important;--primary:#C084FC!important;--primary-foreground:#080512!important;--link:#7DD3FC!important;--glass:rgba(13,10,26,.90)!important;--glass-border:rgba(216,180,254,.18)!important;--glass-highlight:rgba(244,226,255,.11)!important;--onyx-frame:#080612!important;--onyx-well:#05040B!important;--onyx-raised:#0D0A1A!important;--onyx-selected:rgba(168,85,247,.16)!important;--onyx-key:#140F28!important;--ag-cs-accent:#C084FC!important;--ag-prism-cobalt:#7DD3FC!important;--ag-prism-iris:#A855F7!important;--ag-prism-coral:#F472B6!important;--ag-prism-amber:#F5D0A9!important;--ag-cs-tonal-0:#040309!important;--ag-cs-tonal-1:#070511!important;--ag-cs-tonal-2:#0D0A1B!important;--ag-cs-tonal-3:#140F28!important;--ag-cs-tonal-4:#1B1433!important;--_cv:#05040B!important;--_cg:rgba(11,8,23,.90)!important;--ag-cs-panel-bg:rgba(10,8,22,.82)!important;--ag-cs-popover-bg:rgba(13,10,26,.95)!important;--ag-cs-pill-bg:rgba(22,16,42,.90)!important;--ag-cs-bubble:rgba(26,18,50,.92)!important;--ag-cs-specular:rgba(244,226,255,.11)!important;--_sh:linear-gradient(172deg,rgba(216,180,254,.045) 0%,rgba(168,85,247,.015) 38%,rgba(5,4,11,.24) 100%)!important;--_sv:rgba(216,180,254,.065)!important;--_sr:rgba(216,180,254,.048)!important;--_ss:rgba(168,85,247,.16)!important;--_sy:inset 0 1px 0 rgba(244,226,255,.10)!important;--_k0:#0E0A1D!important;--_k1:#06050D!important;--_k2:#1B1434!important;--_kh:#140F27!important;--_kb:rgba(216,180,254,.16)!important;--_kd:rgba(216,180,254,.09)!important;--_ks2:inset 0 1px 0 rgba(244,226,255,.11),0 2px 6px rgba(0,0,0,.52)!important;--_kw:inset 0 1px 2px rgba(0,0,0,.52)!important;--_tb:rgba(16,12,32,.72)!important;--_td:rgba(216,180,254,.16)!important;--_ta:rgba(30,22,56,.90)!important;--_he:rgba(168,85,247,.10)!important;--_cw:#090715!important;--_tg:#ECE6FA!important;--_tc:#080512!important;--ag-cs-border-1:rgba(216,180,254,.12)!important;--ag-cs-border-2:rgba(216,180,254,.22)!important;--ag-cs-hover-wash:rgba(192,132,252,.09)!important;--_sb:linear-gradient(#F472B6,#A855F7 54%,#7DD3FC)!important;--_sg:0 0 9px rgba(192,132,252,.48)!important;--_cb:#7DD3FC!important;--_cs:0 0 10px rgba(192,132,252,.66)!important;--_na:#C084FC!important;--_ng:0 0 9px rgba(232,121,249,.52)!important;--_nd:rgba(192,132,252,.36)!important;--_g0:#C084FC!important;--_g1:#080512!important;--_g4:rgba(216,180,254,.10)!important;--_g5:rgba(216,180,254,.36)!important;--_x0:#110C22!important;--_kc:radial-gradient(120% 120% at 50% 0%,#1E1638 0%,#0D0A1B 100%)!important;--_x1:#FAF5FF!important;--_x2:#FFFFFF!important;--_x4:conic-gradient(#7C3AED 0deg,#F472B6 120deg,#C084FC 220deg,#7DD3FC 310deg,#7C3AED 360deg)!important;--_rr:conic-gradient(#6D28D9,#F472B6 135deg,#C084FC 235deg,#7DD3FC 325deg,#6D28D9)!important;--ag-cs-run-core:#0E0A1D!important;--ag-cs-run-star:#7DD3FC!important;--ag-cs-run-wash:linear-gradient(90deg,rgba(192,132,252,.16),rgba(244,114,182,.06) 55%,transparent)!important;--_cx:0 18px 46px -16px rgba(0,0,0,.90),0 1px 0 rgba(244,226,255,.06)!important;--_gs:0 18px 46px -14px rgba(0,0,0,.78),0 2px 10px -2px rgba(0,0,0,.52)!important;--ag-silk-halo-hi:0 22px 54px -16px rgba(0,0,0,.94),0 0 34px -10px rgba(217,70,239,.38)!important;--ag-silk-panel-sh:0 16px 42px -18px rgba(0,0,0,.86)!important;--ag-cs-surface-sh:0 20px 50px -16px rgba(0,0,0,.88),0 0 28px -12px rgba(192,132,252,.26)!important;--ag-cs-menu-bg:rgba(12,9,24,.95)!important;--ag-cs-menu-bd:rgba(216,180,254,.18)!important;--ag-cs-ov-bg:rgba(11,8,23,.95)!important;--ag-cs-dlg-bg:#0A0816!important;--ag-cs-dlg-nav-bg:#06050E!important;--ag-cs-dlg-nav-hov:#120E24!important;--ag-cs-dlg-nav-act:#1B1434!important;--ag-silk-edge:rgba(216,180,254,.18)!important;--ag-silk-edge-hi:rgba(232,121,249,.46)!important;--ag-spot-a:rgba(244,114,182,.84)!important;--ag-spot-b:rgba(125,211,252,.66)!important;--ag-spot-in:rgba(192,132,252,.08)!important;--ag-silk-caustic:radial-gradient(64% 30% at 50% -8%,rgba(168,85,247,.14),transparent 78%)!important;--ag-silk-send:linear-gradient(135deg,#F472B6,#A855F7 54%,#7DD3FC)!important;--ag-silk-send-fg:#080512!important;--ag-silk-send-sh:0 2px 14px -2px rgba(192,132,252,.48),inset 0 1px 0 rgba(255,255,255,.45)!important;--ag-silk-code-bg:rgba(26,18,52,.92)!important;--ag-silk-code-bd:rgba(216,180,254,.20)!important;--ag-silk-code-fg:#7DD3FC!important;--ag-cs-ripple-ink:#9B86CF!important;--ag-cs-ripple-wave:#F472B6!important;--ag-cos-dec-a:#F5D0A9!important;--ag-cos-dec-b:#C084FC!important;--ag-cos-h1:#2E1656!important;--ag-cos-h2:#6D28D9!important;--ag-cos-h3:#A855F7!important;--ag-cos-h4:#F472B6!important;--ag-cos-h5:#7DD3FC!important;--ag-silk-rim:conic-gradient(from var(--ag-silk-ang),#0000 0,var(--ag-spot-b) 48deg,#0000 112deg 180deg,var(--ag-spot-a) 228deg,#0000 292deg 360deg)!important;}`,
    `${cosScope('[data-ag-cosmic-style="violet"]')}{--background:#04040C!important;--color-background:#04040C!important;--content:#04040C!important;--shell:#04040C!important;--shell-canvas:#04040C!important;--body-background:#04040C!important;--sidebar:#070613!important;--color-sidebar:#070613!important;--sidebar-foreground:#EBE9FE!important;--color-sidebar-foreground:#EBE9FE!important;--sidebar-accent:rgba(124,58,237,.18)!important;--color-sidebar-accent:rgba(124,58,237,.18)!important;--sidebar-accent-foreground:#EBE9FE!important;--color-sidebar-accent-foreground:#EBE9FE!important;--card:#0B0A1D!important;--color-card:#0B0A1D!important;--card-foreground:#EBE9FE!important;--color-card-foreground:#EBE9FE!important;--popover:#0E0C24!important;--color-popover:#0E0C24!important;--popover-foreground:#EBE9FE!important;--color-popover-foreground:#EBE9FE!important;--secondary:#13112B!important;--color-secondary:#13112B!important;--muted:#0C0A1F!important;--color-muted:#0C0A1F!important;--accent:#191536!important;--color-accent:#191536!important;--accent-foreground:#EBE9FE!important;--color-accent-foreground:#EBE9FE!important;--foreground:#EBE9FE!important;--color-foreground:#EBE9FE!important;--secondary-foreground:#C2BCEF!important;--color-secondary-foreground:#C2BCEF!important;--muted-foreground:#8880BE!important;--color-muted-foreground:#8880BE!important;--placeholder:#6A629D!important;--primary:#A78BFA!important;--link:#C4B5FD!important;--ag-cs-accent:#A78BFA!important;--_cv:#04040C!important;--_cg:rgba(10,9,26,.90)!important;--ag-cs-panel-bg:rgba(9,8,24,.84)!important;--ag-cs-popover-bg:rgba(12,10,30,.96)!important;--ag-cs-ov-bg:rgba(10,9,26,.96)!important;--ag-cs-menu-bg:rgba(11,10,28,.96)!important;--ag-cs-bubble:rgba(22,18,52,.92)!important;--_k0:#0C0A1F!important;--_k1:#050410!important;--_k2:#181438!important;--_kh:#120F2C!important;--_kb:rgba(167,139,250,.18)!important;--_kd:rgba(167,139,250,.10)!important;--_tb:rgba(14,12,34,.74)!important;--_ta:rgba(26,22,58,.90)!important;--_he:rgba(124,58,237,.12)!important;--_cw:#080716!important;--ag-cs-dlg-bg:#080718!important;--ag-cs-dlg-nav-bg:#050410!important;--ag-cs-dlg-nav-hov:#100E28!important;--ag-cs-dlg-nav-act:#181438!important;--_sb:linear-gradient(#818CF8,#7C3AED 55%,#C4B5FD)!important;--_cb:#C4B5FD!important;--_na:#A78BFA!important;--_x4:conic-gradient(#4C1D95,#7C3AED 135deg,#818CF8 245deg,#DDD6FE 330deg,#4C1D95)!important;--_rr:conic-gradient(#4C1D95,#7C3AED 135deg,#818CF8 245deg,#DDD6FE 330deg,#4C1D95)!important;--ag-silk-edge:rgba(167,139,250,.19)!important;--ag-silk-edge-hi:rgba(167,139,250,.48)!important;--ag-spot-a:rgba(196,181,253,.86)!important;--ag-spot-b:rgba(99,102,241,.68)!important;--ag-silk-send:linear-gradient(135deg,#818CF8,#7C3AED 54%,#C4B5FD)!important;--ag-silk-code-bg:rgba(20,16,48,.92)!important;--ag-silk-code-bd:rgba(167,139,250,.22)!important;--ag-silk-code-fg:#C4B5FD!important;--ag-cs-ripple-wave:#A78BFA!important;--ag-cos-dec-a:#DDD6FE!important;--ag-cos-dec-b:#818CF8!important;--ag-cos-h1:#221652!important;--ag-cos-h2:#4C1D95!important;--ag-cos-h3:#7C3AED!important;--ag-cos-h4:#A78BFA!important;--ag-cos-h5:#DDD6FE!important;}`,
    `${cosScope('[data-ag-cosmic-style="cobalt"]')}{--background:#030712!important;--color-background:#030712!important;--content:#030712!important;--shell:#030712!important;--shell-canvas:#030712!important;--body-background:#030712!important;--sidebar:#050B18!important;--color-sidebar:#050B18!important;--sidebar-foreground:#E6F3FF!important;--color-sidebar-foreground:#E6F3FF!important;--sidebar-accent:rgba(56,189,248,.16)!important;--color-sidebar-accent:rgba(56,189,248,.16)!important;--sidebar-accent-foreground:#E6F3FF!important;--color-sidebar-accent-foreground:#E6F3FF!important;--card:#081124!important;--color-card:#081124!important;--card-foreground:#E6F3FF!important;--color-card-foreground:#E6F3FF!important;--popover:#09142A!important;--color-popover:#09142A!important;--popover-foreground:#E6F3FF!important;--color-popover-foreground:#E6F3FF!important;--secondary:#0E1B36!important;--color-secondary:#0E1B36!important;--muted:#081328!important;--color-muted:#081328!important;--accent:#122448!important;--color-accent:#122448!important;--accent-foreground:#E6F3FF!important;--color-accent-foreground:#E6F3FF!important;--foreground:#E6F3FF!important;--color-foreground:#E6F3FF!important;--secondary-foreground:#B4D4F2!important;--color-secondary-foreground:#B4D4F2!important;--muted-foreground:#749AC0!important;--color-muted-foreground:#749AC0!important;--placeholder:#567AA0!important;--primary:#38BDF8!important;--link:#BAE6FD!important;--ag-cs-accent:#38BDF8!important;--_cv:#030712!important;--_cg:rgba(7,15,32,.90)!important;--ag-cs-panel-bg:rgba(6,14,30,.84)!important;--ag-cs-popover-bg:rgba(8,18,38,.96)!important;--ag-cs-ov-bg:rgba(7,16,34,.96)!important;--ag-cs-menu-bg:rgba(8,18,38,.96)!important;--ag-cs-pill-bg:rgba(14,28,56,.90)!important;--ag-cs-bubble:rgba(16,32,64,.92)!important;--_k0:#081226!important;--_k1:#040814!important;--_k2:#112344!important;--_kh:#0C1A36!important;--_kb:rgba(125,211,252,.18)!important;--_kd:rgba(125,211,252,.10)!important;--_tb:rgba(10,22,46,.74)!important;--_td:rgba(125,211,252,.18)!important;--_ta:rgba(18,38,74,.90)!important;--_he:rgba(37,99,235,.13)!important;--_cw:#050D1E!important;--ag-cs-border-1:rgba(125,211,252,.13)!important;--ag-cs-border-2:rgba(125,211,252,.24)!important;--ag-cs-hover-wash:rgba(56,189,248,.10)!important;--ag-cs-dlg-bg:#060E1E!important;--ag-cs-dlg-nav-bg:#040915!important;--ag-cs-dlg-nav-hov:#0B1830!important;--ag-cs-dlg-nav-act:#122548!important;--_sb:linear-gradient(#2563EB,#38BDF8 56%,#BAE6FD)!important;--_cb:#BAE6FD!important;--_na:#38BDF8!important;--_x4:conic-gradient(#1D4ED8,#2563EB 130deg,#38BDF8 245deg,#BAE6FD 330deg,#1D4ED8)!important;--_rr:conic-gradient(#1D4ED8,#2563EB 130deg,#38BDF8 245deg,#BAE6FD 330deg,#1D4ED8)!important;--ag-silk-edge:rgba(125,211,252,.19)!important;--ag-silk-edge-hi:rgba(56,189,248,.48)!important;--ag-spot-a:rgba(186,230,253,.86)!important;--ag-spot-b:rgba(37,99,235,.68)!important;--ag-silk-caustic:radial-gradient(64% 30% at 50% -8%,rgba(37,99,235,.16),transparent 78%)!important;--ag-silk-send:linear-gradient(135deg,#2563EB,#38BDF8 54%,#BAE6FD)!important;--ag-silk-code-bg:rgba(10,24,50,.92)!important;--ag-silk-code-bd:rgba(125,211,252,.22)!important;--ag-silk-code-fg:#BAE6FD!important;--ag-cs-ripple-wave:#38BDF8!important;--ag-cos-dec-a:#CFFAFE!important;--ag-cos-dec-b:#22D3EE!important;--ag-cos-h1:#12295A!important;--ag-cos-h2:#1D4ED8!important;--ag-cos-h3:#0284C7!important;--ag-cos-h4:#38BDF8!important;--ag-cos-h5:#CFFAFE!important;}`,
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-ripple-canvas{opacity:0!important;visibility:hidden!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"]>body:not([data-has-browser-hole="true"]){background-color:var(--background)!important;color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-inset-shell:not([data-has-browser-hole="true"]),html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"]),html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-home:not([data-has-browser-hole="true"]){background-color:var(--background)!important;background-image:var(--ag-silk-caustic)!important;background-repeat:no-repeat!important;background-position:50% 0%!important;background-size:100% 100%!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-split"]>div:first-child{background-color:var(--sidebar)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-split"]>div:first-child [role="navigation"]{background-color:transparent!important;background-image:radial-gradient(110% 180px at 20% 0%,color-mix(in srgb,var(--primary) 10%,transparent),transparent 72%)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-split"]>div:first-child .bg-sidebar{background-color:transparent!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-split"]>div:nth-child(2):not([data-sash-handle]){background-color:var(--ag-cs-border-1)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-split"]>div:nth-child(3){background-color:var(--background)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="pane-titlebar"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="home-greeting"] .home-greeting-title{color:var(--foreground)!important;text-shadow:0 2px 14px rgba(0,0,0,.75);}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-panel,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card{position:relative!important;border:1px solid var(--ag-silk-edge)!important;backdrop-filter:blur(10px) saturate(120%)!important;background-image:var(--_sh)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card{background-color:var(--_cg)!important;color:var(--foreground)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),var(--_cx),0 0 32px -12px color-mix(in srgb,var(--primary) 34%,transparent)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card [data-lexical-editor="true"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card [contenteditable="true"]{color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card:hover,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card:focus-within{border-color:var(--ag-silk-edge-hi)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),var(--ag-silk-halo-hi)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card::after{content:""!important;position:absolute!important;inset:-1px!important;border-radius:inherit!important;padding:1.25px!important;pointer-events:none!important;z-index:8!important;background:radial-gradient(210px circle at var(--ag-mx,50%) var(--ag-my,50%),var(--ag-spot-a) 0%,var(--ag-spot-b) 42%,transparent 74%)!important;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0)!important;-webkit-mask-composite:xor!important;mask-composite:exclude!important;opacity:calc(var(--ag-prism-strength,1) * var(--ag-m-on,0))!important;transition:opacity .26s cubic-bezier(.22,1,.36,1)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card:focus-within::after{opacity:calc(var(--ag-prism-strength,1) * .80)!important;background:radial-gradient(210px circle at var(--ag-mx,50%) var(--ag-my,50%),var(--ag-spot-a) 0%,transparent 70%),var(--ag-silk-rim)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"][data-ag-wave-busy="1"] .surface-composer-card::after{opacity:calc(var(--ag-prism-strength,1) * .92)!important;background:radial-gradient(210px circle at var(--ag-mx,50%) var(--ag-my,50%),var(--ag-spot-a) 0%,transparent 70%),var(--ag-silk-rim)!important;animation:ag-silk-orbit 8.5s linear infinite!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"][data-ag-wave-decision="1"] .surface-composer-card{border-color:color-mix(in srgb,var(--ag-cos-dec-a) 52%,transparent)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),0 20px 50px -16px rgba(0,0,0,.92),0 0 34px -10px color-mix(in srgb,var(--ag-cos-dec-a) 36%,transparent)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"][data-ag-wave-decision="1"] .surface-composer-card::after{opacity:calc(var(--ag-prism-strength,1) * .94)!important;background:conic-gradient(from var(--ag-silk-ang),#0000 0,var(--ag-cos-dec-b) 52deg,#0000 120deg 180deg,var(--ag-cos-dec-a) 232deg,#0000 296deg 360deg)!important;animation:ag-silk-orbit 6.8s linear infinite!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"]:is([data-ag-cs-win-blur="1"],[data-ag-cs-resizing="1"],[data-ag-cs-motion="off"],[data-ag-cs-motion="subtle"]) .surface-composer-card::after{animation-play-state:paused!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card [data-testid="send-button"]:not(:disabled){background:var(--ag-silk-send)!important;color:var(--ag-silk-send-fg)!important;box-shadow:var(--ag-silk-send-sh)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-composer-footer{color:var(--secondary-foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-composer-footer [data-testid="permissions-selector-trigger"]{color:var(--secondary-foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-composer-footer [data-testid="permissions-selector-trigger"]:hover{color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-composer-footer [data-testid="model-selector-trigger"]{background:var(--ag-cs-pill-bg)!important;border-color:var(--ag-silk-edge)!important;color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #antigravity\\.agentSidePanelInputBox [data-testid="input-box-bottom-toolbar"] button{background:var(--ag-cs-pill-bg)!important;border:1px solid var(--ag-silk-edge)!important;color:var(--foreground)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),0 4px 14px -6px rgba(0,0,0,.62)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #antigravity\\.agentSidePanelInputBox [data-testid="input-box-bottom-toolbar"] button:hover{background:var(--_ta)!important;border-color:var(--ag-silk-edge-hi)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-panel{background-color:var(--ag-cs-panel-bg)!important;color:var(--foreground)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),var(--ag-silk-panel-sh)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-stat{background:var(--_tb)!important;border:1px solid var(--ag-cs-border-1)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-stat-value{color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-stat-label,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-stat-sub{color:var(--muted-foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-heat-cell{background:var(--_he)!important;border:1px solid color-mix(in srgb,var(--primary) 12%,transparent);}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-heat-cell[data-level="1"]{background:var(--ag-cos-h1)!important;border-color:transparent;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-heat-cell[data-level="2"]{background:var(--ag-cos-h2)!important;border-color:transparent;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-heat-cell[data-level="3"]{background:var(--ag-cos-h3)!important;border-color:transparent;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-heat-cell[data-level="4"]{background:var(--ag-cos-h4)!important;border-color:transparent;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-heat-cell[data-level="5"]{background:var(--ag-cos-h5)!important;border-color:transparent;box-shadow:0 0 7px color-mix(in srgb,var(--ag-cos-h5) 52%,transparent);}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-home-heat-hint{background:var(--ag-cs-popover-bg)!important;color:var(--foreground)!important;border:1px solid var(--ag-silk-edge)!important;box-shadow:0 10px 26px -8px rgba(0,0,0,.78)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-navigation-items"] [data-testid="new-conversation-button"]{border:1px solid var(--ag-silk-edge)!important;background-color:color-mix(in srgb,var(--primary) 10%,var(--card))!important;color:var(--foreground)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-navigation-items"] [data-testid="new-conversation-button"]:hover{border-color:var(--ag-silk-edge-hi)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="conversation-row-sidebar"][data-selected="true"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-sidebar-row[data-selected="true"]{background-color:color-mix(in srgb,var(--primary) 16%,var(--card))!important;color:var(--foreground)!important;box-shadow:inset 2.5px 0 0 var(--primary),0 2px 12px -4px rgba(0,0,0,.55),0 0 0 1px var(--ag-silk-edge)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="user-message-bubble"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .agy-user-bubble{background-color:var(--ag-cs-bubble)!important;color:var(--foreground)!important;border:1px solid var(--ag-silk-edge)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),0 8px 24px -12px rgba(0,0,0,.64)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="planner-response-text"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="agent-response"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="artifact-view"]{color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="planner-response-text"] :is(strong,b),html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="agent-response"] :is(strong,b){color:#FFFFFF!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="planner-response-text"] :not(pre)>code,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="agent-response"] :not(pre)>code,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="artifact-view"] :not(pre)>code{background-color:var(--ag-silk-code-bg)!important;color:var(--ag-silk-code-fg)!important;border:1px solid var(--ag-silk-code-bd)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] :is([data-testid="planner-response-text"],[data-testid="agent-response"],[data-testid="artifact-view"]) :is(pre,.code-block,.code-card,.code-line) code,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] :is(pre,.code-block,.code-card,.code-line) code{background:transparent!important;border:0!important;color:inherit!important;padding:0!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] :is([data-ag-cs-overview-shell="1"],.agy-overlay,.surface-glass,.bg-popover,[role="menu"]:not(.ag-cs-ctx-menu):not(.ag-cs-diff-ctx-menu),[data-testid="permissions-menu"],[data-testid="context-menu-popup"],[data-testid="context-menu-submenu-popup"],.aux-drawer-popup,[data-testid="side-question-panel"],.agy-toast,.toast-root){background:var(--ag-cs-ov-bg)!important;background-image:var(--_sh)!important;color:var(--foreground)!important;border:1px solid var(--ag-silk-edge)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),var(--_gs)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] :is([data-testid="interaction-takeover-card"],.agy-takeover-frame,[data-testid="side-question-panel"]){background-color:color-mix(in srgb,var(--ag-cos-dec-a) 6%,var(--_k0))!important;border-color:color-mix(in srgb,var(--ag-cos-dec-a) 44%,transparent)!important;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--ag-cos-dec-a) 24%,transparent),0 16px 40px -14px rgba(0,0,0,.78)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] :is(.agy-dialog,div[role="dialog"]:not(.agy-overlay):not(.ces-set),[data-testid="model-selector-panel"]){background:var(--ag-cs-popover-bg)!important;color:var(--foreground)!important;border-color:var(--ag-silk-edge)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] div[role="dialog"][data-ag-cs-settings-dlg="1"]{background-color:var(--ag-cs-dlg-bg)!important;color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]{background-color:var(--ag-cs-dlg-nav-bg)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-nav-active="1"]{background-color:var(--ag-cs-dlg-nav-act)!important;color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] div[role="dialog"] :is(.agy-card,.rounded-xl.bg-card,.bg-card,.bg-white),html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #ag-cs-settings-sec :is(.divide-y,.ag-cs-settings-fold-head,.ag-adv-h,.ag-cs-cfg-footer,.ag-cs-about-box){background:var(--_k0)!important;border-color:var(--_kb)!important;color:var(--foreground)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #ag-cs-settings-sec .ag-cs-subtabs,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-slot="toggle-group"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #ag-cs-settings-sec [role="group"]:not([data-ui-kind="switch"]){background:var(--_k1)!important;border-color:var(--_kb)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #ag-cs-settings-sec .ag-cs-subtab-btn[aria-selected="true"],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-slot="toggle-group"]>button[data-pressed],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #ag-cs-settings-sec [role="group"]:not([data-ui-kind="switch"])>button[data-pressed]{background:color-mix(in srgb,var(--primary) 24%,var(--_k2))!important;color:#FFFFFF!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 1px 4px rgba(0,0,0,.45)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .proceed-button{background:var(--ag-silk-send)!important;color:var(--ag-silk-send-fg)!important;border-color:transparent!important;font-weight:600!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-model-glyph{--glyph-color:var(--primary)!important;--glyph-color-hi:var(--link)!important;--glyph-glow:color-mix(in srgb,var(--primary) 42%,transparent)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-model-glyph .ag-cs-glyph-orbit{stroke:var(--link)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-model-glyph .ag-cs-glyph-body{fill:var(--primary)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-thinking-spark,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="model-selector-panel"] .ces-ag-effort-value,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="model-selector-panel"] [data-ces-part="value"]{color:var(--link)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #ag-prism-pulse-bar,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-ag-prism-pulse-bar],html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #ag-pulse-status-bar{color:var(--foreground)!important;--foreground:var(--foreground)!important;--muted-foreground:var(--muted-foreground)!important;--f:var(--foreground)!important;--ch:var(--foreground)!important;--primary:var(--primary)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ces-track{background:color-mix(in srgb,var(--primary) 14%,transparent)!important;box-shadow:inset 0 1px 2px rgba(0,0,0,.44),inset 0 0 0 1px var(--ag-silk-edge)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ces-energy{background:var(--ag-silk-send)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ces-knob{background:linear-gradient(180deg,#FFFFFF,var(--link))!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ces-set-opt.is-on{background:color-mix(in srgb,var(--primary) 26%,transparent)!important;border-color:var(--ag-silk-edge-hi)!important;color:#FFFFFF!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-conv-aura-host{inset:0!important;height:100%!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .ag-cs-conv-aura-host[data-ag-cosmic-scrim="1"]::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(72% 84% at 48% 44%,color-mix(in srgb,var(--background) 88%,transparent) 0%,color-mix(in srgb,var(--background) 62%,transparent) 72%,color-mix(in srgb,var(--background) 28%,transparent) 100%);}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-navigation-items"] [data-testid="new-conversation-button"]{position:relative!important;overflow:hidden!important;transition:border-color .18s cubic-bezier(.22,1,.36,1),box-shadow .18s cubic-bezier(.22,1,.36,1),transform .14s cubic-bezier(.22,1,.36,1)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-navigation-items"] [data-testid="new-conversation-button"]::after{content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;background:linear-gradient(108deg,transparent 28%,color-mix(in srgb,var(--primary) 22%,rgba(255,255,255,.26)) 50%,transparent 72%)!important;transform:translate3d(-125%,0,0)!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-navigation-items"] [data-testid="new-conversation-button"]:hover::after{animation:ag-silk-tap 540ms cubic-bezier(.22,1,.36,1) 1!important;}',
    'html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="sidebar-navigation-items"] [data-testid="new-conversation-button"]:active,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card [data-testid="send-button"]:not(:disabled):active,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] #antigravity\\.agentSidePanelInputBox [data-testid="input-box-bottom-toolbar"] button:active{transform:scale(.965)!important;box-shadow:0 0 18px -2px color-mix(in srgb,var(--primary) 52%,transparent),inset 0 1px 0 rgba(255,255,255,.24)!important;}',
    '@keyframes ag-cos-clk-r1{0%{transform:scale(.14);opacity:.98;}38%{opacity:.78;}100%{transform:scale(1.16);opacity:0;}}',
    '@keyframes ag-cos-clk-r2{0%{transform:scale(.18) rotate(0deg);opacity:.88;}100%{transform:scale(1.28) rotate(28deg);opacity:0;}}',
    '@keyframes ag-cos-clk-x{0%{transform:scale(.3);opacity:1;}35%{transform:scale(1.25);opacity:.95;}100%{transform:scale(.8);opacity:0;}}',
    '@keyframes ag-cos-clk-px{0%{transform:translate3d(0,0,0) scale(1.15);opacity:1;}68%{opacity:.92;}100%{transform:translate3d(var(--dx,22px),var(--dy,-22px),0) scale(.25);opacity:0;}}',
    '.ag-cos-click-fx{position:fixed;left:-34px;top:-34px;width:68px;height:68px;pointer-events:none;z-index:9998;overflow:visible;will-change:transform;}',
    '.ag-cos-clk-r1,.ag-cos-clk-r2{position:absolute;left:50%;top:50%;border-radius:999px;pointer-events:none;will-change:transform,opacity;}',
    '.ag-cos-clk-r1{width:62px;height:62px;margin:-31px 0 0 -31px;border:1.75px solid var(--ca,#C084FC);box-shadow:0 0 18px 0 var(--cb,#7DD3FC),inset 0 0 10px -2px var(--ca,#C084FC);animation:ag-cos-clk-r1 540ms cubic-bezier(.16,1,.3,1) both;}',
    '.ag-cos-clk-r2{width:38px;height:38px;margin:-19px 0 0 -19px;border:1.5px dashed var(--cb,#7DD3FC);animation:ag-cos-clk-r2 480ms cubic-bezier(.16,1,.3,1) 45ms both;}',
    '.ag-cos-clk-x{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none;will-change:transform,opacity;animation:ag-cos-clk-x 340ms cubic-bezier(.16,1,.3,1) both;}',
    '.ag-cos-clk-x::before,.ag-cos-clk-x::after{content:"";position:absolute;background:#FFFFFF;box-shadow:0 0 10px var(--ca,#C084FC),0 0 16px var(--cb,#7DD3FC);}',
    '.ag-cos-clk-x::before{left:0;top:8px;width:18px;height:2px;}',
    '.ag-cos-clk-x::after{left:8px;top:0;width:2px;height:18px;}',
    '.ag-cos-clk-px{position:absolute;left:50%;top:50%;margin:-2px 0 0 -2px;width:4px;height:4px;border-radius:0;image-rendering:pixelated;background:var(--pc,#F472B6);box-shadow:0 0 8px var(--pc,#F472B6);pointer-events:none;will-change:transform,opacity;animation:ag-cos-clk-px var(--dur,520ms) cubic-bezier(.16,1,.3,1) both;}',
    'html[data-ag-cs-motion="off"] .ag-cos-click-fx,html[data-ag-cs-ambient="0"] .ag-cos-click-fx{display:none!important;}',
    '@media (prefers-reduced-motion:reduce){html[data-ag-cs-style][data-ag-cs-palette="cosmic"] .surface-composer-card::after,html[data-ag-cs-style][data-ag-cs-palette="cosmic"] [data-testid="new-conversation-button"]::after{animation:none!important;}.ag-cos-click-fx{display:none!important;}}',
  ].join('\n');

  const COSMIC_CLK_DIRS = [
    [-28, -20, 460], [4, -36, 510], [32, -16, 480], [34, 12, 520],
    [22, 28, 540], [-8, 34, 490], [-34, 14, 500], [-16, -32, 470],
  ];
  const COSMIC_CLK_PALS = {
    nova: ['#F472B6', '#C084FC', '#7DD3FC', '#FAF5FF'],
    novad: ['#F5D0A9', '#C084FC', '#FFF6DC', '#F472B6'],
    violet: ['#818CF8', '#A78BFA', '#C4B5FD', '#EEF2FF'],
    violetd: ['#C4B5FD', '#818CF8', '#E0E7FF', '#A78BFA'],
    cobalt: ['#2563EB', '#38BDF8', '#7DD3FC', '#E0F7FF'],
    cobaltd: ['#22D3EE', '#7DD3FC', '#CFFAFE', '#38BDF8'],
  };
  const activeCosmicBursts = [];

  function spawnCosmicClickFx(doc, x, y) {
    try {
      if (!doc || !doc.body || !doc.documentElement) return;
      const de = doc.documentElement;
      if (de.getAttribute?.('data-ag-cs-palette') !== 'cosmic') return;
      const mot = de.getAttribute?.('data-ag-cs-motion') || 'ultra';
      const amb = de.getAttribute?.('data-ag-cs-ambient') || '1';
      if (mot === 'off' || amb === '0') return;
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
      const stKey = de.getAttribute?.('data-ag-cosmic-style') || 'nova';
      const isDec = de.getAttribute?.('data-ag-wave-decision') === '1';
      const cols = COSMIC_CLK_PALS[stKey + (isDec ? 'd' : '')] || COSMIC_CLK_PALS.nova;
      const fx = doc.createElement('div');
      fx.className = 'ag-cos-click-fx';
      fx.setAttribute('aria-hidden', 'true');
      fx.setAttribute('data-ag-owned', '1');
      fx.style.cssText = `transform:translate3d(${Math.round(x)}px,${Math.round(y)}px,0);--ca:${cols[0]};--cb:${cols[2]};`;
      const r1 = doc.createElement('i'); r1.className = 'ag-cos-clk-r1'; fx.appendChild(r1);
      const r2 = doc.createElement('i'); r2.className = 'ag-cos-clk-r2'; fx.appendChild(r2);
      const cx = doc.createElement('i'); cx.className = 'ag-cos-clk-x'; fx.appendChild(cx);
      const spin = ((Math.round(x + y) % 12) - 6) * 0.08;
      const cs = Math.cos(spin), sn = Math.sin(spin);
      const sparkCount = mot === 'subtle' ? 4 : 8;
      for (let i = 0; i < sparkCount; i++) {
        const [bx, by, dur] = COSMIC_CLK_DIRS[i];
        const dx = Math.round(bx * cs - by * sn);
        const dy = Math.round(bx * sn + by * cs);
        const px = doc.createElement('i');
        px.className = 'ag-cos-clk-px';
        const sz = (i & 1) ? 3 : 4;
        px.style.cssText = `width:${sz}px;height:${sz}px;--dx:${dx}px;--dy:${dy}px;--dur:${dur}ms;--pc:${cols[i % cols.length]};`;
        fx.appendChild(px);
      }
      doc.body.appendChild(fx);
      const rec = { el: fx, tm: 0 };
      rec.tm = setTimeout(() => {
        const idx = activeCosmicBursts.indexOf(rec);
        if (idx >= 0) activeCosmicBursts.splice(idx, 1);
        try { fx.remove(); } catch (_) {}
      }, 640);
      activeCosmicBursts.push(rec);
      while (activeCosmicBursts.length > 4) {
        const old = activeCosmicBursts.shift();
        if (old) { clearTimeout(old.tm); try { old.el.remove(); } catch (_) {} }
      }
    } catch (_) {}
  }

  function syncCosmicClickFx(docRef, isCos) {
    try {
      const w = typeof window !== 'undefined' ? window : G;
      const d = docRef || (typeof document !== 'undefined' ? document : null);
      if (!w || typeof w.addEventListener !== 'function') return;
      if (isCos) {
        if (!w.__agCosmicClkOff) {
          const onDown = (ev) => {
            if (!ev || (typeof ev.button === 'number' && ev.button !== 0)) return;
            if (!Number.isFinite(ev.clientX) || !Number.isFinite(ev.clientY)) return;
            const tgt = ev.target;
            if (tgt && typeof tgt.closest === 'function' && tgt.closest('.ag-v2-cat-sanctuary')) return;
            spawnCosmicClickFx(d || document, ev.clientX, ev.clientY);
          };
          w.addEventListener('pointerdown', onDown, { passive: true, capture: true });
          const off = () => {
            try { w.removeEventListener('pointerdown', onDown, true); } catch (_) {}
            while (activeCosmicBursts.length) {
              const old = activeCosmicBursts.pop();
              if (old) { clearTimeout(old.tm); try { old.el.remove(); } catch (_) {} }
            }
            if (w.__agCosmicClkOff === off) delete w.__agCosmicClkOff;
          };
          w.__agCosmicClkOff = off;
        }
      } else if (typeof w.__agCosmicClkOff === 'function') {
        w.__agCosmicClkOff();
      }
    } catch (_) {}
  }

  function buildCosmicPulseShadowCss(styleKey, isDec) {
    const t = styleKey === 'violet'
      ? { pg: '#060512', bg: '#0A091B', cd: '#100E26', ce: '#171336', b: isDec ? 'rgba(221,214,254,.36)' : 'rgba(167,139,250,.24)', d: 'rgba(167,139,250,.12)', f: '#EBE9FE', ch: '#D4CEF7', mu: '#948BC9', lb: '#A78BFA', ac: isDec ? '#A5B4FC' : '#A78BFA', em: isDec ? '#E0E7FF' : '#C4B5FD', g0: '#7C3AED', sl: 'rgba(167,139,250,.22)', rb: isDec ? 'linear-gradient(90deg,#7C3AED,#A5B4FC 54%,#E0E7FF)' : 'linear-gradient(90deg,#6D28D9,#8B5CF6 52%,#C4B5FD)', pb: isDec ? 'linear-gradient(135deg,rgba(224,231,255,.42),rgba(129,140,248,.34) 52%,rgba(124,58,237,.32))' : 'linear-gradient(135deg,rgba(196,181,253,.38),rgba(124,58,237,.34) 52%,rgba(99,102,241,.32))', cs: 'linear-gradient(160deg,rgba(16,14,38,.97),rgba(7,6,19,.97))', qa: 'linear-gradient(135deg,rgba(28,22,60,.96),rgba(16,14,38,.96))', cm: 'rgba(167,139,250,.075)', mp: 'rgba(167,139,250,.13)', vw: 'rgba(8,6,22,.76)', d0: '#818CF8', d1: '#A78BFA', d2: '#DDD6FE', s0: 'linear-gradient(90deg,#6D28D9,#818CF8)', s1: 'linear-gradient(90deg,#8B5CF6,#C4B5FD)', s2: 'linear-gradient(90deg,#A78BFA,#E0E7FF)', gl: 'rgba(139,92,246,.22)' }
      : styleKey === 'cobalt'
      ? { pg: '#040916', bg: '#071022', cd: '#0B1730', ce: '#102246', b: isDec ? 'rgba(207,250,254,.36)' : 'rgba(125,211,252,.24)', d: 'rgba(125,211,252,.12)', f: '#E6F3FF', ch: '#C6E2FA', mu: '#7DA5CC', lb: '#38BDF8', ac: isDec ? '#22D3EE' : '#38BDF8', em: isDec ? '#CFFAFE' : '#BAE6FD', g0: isDec ? '#0284C7' : '#2563EB', sl: 'rgba(56,189,248,.22)', rb: isDec ? 'linear-gradient(90deg,#0284C7,#22D3EE 54%,#CFFAFE)' : 'linear-gradient(90deg,#1D4ED8,#38BDF8 52%,#BAE6FD)', pb: isDec ? 'linear-gradient(135deg,rgba(207,250,254,.44),rgba(34,211,238,.34) 52%,rgba(2,132,199,.32))' : 'linear-gradient(135deg,rgba(186,230,253,.38),rgba(56,189,248,.34) 52%,rgba(37,99,235,.32))', cs: 'linear-gradient(160deg,rgba(11,23,48,.97),rgba(4,9,22,.97))', qa: 'linear-gradient(135deg,rgba(16,35,72,.96),rgba(10,20,44,.96))', cm: 'rgba(125,211,252,.075)', mp: 'rgba(125,211,252,.13)', vw: 'rgba(4,10,24,.76)', d0: '#2563EB', d1: '#38BDF8', d2: '#BAE6FD', s0: 'linear-gradient(90deg,#1D4ED8,#2563EB)', s1: 'linear-gradient(90deg,#0284C7,#38BDF8)', s2: 'linear-gradient(90deg,#38BDF8,#CFFAFE)', gl: 'rgba(56,189,248,.22)' }
      : { pg: '#060410', bg: '#0B0819', cd: '#120D26', ce: '#1A1336', b: isDec ? 'rgba(245,208,169,.38)' : 'rgba(216,180,254,.24)', d: 'rgba(216,180,254,.12)', f: '#ECE6FA', ch: '#D8CEF2', mu: '#9A8CC6', lb: isDec ? '#F5D0A9' : '#C084FC', ac: isDec ? '#F5D0A9' : '#C084FC', em: isDec ? '#FFF6DC' : '#7DD3FC', g0: isDec ? '#C084FC' : '#F472B6', sl: isDec ? 'rgba(245,208,169,.22)' : 'rgba(192,132,252,.22)', rb: isDec ? 'linear-gradient(90deg,#A855F7,#F5D0A9 54%,#FFF6DC)' : 'linear-gradient(90deg,#F472B6,#A855F7 48%,#7DD3FC)', pb: isDec ? 'linear-gradient(135deg,rgba(245,208,169,.44),rgba(192,132,252,.36) 52%,rgba(125,211,252,.30))' : 'linear-gradient(135deg,rgba(244,114,182,.38),rgba(168,85,247,.36) 50%,rgba(125,211,252,.36))', cs: 'linear-gradient(160deg,rgba(18,13,38,.97),rgba(7,5,18,.97))', qa: 'linear-gradient(135deg,rgba(32,20,58,.96),rgba(17,12,38,.96))', cm: 'rgba(216,180,254,.075)', mp: 'rgba(216,180,254,.13)', vw: 'rgba(8,5,20,.76)', d0: '#F472B6', d1: '#A855F7', d2: '#7DD3FC', s0: 'linear-gradient(90deg,#EC4899,#F472B6)', s1: 'linear-gradient(90deg,#A855F7,#C084FC)', s2: 'linear-gradient(90deg,#38BDF8,#7DD3FC)', gl: isDec ? 'rgba(245,208,169,.22)' : 'rgba(192,132,252,.22)' };
    return `:host,:host([data-ag-prism-fallback="1"]),:host([data-pv-light="1"]),:host-context(.light){color-scheme:dark!important;color:${t.f}!important;--scm:dark!important;--pg:${t.pg}!important;--bg:${t.bg}!important;--cd:${t.cd}!important;--ce:${t.ce}!important;--b:${t.b}!important;--d:${t.d}!important;--f:${t.f}!important;--ch:${t.ch}!important;--mu:${t.mu}!important;--lb:${t.lb}!important;--ac:${t.ac}!important;--em:${t.em}!important;--g0:${t.g0}!important;--sl:${t.sl}!important;--ct:rgba(255,255,255,.06)!important;--hv:rgba(255,255,255,.09)!important;--mn:${t.bg}!important;--rt:rgba(255,255,255,.12)!important;--pulse-scheme:dark!important;--pulse-page:${t.pg}!important;--pulse-background:${t.bg}!important;--pulse-card:${t.cd}!important;--pulse-card-end:${t.ce}!important;--pulse-foreground:${t.f}!important;--pulse-chip:${t.ch}!important;--pulse-muted:${t.mu}!important;--pulse-label:${t.lb}!important;--pulse-accent:${t.ac}!important;--pulse-emphasis:${t.em}!important;--pulse-border:${t.b}!important;--pulse-separator:${t.d}!important;--pulse-selected:${t.sl}!important;--pulse-ring:${t.ac}!important;--pv-tint:${t.ac}!important;--_dm:${t.mu}!important;--_fg:${t.f}!important;--_sb:${t.em}!important;--_rb:${t.rb}!important;--_qtr:rgba(216,180,254,.16)!important;--_pb:${t.pb}!important;--_cs:${t.cs}!important;--_qa:${t.qa}!important;--_cm:${t.cm}!important;--_mp:${t.mp}!important;--_vw:${t.vw}!important;--_vws:inset 0 1px 0 rgba(255,255,255,.08)!important;}:host([data-ag-prism-fallback="1"]) .card,:host-context(.light) .card,.card,#context-card,#quota-card,#cache-card,#speed-card,:host([data-ag-prism-fallback="1"]) #context-card[data-ag-pulse-vial-mode]{border:1px solid transparent!important;background:${t.cs} padding-box,${t.pb} border-box!important;color:${t.f}!important;box-shadow:0 20px 50px rgba(0,0,0,.78),0 0 28px ${t.gl},inset 0 1px 0 rgba(255,255,255,.10)!important;backdrop-filter:blur(22px) saturate(148%)!important;}:host([data-ag-prism-fallback="1"]) #context-card[data-ag-pulse-vial-mode="vial"] .pv-well,.pv-well{background:${t.vw}!important;border:1px solid ${t.d}!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)!important;}.ctx-d0{background:${t.d0}!important;}.ctx-d1{background:${t.d1}!important;}.ctx-d2{background:${t.d2}!important;}:host([data-ag-prism-fallback="1"]) #context-card[data-ag-pulse-vial-mode] .pv-seg[data-layer-slice="0"]{background:${t.s0}!important;}:host([data-ag-prism-fallback="1"]) #context-card[data-ag-pulse-vial-mode] .pv-seg[data-layer-slice="1"]{background:${t.s1}!important;}:host([data-ag-prism-fallback="1"]) #context-card[data-ag-pulse-vial-mode] .pv-seg[data-layer-slice="2"]{background:${t.s2}!important;}:host([data-ag-prism-fallback="1"]) #context-card[data-ag-pulse-vial-mode] .pv-btn,.pv-btn{border:1px solid ${t.b}!important;background:${t.cm}!important;color:${t.f}!important;}:host([data-ag-prism-fallback="1"]) #context-card[data-ag-pulse-vial-mode] .pv-btn::before{background:${t.rb}!important;}.q-tag{background:${t.rb}!important;color:#070512!important;}.act-btn{border-color:${t.b}!important;background:${t.cm}!important;color:${t.f}!important;}.act-btn:hover{background:${t.mp}!important;}.context-ring::after{background:${t.bg}!important;}`;
  }

  function syncCosmicPulseShadowStyle(docRef, isCos) {
    try {
      const d = docRef || (typeof document !== 'undefined' ? document : null);
      if (!d || typeof d.querySelectorAll !== 'function') return;
      const hosts = d.querySelectorAll('#ag-pulse-status-bar, #ag-prism-pulse-bar, [data-ag-pulse-bar="true"], [data-ag-prism-pulse-bar]');
      const stKey = d.documentElement?.getAttribute?.('data-ag-cosmic-style') || 'nova';
      const isDec = d.documentElement?.getAttribute?.('data-ag-wave-decision') === '1';
      const css = isCos ? buildCosmicPulseShadowCss(stKey, isDec) : '';
      for (const h of hosts) {
        const sr = h && h.shadowRoot;
        if (!sr) continue;
        let el = sr.getElementById ? sr.getElementById(COSMIC_PULSE_STYLE_ID) : sr.querySelector?.('#' + COSMIC_PULSE_STYLE_ID);
        if (isCos) {
          if (!el && typeof d.createElement === 'function') {
            el = d.createElement('style');
            el.id = COSMIC_PULSE_STYLE_ID;
            el.setAttribute?.('data-ag-owned', '1');
            sr.appendChild(el);
          }
          if (el && el.textContent !== css) el.textContent = css;
        } else if (el) {
          el.remove?.();
        }
      }
    } catch (_) {}
  }

  function syncCosmicThemeStyle(docRef) {
    try {
      const d = docRef || (typeof document !== 'undefined' ? document : null);
      if (!d || !d.documentElement) return;
      const isCos = d.documentElement.getAttribute?.('data-ag-cs-palette') === 'cosmic';
      const existing = typeof d.getElementById === 'function' ? d.getElementById(COSMIC_STYLE_ID) : null;
      if (isCos) {
        if (!existing && d.head && typeof d.createElement === 'function') {
          const st = d.createElement('style');
          st.id = COSMIC_STYLE_ID;
          st.setAttribute?.('data-ag-owned', '1');
          st.textContent = COSMIC_THEME_CSS;
          d.head.appendChild(st);
        } else if (existing && existing.textContent !== COSMIC_THEME_CSS) {
          existing.textContent = COSMIC_THEME_CSS;
        }
      } else if (existing) {
        existing.remove?.();
      }
      syncCosmicPulseShadowStyle(d, isCos);
      syncCosmicClickFx(d, isCos);
    } catch (_) {}
  }

  try {
    syncCosmicThemeStyle();
    if (typeof MutationObserver === 'function' && typeof document !== 'undefined' && document.documentElement) {
      if (!G.__agCosmicCssMo) {
        const mo = new MutationObserver(() => syncCosmicThemeStyle(document));
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ag-cs-palette', 'data-ag-cosmic-style', 'data-ag-wave-decision'] });
        G.__agCosmicCssMo = mo;
      }
      if (!G.__agCosmicPulseRetry && typeof setTimeout === 'function') {
        const retryPulse = (n) => {
          syncCosmicThemeStyle(document);
          if (n > 0) G.__agCosmicPulseRetry = setTimeout(() => retryPulse(n - 1), 1600);
          else G.__agCosmicPulseRetry = 0;
        };
        G.__agCosmicPulseRetry = setTimeout(() => retryPulse(2), 900);
      }
    }
  } catch (_) {}

  G.__agCatSanctuaryFactory = createCatSanctuary;
  if (typeof window !== 'undefined' && window !== G) {
    window.__agCatSanctuaryFactory = createCatSanctuary;
  }
  try {
    const bridge = G.__agCatSanctuaryBridge || (typeof window !== 'undefined' ? window.__agCatSanctuaryBridge : null);
    if (bridge && typeof bridge.onFactoryReady === 'function') {
      bridge.onFactoryReady(createCatSanctuary);
    }
  } catch (_) {}

  if (typeof module === 'object' && module.exports) {
    module.exports = { createCatSanctuary, createCosmicSanctuary, syncCosmicThemeStyle, COSMIC_STYLE_ID, COSMIC_THEME_CSS, COSMIC_ORDER, COSMIC_SIG_MAP, COSMIC_SIZE_SPECS, COSMIC_PROPS, cosmicCatGrid, cosmicClawdGrid, PX, CAT_PRESETS, SHELF_PROPS, SANCTUARY_SYMS, BUTTERFLY_FRAMES };
  }
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
