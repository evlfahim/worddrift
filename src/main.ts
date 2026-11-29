import { Game } from './ui/game';
import { dailyPuzzle, loadStats, saveStats, mergeGameResult, loadLeaderboard, saveLeaderboard, addLeaderboardEntry, dateString } from './core';
import type { Cell } from './core';

const gridEl = document.getElementById('grid')!;
const hudEl = document.getElementById('hud')!;
const statusEl = document.getElementById('status')!;
const wordEl = document.getElementById('current-word')!;
const cancelBtn = document.getElementById('cancel-btn')!;
const restartBtn = document.getElementById('restart-btn')!;
const memoryBtn = document.getElementById('memory-btn')!;
const driftBtn = document.getElementById('drift-btn')!;
const driftTimerEl = document.getElementById('drift-timer')!;
const statsEl = document.getElementById('stats-panel')!;
const dailyEl = document.getElementById('daily-label')!;
const leaderboardEl = document.getElementById('leaderboard')!;
const gameoverEl = document.getElementById('gameover')!;
const gameoverStatsEl = document.getElementById('gameover-stats')!;
const gameoverWordsEl = document.getElementById('gameover-words')!;
const endBtn = document.getElementById('end-btn')!;
const playAgainBtn = document.getElementById('play-again-btn')!;

const DRIFT_INTERVAL = 8000;
const daily = dailyPuzzle();
const game = Game.daily(daily.date, 5, 5, DRIFT_INTERVAL);
const stats = loadStats(typeof localStorage !== 'undefined' ? localStorage : null);
let dragging = false;
let driftRemaining = DRIFT_INTERVAL;
let lastTick = performance.now();
let cursor: Cell = { row: 0, col: 0 };
let leaderboard = loadLeaderboard(typeof localStorage !== 'undefined' ? localStorage : null);
let gameOver = false;
let gameFinished = false;
let tickRunning = false;

function cellFromEvent(e: PointerEvent): Cell | null {
  const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
  const target = el?.closest?.('[data-row]') as HTMLElement | null;
  if (!target) return null;
  return { row: Number(target.dataset.row), col: Number(target.dataset.col) };
}

function clampCursor(): void {
  cursor.row = Math.min(game.grid.rows - 1, Math.max(0, cursor.row));
  cursor.col = Math.min(game.grid.cols - 1, Math.max(0, cursor.col));
}

function renderGrid(): void {
  clampCursor();
  gridEl.style.gridTemplateColumns = `repeat(${game.grid.cols}, 1fr)`;
  gridEl.innerHTML = '';
  const inPath = new Set(game.path.map(c => `${c.row},${c.col}`));
  for (const tile of game.grid.tiles) {
    const btn = document.createElement('button');
    btn.className = 'tile';
    btn.dataset.row = String(tile.row);
    btn.dataset.col = String(tile.col);
    btn.textContent = tile.letter;
    btn.setAttribute('role', 'gridcell');
    btn.setAttribute('aria-label', `Row ${tile.row + 1} column ${tile.col + 1} letter ${tile.letter}`);
    if (inPath.has(`${tile.row},${tile.col}`)) btn.classList.add('in-path');
    if (cursor.row === tile.row && cursor.col === tile.col) btn.classList.add('cursor');
    gridEl.appendChild(btn);
  }
}

function renderHud(): void {
  const s = game.tracker.snapshot();
  hudEl.innerHTML = `
    <div class="hud-item"><span class="hud-label">Score</span><span class="hud-value">${s.score}</span></div>
    <div class="hud-item"><span class="hud-label">Streak</span><span class="hud-value">${s.streak}</span></div>
    <div class="hud-item"><span class="hud-label">Best</span><span class="hud-value">${s.bestWord ? s.bestWord.toUpperCase() : '—'}</span></div>
    <div class="hud-item"><span class="hud-label">Words</span><span class="hud-value">${s.totalWords}</span></div>`;
}

function renderWord(): void {
  const w = game.currentWord();
  wordEl.textContent = w ? w.toUpperCase() : '—';
  wordEl.classList.toggle('empty', !w);
}

