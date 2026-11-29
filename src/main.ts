import { Game } from './ui/game';
import type { Cell } from './core';

const gridEl = document.getElementById('grid')!;
const hudEl = document.getElementById('hud')!;
const statusEl = document.getElementById('status')!;
const wordEl = document.getElementById('current-word')!;
const cancelBtn = document.getElementById('cancel-btn')!;
const restartBtn = document.getElementById('restart-btn')!;

const game = new Game();
let dragging = false;

function cellFromEvent(e: PointerEvent): Cell | null {
  const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
  const target = el?.closest?.('[data-row]') as HTMLElement | null;
  if (!target) return null;
  return { row: Number(target.dataset.row), col: Number(target.dataset.col) };
}

function renderGrid(): void {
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
    if (inPath.has(`${tile.row},${tile.col}`)) btn.classList.add('in-path');
    const idx = game.path.findIndex(c => c.row === tile.row && c.col === tile.col);
    if (idx >= 0) btn.dataset.order = String(idx);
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

function setStatus(msg: string, kind: 'info' | 'good' | 'bad' = 'info'): void {
  statusEl.textContent = msg;
  statusEl.className = `status ${kind}`;
}

function render(): void {
  renderGrid(); renderHud(); renderWord();
}

function confirm(): void {
  if (game.path.length < 2) { setStatus('Drag through at least 2 tiles', 'info'); return; }
  const r = game.confirmPath();
  if (r.valid) {
    setStatus(`+${r.points}  ${r.word.toUpperCase()}`, 'good');
  } else {
    setStatus(r.reason ?? 'Not a word', 'bad');
  }
  render();
}

function cancel(): void {
  game.cancelPath();
  setStatus('Path cancelled', 'info');
  render();
}

// Pointer events: drag across tiles
gridEl.addEventListener('pointerdown', (e) => {
  const cell = cellFromEvent(e as PointerEvent);
  if (!cell) return;
  dragging = true;
  gridEl.setPointerCapture?.((e as PointerEvent).pointerId);
  game.startPath(cell);
  render();
});
gridEl.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const cell = cellFromEvent(e as PointerEvent);
  if (!cell) return;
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

cancelBtn.addEventListener('click', cancel);
restartBtn.addEventListener('click', () => {
  game.reset();
  setStatus('New game started', 'info');
  render();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') cancel();
  if (e.key === 'Enter') confirm();
});

render();
setStatus('Drag through adjacent tiles to form a word', 'info');
