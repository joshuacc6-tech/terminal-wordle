#!/usr/bin/env node
const readline = require('readline');

// ── Colors ──────────────────────────────────────────────────────────────────
const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[42m\x1b[30m',  // correct letter, correct spot
  yellow: '\x1b[43m\x1b[30m',  // correct letter, wrong spot
  gray:   '\x1b[100m\x1b[37m', // not in word
  white:  '\x1b[47m\x1b[30m',  // unused key
};

// ── Word list (200 common 5-letter words) ────────────────────────────────────
const WORDS = [
  'APPLE','BRAVE','CRANE','DRAPE','EARLY','FABLE','GRACE','HAPPY','INDEX','JOKER',
  'KNEEL','LEMON','MANGO','NOBLE','OCEAN','PIANO','QUEEN','RIVER','SNEAK','TIGER',
  'ULTRA','VIVID','WHALE','XENON','YACHT','ZEBRA','BLAND','CLAMP','DUSTY','EMBER',
  'FLINT','GROAN','HASTE','INGOT','JELLY','KNACK','LAPEL','MANOR','NEEDY','OLIVE',
  'PLANK','QUART','REMIX','SHAWL','THORN','ULCER','VIPER','WITTY','EXPEL','YOUNG',
  'ZONAL','ABBOT','BLAZE','CATCH','DANCE','EIGHT','FANCY','GIVEN','HATCH','IRONY',
  'JUMPY','KNAVE','LODGE','MAPLE','NOTCH','OPTIC','PATCH','QUALM','RAVEN','STOVE',
  'TRICK','UPPER','VAULT','WALTZ','EXACT','YEARN','ZIPPY','ABBEY','BIRCH','CINCH',
  'DITCH','ELBOW','FRANK','GLAZE','HINGE','ICING','JAZZY','KIOSK','LANCE','METAL',
  'NORTH','OXIDE','PERCH','QUILL','RANCH','SQUAD','THYME','UNIFY','VERGE','WRATH',
  'XYLEM','YODEL','ZESTY','ALOFT','BENCH','CAMEL','DEPOT','EQUIP','FINCH','GRUEL',
  'HEDGE','INLET','JOUST','KNELT','LEAPT','MOURN','NASAL','ONSET','PLUMB','QUIRK',
  'RESIN','SLUMP','TROUT','UNDUE','VIZOR','WINCH','EXPAT','YEOMAN','ZONAL','ACORN',
  'BLUFF','CHANT','DRILL','EPOCH','FROTH','GHOUL','HIPPO','IRATE','JEWEL','KARMA',
  'LYRIC','MOCHA','NOTCH','OFFAL','PARKA','QUOTA','ROAST','SWEPT','TABBY','USHER',
  'VIGOR','WOVEN','TRYST','UNBOX','ABODE','BRISK','CLASP','DOWRY','ETUDE','FLUKE',
  'GRIPE','HUSKY','IONIC','JUMBO','KINKY','LLAMA','MOOSE','NYMPH','OUTDO','PIXEL',
  'QUAKE','RIVET','STOMP','TIDAL','UMBRA','VENOM','WALRUS','EXPUNGE','ZAPPY','OXIDE',
  'BLOKE','CLOUT','DREAD','EXERT','FLOOD','GLINT','HAZEL','INEPT','JOWL','KNOB',
  'LATHE','MULCH','NUDGE','OUTDO','PLEAT','QUAFF','REPAY','SMEAR','TRAWL','UNWED',
].filter(w => w.length === 5);

// ── State ─────────────────────────────────────────────────────────────────────
let target, guesses, gameOver, streak = 0, bestStreak = 0, wins = 0, played = 0;

function newGame() {
  target = WORDS[Math.floor(Math.random() * WORDS.length)];
  guesses = [];
  gameOver = false;
}

// ── Scoring ───────────────────────────────────────────────────────────────────
function score(guess) {
  // Returns array of {letter, state} where state ∈ 'correct'|'present'|'absent'
  const result = Array(5).fill(null).map((_, i) => ({ letter: guess[i], state: 'absent' }));
  const pool = target.split('');

  // First pass: correct
  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      result[i].state = 'correct';
      pool[i] = null;
    }
  }
  // Second pass: present
  for (let i = 0; i < 5; i++) {
    if (result[i].state !== 'correct') {
      const j = pool.indexOf(guess[i]);
      if (j !== -1) {
        result[i].state = 'present';
        pool[j] = null;
      }
    }
  }
  return result;
}