function renderLeaderboard(): void {
  const entries = leaderboard;
  const rows = entries.length
    ? entries.map((e, i) => `<li><span>#${i + 1} <span class="lb-meta">${e.date}</span></span><span class="lb-score">${e.score}</span></li>`).join('')
    : '<li class="empty">No finished games yet</li>';
  leaderboardEl.innerHTML = `<h3>Leaderboard</h3><ol>${rows}</ol>`;
}

function renderStats(): void {
  statsEl.innerHTML = `<span>Best score <b>${stats.bestScore}</b></span><span>Best streak <b>${stats.bestStreak}</b></span><span>Games <b>${stats.gamesPlayed}</b></span><span>Words <b>${stats.totalWords}</b></span>`;
  dailyEl.textContent = `Daily puzzle · ${daily.date}`;
}

function renderTimer(): void {
  driftTimerEl.textContent = `Drift in ${Math.ceil(driftRemaining / 1000)}s`;
}

function setStatus(msg: string, kind: 'info' | 'good' | 'bad' = 'info'): void {
  statusEl.textContent = msg;
  statusEl.className = `status ${kind}`;
}

function render(): void {
  renderGrid(); renderHud(); renderWord(); renderTimer(); renderStats(); renderLeaderboard();
  memoryBtn.classList.toggle('active', game.memoryMode);
  memoryBtn.textContent = game.memoryMode ? 'Memory: ON' : 'Memory: OFF';
}

function confirm(): void {
  if (gameOver) return;
  if (game.path.length < 2) { setStatus('Drag or arrow-key through at least 2 tiles', 'info'); return; }
  const r = game.confirmPath();
  if (r.valid) {
    setStatus(`+${r.points}  ${r.word.toUpperCase()}${r.drifted ? '  (grid reshuffled)' : ''}`, 'good');
  } else {
    setStatus(r.reason ?? 'Not a word', 'bad');
  }
  render();
}

function cancel(): void {
  if (gameOver) return;
  game.cancelPath();
  setStatus('Path cancelled', 'info');
  render();
}

function doDrift(): void {
  if (gameOver) return;
  const kind = game.drift();
  driftRemaining = DRIFT_INTERVAL;
  clampCursor();
  setStatus(`Grid ${kind}!`, 'info');
  render();
}

function tick(): void {
  const now = performance.now();
  const dt = now - lastTick;
  lastTick = now;
  if (gameOver) { tickRunning = false; return; } // drift timer stopped on game over
  driftRemaining -= dt;
  if (driftRemaining <= 0) doDrift();
  else renderTimer();
  window.setTimeout(tick, 100);
}

function finishGame(): void {
  if (gameFinished) return;
  gameFinished = true;
  const snap = game.tracker.snapshot();
  Object.assign(stats, mergeGameResult(stats, { score: snap.score, bestStreak: snap.bestStreak, totalWords: snap.totalWords }));
  saveStats(typeof localStorage !== 'undefined' ? localStorage : null, stats);
  leaderboard = addLeaderboardEntry(leaderboard, {
    score: snap.score, bestStreak: snap.bestStreak, totalWords: snap.totalWords,
    date: dateString(), dailyDate: daily.date,
  });
  saveLeaderboard(typeof localStorage !== 'undefined' ? localStorage : null, leaderboard);
}

function endGame(): void {
  if (gameOver) return;
  gameOver = true;
  game.cancelPath();
  finishGame();
  const snap = game.tracker.snapshot();
  gameoverStatsEl.innerHTML = `
    <div class="gs"><b>${snap.score}</b><span>Score</span></div>
    <div class="gs"><b>${snap.totalWords}</b><span>Words</span></div>
    <div class="gs"><b>${snap.bestStreak}</b><span>Best streak</span></div>
    <div class="gs"><b>${snap.bestWord ? snap.bestWord.toUpperCase() : '—'}</b><span>Best word</span></div>`;
  const top = [...snap.history].sort((a, b) => b.points - a.points).slice(0, 5);
  gameoverWordsEl.innerHTML = top.length
    ? 'Top words: ' + top.map(h => `<b>${h.word.toUpperCase()}</b> +${h.points}`).join(' · ')
    : 'No words found';
  gameoverEl.classList.remove('hidden');
  setStatus('Game over', 'info');
  render();
}