// ── Keyboard tracker ──────────────────────────────────────────────────────────
function buildKeyboard(guesses) {
  const map = {};
  for (const g of guesses) {
    const s = score(g);
    for (const { letter, state } of s) {
      const prev = map[letter];
      if (prev === 'correct') continue;
      if (state === 'correct' || prev !== 'correct') map[letter] = state;
    }
  }
  return map;
}

// ── Rendering ─────────────────────────────────────────────────────────────────
function colorTile(letter, state) {
  const color = state === 'correct' ? C.green : state === 'present' ? C.yellow : C.gray;
  return `${color}${C.bold} ${letter} ${C.reset}`;
}

function renderBoard() {
  console.clear();
  console.log(`\n${C.bold}  ╔══════════════════╗`);
  console.log(`  ║   T E R M D L E  ║`);
  console.log(`  ╚══════════════════╝${C.reset}`);
  console.log(`  Streak: ${streak}  |  Wins: ${wins}/${played}\n`);

  for (let i = 0; i < 6; i++) {
    process.stdout.write('  ');
    if (i < guesses.length) {
      const s = score(guesses[i]);
      for (const { letter, state } of s) process.stdout.write(colorTile(letter, state));
    } else {
      for (let j = 0; j < 5; j++) process.stdout.write(`${C.white} · ${C.reset}`);
    }
    console.log();
  }

  // Keyboard
  const km = buildKeyboard(guesses);
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  console.log();
  for (const row of rows) {
    process.stdout.write('  ');
    for (const k of row) {
      const state = km[k];
      const color = state === 'correct' ? C.green : state === 'present' ? C.yellow : state === 'absent' ? C.gray : C.white;
      process.stdout.write(`${color}${k}${C.reset} `);
    }
    console.log();
  }
  console.log();
}

// ── Main loop ─────────────────────────────────────────────────────────────────
function prompt(rl, question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.clear();
  console.log(`\n${C.bold}Welcome to TERMDLE!${C.reset}`);
  console.log('Guess the 5-letter word in 6 tries.');
  console.log(`${C.green} G ${C.reset} = correct spot   ${C.yellow} Y ${C.reset} = wrong spot   ${C.gray} X ${C.reset} = not in word\n`);
  await prompt(rl, 'Press Enter to start...');

  while (true) {
    newGame();
    played++;

    while (!gameOver) {
      renderBoard();

      if (guesses.length === 6) {
        console.log(`  Game over! The word was ${C.bold}${target}${C.reset}\n`);
        streak = 0;
        gameOver = true;
        break;
      }

      const raw = await prompt(rl, `  Guess ${guesses.length + 1}/6: `);
      const input = raw.trim().toUpperCase();

      if (input === 'QUIT' || input === 'EXIT') {
        console.log('\n  Thanks for playing!\n');
        rl.close();
        process.exit(0);
      }

      if (input.length !== 5 || !/^[A-Z]+$/.test(input)) {
        console.log('  ⚠  Enter a 5-letter word (letters only).');
        await new Promise(r => setTimeout(r, 900));
        continue;
      }

      guesses.push(input);

      if (input === target) {
        wins++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
        renderBoard();
        console.log(`  ${C.green}${C.bold} YOU GOT IT! ${C.reset}  ${['Genius!','Magnificent!','Impressive!','Splendid!','Great!','Phew!'][guesses.length - 1]}\n`);
        gameOver = true;
      }
    }

    const again = await prompt(rl, '  Play again? (y/n): ');
    if (again.trim().toLowerCase() !== 'y') {
      console.log(`\n  Final stats — Wins: ${wins}/${played}  Best streak: ${bestStreak}\n  Goodbye!\n`);
      rl.close();
      break;
    }
  }
}

main();