function startNewGame(): void {
  game.reset();
  gameOver = false;
  gameFinished = false;
  driftRemaining = DRIFT_INTERVAL;
  cursor = { row: 0, col: 0 };
  gameoverEl.classList.add('hidden');
  setStatus('New game started', 'info');
  render();
  if (!tickRunning) {
    tickRunning = true;
    lastTick = performance.now();
    window.setTimeout(tick, 100);
  }
}

// ---- Pointer (mouse + touch) ----
gridEl.addEventListener('pointerdown', (e) => {
  if (gameOver) return;
  const cell = cellFromEvent(e as PointerEvent);
  if (!cell) return;
  dragging = true;
  cursor = { ...cell };
  gridEl.setPointerCapture?.((e as PointerEvent).pointerId);
  game.startPath(cell);
  render();
});
gridEl.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const cell = cellFromEvent(e as PointerEvent);
  if (!cell) return;
  cursor = { ...cell };
  game.extendPath(cell);
  render();
});
gridEl.addEventListener('pointerup', () => {
  if (!dragging) return;
  dragging = false;
  confirm();
});
gridEl.addEventListener('pointercancel', () => {
  dragging = false;
  cancel();
});

// ---- Keyboard ----
function moveCursor(dr: number, dc: number): void {
  const r = game.grid.rows, c = game.grid.cols;
  cursor = {
    row: Math.min(r - 1, Math.max(0, cursor.row + dr)),
    col: Math.min(c - 1, Math.max(0, cursor.col + dc)),
  };
}

document.addEventListener('keydown', (e) => {
  const key = e.key;
  const arrows: Record<string, [number, number]> = {
    ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
  };
  if (arrows[key]) {
    e.preventDefault();
    const [dr, dc] = arrows[key];
    if (game.path.length === 0) {
      moveCursor(dr, dc);
      render();
    } else {
      const last = game.path[game.path.length - 1];
      const nr = last.row + dr, nc = last.col + dc;
      if (nr >= 0 && nr < game.grid.rows && nc >= 0 && nc < game.grid.cols) {
        cursor = { row: nr, col: nc };
        game.extendPath(cursor);
        render();
      }
    }
    return;
  }
  if (gameOver) {
    if (key === 'Enter' || key === ' ') { e.preventDefault(); startNewGame(); }
    return;
  }
  if (key === 'Enter' || key === ' ') {
    e.preventDefault();
    if (game.path.length === 0) {
      game.startPath(cursor);
      render();
    } else {
      confirm();
    }
    return;
  }
  if (key === 'Backspace' || key === 'Delete') {
    e.preventDefault();
    if (game.path.length > 0) {
      game.path.pop();
      cursor = game.path.length > 0 ? { ...game.path[game.path.length - 1] } : { ...cursor };
      render();
    }
    return;
  }
  if (key === 'Escape') cancel();
});

cancelBtn.addEventListener('click', cancel);
restartBtn.addEventListener('click', () => {
  if (!gameOver) finishGame();
  startNewGame();
});
endBtn.addEventListener('click', endGame);
playAgainBtn.addEventListener('click', startNewGame);
memoryBtn.addEventListener('click', () => {
  game.memoryMode = !game.memoryMode;
  setStatus(game.memoryMode ? 'Memory mode ON — grid reshuffles after each word' : 'Memory mode OFF', 'info');
  render();
});
driftBtn.addEventListener('click', () => {
  if (game.path.length > 0) { setStatus('Finish or cancel your path first', 'info'); return; }
  doDrift();
});

render();
setStatus('Drag, or use arrow keys + Enter, to form a word', 'info');
tickRunning = true;
lastTick = performance.now();
window.setTimeout(tick, 100);
