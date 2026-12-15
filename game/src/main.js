import { LEVELS, PANEL } from './scenes.js';
import { SoundBank } from './audio.js';

// --- TWINLIGHT Main Game Module ---
const sound = new SoundBank();

const SAVE_KEY = 'twinlight-save-v1';
let saveData = {
  unlocked: [true, false, false, false, false, false],
  stars: [0, 0, 0, 0, 0, 0],
  bestScores: [0, 0, 0, 0, 0, 0]
};

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.unlocked)) {
        saveData = parsed;
      }
    }
  } catch (e) {
    // Ignore localStorage errors
  }
}

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch (e) {}
}

loadSave();

// Game State
let state = 'title'; // 'title', 'playing', 'paused', 'levelClear', 'gameOver', 'campaignClear'
let levelIdx = 0;
let score = 0;
let timer = 180;
let maxTimer = 180;
let hearts = 5;
let hints = 3;
let combo = 0;
let foundDiffs = [false, false, false, false, false, false, false];
let wrongMarkers = []; // {x, y, panel, alpha, time}
let particles = []; // {x, y, vx, vy, color, size, alpha, life, maxLife}
let hintPulse = null; // {diffIdx, time, maxTime}
let message = 'Find 7 differences between the two pictures!';
let messageAlpha = 1.0;
let reticle = { x: 220, y: 300, panel: 0 }; // panel 0: left, panel 1: right (initial at 220,300)
let shakeTime = 0;
let isShotMode = false;
let shotType = null;
let lastTime = performance.now();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function updateStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

// Check URL search params for shot mode
const urlParams = new URLSearchParams(window.location.search);
const shot = urlParams.get('shot');
if (shot) {
  isShotMode = true;
  shotType = shot;
  reticle = { x: 220, y: 300, panel: 0 };
  if (shot === 'title') {
    state = 'title';
  } else if (shot === 'play') {
    state = 'playing';
    levelIdx = 0;
    timer = 142;
    score = 340;
    foundDiffs = [true, true, false, true, false, false, false];
    message = 'Three found — four still hiding';
  } else if (shot === 'market') {
    state = 'playing';
    levelIdx = 2;
    timer = 118;
    score = 720;
    foundDiffs = [true, false, false, false, true, false, false];
    message = 'Two found — five still hiding';
  } else if (shot === 'reef') {
    state = 'playing';
    levelIdx = 5;
    timer = 96;
    score = 1450;
    foundDiffs = [false, true, true, false, false, true, false];
    message = 'Three found — four still hiding';
  }
}

function startLevel(idx, resetScore = true) {
  levelIdx = idx;
  const level = LEVELS[idx];
  maxTimer = Math.max(120, 180 - idx * 10);
  timer = maxTimer;
  hearts = 5;
  hints = 3;
  combo = 0;
  foundDiffs = [false, false, false, false, false, false, false];
  wrongMarkers = [];
  particles = [];
  hintPulse = null;
  if (resetScore) score = 0;
  state = 'playing';
  message = `Level ${idx + 1}: ${level.name} — Spot 7 differences!`;
  messageAlpha = 1.0;
  updateStatus(message);
  sound.ensure();
}

// Input handling: Mouse / Touch
canvas.addEventListener('pointerdown', (e) => {
  sound.ensure();
  const rect = canvas.getBoundingClientRect();
  const scaleX = 960 / rect.width;
  const scaleY = 600 / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  handleClick(mx, my);
});

function handleClick(mx, my) {
  // Check bottom band buttons (y: 486..600)
  if (my >= 486) {
    handleBottomButton(mx, my);
    return;
  }

  // Check header buttons (e.g. Mute toggle area top right)
  if (my <= 80 && mx >= 865) {
    sound.toggleMute();
    return;
  }

  if (state === 'title') {
    handleTitleClick(mx, my);
    return;
  }

  if (state === 'paused') {
    handlePausedClick(mx, my);
    return;
  }

  if (state === 'levelClear') {
    handleLevelClearClick(mx, my);
    return;
  }

  if (state === 'gameOver') {
    handleGameOverClick(mx, my);
    return;
  }

  if (state === 'campaignClear') {
    state = 'title';
    return;
  }

  if (state === 'playing') {
    // Check Left panel: x: 16..456, y: 92..472
    // Check Right panel: x: 504..944, y: 92..472
    let pIdx = -1;
    let px = 0, py = 0;
    if (mx >= 16 && mx <= 456 && my >= 92 && my <= 472) {
      pIdx = 0;
      px = mx - 16;
      py = my - 92;
    } else if (mx >= 504 && mx <= 944 && my >= 92 && my <= 472) {
      pIdx = 1;
      px = mx - 504;
      py = my - 92;
    }

    if (pIdx !== -1) {
      reticle.panel = pIdx;
      reticle.x = px;
      reticle.y = py;
      checkGuess(px, py, pIdx);
    }
  }
}

function handleBottomButton(mx, my) {
  if (my >= 510 && my <= 560) {
    if (mx >= 515 && mx <= 610) {
      useHint();
    } else if (mx >= 615 && mx <= 695) {
      if (state === 'playing') {
        state = 'paused';
        sound.button();
      } else if (state === 'paused') {
        state = 'playing';
        sound.button();
      }
    } else if (mx >= 700 && mx <= 775) {
      sound.toggleMute();
      sound.button();
    } else if (mx >= 780 && mx <= 860) {
      if (state === 'playing' || state === 'paused') {
        startLevel(levelIdx, false);
        sound.button();
      }
    } else if (mx >= 865 && mx <= 944) {
      state = 'title';
      sound.button();
    }
  }
}

function handleTitleClick(mx, my) {
  const cards = getLevelCardRects();
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    if (mx >= c.x && mx <= c.x + c.w && my >= c.y && my <= c.y + c.h) {
      if (saveData.unlocked[i]) {
        sound.button();
        startLevel(i, true);
      } else {
        sound.wrong();
        message = `Level ${i + 1} is locked! Complete previous level first.`;
        messageAlpha = 1.0;
      }
      return;
    }
  }
}

function getLevelCardRects() {
  const rects = [];
  const startX = 64;
  const startY = 210;
  const cardW = 268;
  const cardH = 115;
  const gapX = 24;
  const gapY = 20;
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    rects.push({
      x: startX + col * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW,
      h: cardH
    });
  }
  return rects;
}

function handlePausedClick(mx, my) {
  if (mx >= 380 && mx <= 580) {
    if (my >= 250 && my <= 290) {
      state = 'playing';
      sound.button();
    } else if (my >= 310 && my <= 350) {
      startLevel(levelIdx, false);
      sound.button();
    } else if (my >= 370 && my <= 410) {
      state = 'title';
      sound.button();
    }
  }
}

function handleLevelClearClick(mx, my) {
  if (mx >= 380 && mx <= 580) {
    if (my >= 330 && my <= 370) {
      if (levelIdx < 5) {
        startLevel(levelIdx + 1, false);
      } else {
        state = 'campaignClear';
      }
      sound.button();
    } else if (my >= 390 && my <= 430) {
      startLevel(levelIdx, false);
      sound.button();
    } else if (my >= 450 && my <= 490) {
      state = 'title';
      sound.button();
    }
  }
}

function handleGameOverClick(mx, my) {
  if (mx >= 380 && mx <= 580) {
    if (my >= 340 && my <= 380) {
      startLevel(levelIdx, false);
      sound.button();
    } else if (my >= 400 && my <= 440) {
      state = 'title';
      sound.button();
    }
  }
}

// Check guess
function checkGuess(px, py, panelIdx) {
  if (state !== 'playing' || isShotMode) return;
  const level = LEVELS[levelIdx];
  let foundAny = false;

  for (let i = 0; i < level.diffs.length; i++) {
    if (foundDiffs[i]) continue;
    const diff = level.diffs[i];
    const dist = Math.hypot(px - diff.x, py - diff.y);
    if (dist <= diff.r + 10) {
      foundDiffs[i] = true;
      foundAny = true;
      combo++;
      const pts = 100 + 20 * combo;
      score += pts;
      sound.found(combo);
      message = `Found: ${diff.label}! (+${pts})`;
      messageAlpha = 1.0;
      updateStatus(message);

      spawnParticles(diff.x + 16, diff.y + 92, '#7bf1c8');
      spawnParticles(diff.x + 504, diff.y + 92, '#7bf1c8');

      if (foundDiffs.every(Boolean)) {
        onLevelClear();
      }
      return;
    }
  }

  if (!foundAny) {
    hearts--;
    score = Math.max(0, score - 25);
    timer = Math.max(0, timer - 5);
    combo = 0;
    sound.wrong();
    shakeTime = 0.3;

    wrongMarkers.push({
      x: px,
      y: py,
      panel: panelIdx,
      alpha: 1.0,
      time: 0.8
    });

    message = 'Miss! -5s, -1 heart';
    messageAlpha = 1.0;
    updateStatus(message);

    if (hearts <= 0 || timer <= 0) {
      onGameOver();
    }
  }
}

function useHint() {
  if (state !== 'playing' || hints <= 0) return;
  const level = LEVELS[levelIdx];
  const unfound = [];
  for (let i = 0; i < level.diffs.length; i++) {
    if (!foundDiffs[i]) unfound.push(i);
  }
  if (unfound.length === 0) return;

  hints--;
  score = Math.max(0, score - 50);
  sound.hint();

  const targetIdx = unfound[Math.floor(Math.random() * unfound.length)];
  const diff = level.diffs[targetIdx];

  hintPulse = { diffIdx: targetIdx, time: 0, maxTime: 1.6 };

  const qx = diff.x < PANEL.w / 2 ? 'left' : 'right';
  const qy = diff.y < PANEL.h / 2 ? 'top' : 'bottom';
  message = `Hint: look ${qy}-${qx} of the twin (${diff.label})`;
  messageAlpha = 1.0;
  updateStatus(message);
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
  sound.ensure();
  const key = e.key;

  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(key)) {
    e.preventDefault();
  }

  if (state === 'title') {
    if (['1', '2', '3', '4', '5', '6'].includes(key)) {
      const idx = parseInt(key) - 1;
      if (saveData.unlocked[idx]) {
        sound.button();
        startLevel(idx, true);
      } else {
        sound.wrong();
      }
    }
    return;
  }

  if (key === 'm' || key === 'M') {
    sound.toggleMute();
    return;
  }

  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (state === 'playing') {
      state = 'paused';
      sound.button();
    } else if (state === 'paused') {
      state = 'playing';
      sound.button();
    }
    return;
  }

  if (key === 'l' || key === 'L') {
    state = 'title';
    sound.button();
    return;
  }

  if (key === 'r' || key === 'R') {
    if (state === 'playing' || state === 'paused') {
      startLevel(levelIdx, false);
      sound.button();
    }
    return;
  }

  if (state === 'playing') {
    const step = e.shiftKey ? 20 : 8;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') reticle.x = Math.max(0, reticle.x - step);
    if (key === 'ArrowRight' || key === 'd' || key === 'D') reticle.x = Math.min(PANEL.w, reticle.x + step);
    if (key === 'ArrowUp' || key === 'w' || key === 'W') reticle.y = Math.max(0, reticle.y - step);
    if (key === 'ArrowDown' || key === 's' || key === 'S') reticle.y = Math.min(PANEL.h, reticle.y + step);

    if (key === 'Tab' || key === 'q' || key === 'Q') {
      reticle.panel = reticle.panel === 0 ? 1 : 0;
      sound.click();
    }

    if (key === 'h' || key === 'H') {
      useHint();
    }

    if (key === 'Enter' || key === ' ') {
      checkGuess(reticle.x, reticle.y, reticle.panel);
    }
  } else if (state === 'levelClear') {
    if (key === 'Enter' || key === 'n' || key === 'N') {
      if (levelIdx < 5) {
        startLevel(levelIdx + 1, false);
      } else {
        state = 'campaignClear';
      }
      sound.button();
    }
  }
});

function spawnParticles(x, y, color) {
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 80;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      size: 3 + Math.random() * 4,
      alpha: 1.0,
      life: 0,
      maxLife: 0.6 + Math.random() * 0.4
    });
  }
}

function onLevelClear() {
  state = 'levelClear';
  sound.levelClear();

  const timeBonus = Math.floor(timer) * 2;
  score += timeBonus;

  const mistakes = 5 - hearts;
  const hintsUsed = 3 - hints;
  let stars = 1;
  if (mistakes === 0 && hintsUsed === 0) stars = 3;
  else if (mistakes + hintsUsed <= 2) stars = 2;

  saveData.stars[levelIdx] = Math.max(saveData.stars[levelIdx], stars);
  saveData.bestScores[levelIdx] = Math.max(saveData.bestScores[levelIdx], score);
  if (levelIdx + 1 < 6) {
    saveData.unlocked[levelIdx + 1] = true;
  }
  saveGame();

  message = `Level Clear! +${timeBonus} time bonus. Earned ${stars} ⭐`;
  messageAlpha = 1.0;
  updateStatus(message);
}

function onGameOver() {
  state = 'gameOver';
  sound.gameOver();
  message = 'Game Over! Out of time or hearts.';
  messageAlpha = 1.0;
  updateStatus(message);
}

// Main game loop
function loop(timestamp) {
  const dt = Math.min(0.1, (timestamp - lastTime) / 1000);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(loop);
}

function update(dt) {
  if (state === 'playing' && !isShotMode) {
    if (timer > 0) {
      const prevTimer = timer;
      timer -= dt;
      if (timer <= 30 && Math.floor(timer) < Math.floor(prevTimer)) {
        sound.tick();
      }
      if (timer <= 0) {
        timer = 0;
        onGameOver();
      }
    }
  }

  if (shakeTime > 0) {
    shakeTime -= dt;
  }

  for (let i = wrongMarkers.length - 1; i >= 0; i--) {
    const wm = wrongMarkers[i];
    wm.time -= dt;
    wm.alpha = Math.max(0, wm.time / 0.8);
    if (wm.time <= 0) {
      wrongMarkers.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life += dt;
    p.alpha = Math.max(0, 1 - p.life / p.maxLife);
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
    }
  }

  if (hintPulse) {
    hintPulse.time += dt;
    if (hintPulse.time >= hintPulse.maxTime) {
      hintPulse = null;
    }
  }

  if (messageAlpha > 0) {
    messageAlpha = Math.max(0, messageAlpha - dt * 0.1);
  }
}

// Rendering
function render() {
  ctx.clearRect(0, 0, 960, 600);

  ctx.fillStyle = '#14102b';
  ctx.fillRect(0, 0, 960, 600);

  if (state === 'title') {
    renderTitle();
    return;
  }

  if (state === 'campaignClear') {
    renderCampaignClear();
    return;
  }

  ctx.save();
  if (shakeTime > 0) {
    const offsetX = (Math.random() - 0.5) * 8;
    const offsetY = (Math.random() - 0.5) * 8;
    ctx.translate(offsetX, offsetY);
  }

  const level = LEVELS[levelIdx];
  const t = performance.now() / 1000;

  // Left Panel
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(16, 92, 440, 380, 10);
  ctx.clip();
  ctx.fillStyle = '#0d0a1c';
  ctx.fillRect(16, 92, 440, 380);
  ctx.save();
  ctx.translate(16, 92);
  level.draw(ctx, false, t);
  ctx.restore();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#2d2650';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(16, 92, 440, 380, 10);
  ctx.stroke();

  ctx.fillStyle = 'rgba(20, 16, 43, 0.8)';
  ctx.fillRect(28, 104, 82, 24);
  ctx.fillStyle = '#7bf1c8';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('ORIGINAL', 38, 121);
  ctx.restore();

  // Right Panel
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(504, 92, 440, 380, 10);
  ctx.clip();
  ctx.fillStyle = '#0d0a1c';
  ctx.fillRect(504, 92, 440, 380);
  ctx.save();
  ctx.translate(504, 92);
  level.draw(ctx, true, t);
  ctx.restore();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#2d2650';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(504, 92, 440, 380, 10);
  ctx.stroke();

  ctx.fillStyle = 'rgba(20, 16, 43, 0.8)';
  ctx.fillRect(516, 104, 60, 24);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TWIN', 530, 121);
  ctx.restore();

  for (let i = 0; i < level.diffs.length; i++) {
    if (foundDiffs[i]) {
      const diff = level.diffs[i];
      drawFoundMarker(16 + diff.x, 92 + diff.y, diff.r, i + 1);
      drawFoundMarker(504 + diff.x, 92 + diff.y, diff.r, i + 1);
    }
  }

  for (const wm of wrongMarkers) {
    const ox = wm.panel === 0 ? 16 : 504;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 107, 122, ${wm.alpha})`;
    ctx.lineWidth = 3;
    const wx = ox + wm.x;
    const wy = 92 + wm.y;
    ctx.beginPath();
    ctx.moveTo(wx - 10, wy - 10); ctx.lineTo(wx + 10, wy + 10);
    ctx.moveTo(wx + 10, wy - 10); ctx.lineTo(wx - 10, wy + 10);
    ctx.stroke();
    ctx.restore();
  }

  if (hintPulse) {
    const diff = level.diffs[hintPulse.diffIdx];
    const progress = hintPulse.time / hintPulse.maxTime;
    const r = diff.r + (1 - progress) * 40;
    const alpha = 1 - progress;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 209, 102, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(504 + diff.x, 92 + diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const p of particles) {
    ctx.save();
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (state === 'playing') {
    const rx = (reticle.panel === 0 ? 16 : 504) + reticle.x;
    const ry = 92 + reticle.y;
    ctx.save();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx, ry, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx - 24, ry); ctx.lineTo(rx - 14, ry);
    ctx.moveTo(rx + 14, ry); ctx.lineTo(rx + 24, ry);
    ctx.moveTo(rx, ry - 24); ctx.lineTo(rx, ry - 14);
    ctx.moveTo(rx, ry + 14); ctx.lineTo(rx, ry + 24);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  renderHeader(level);
  renderBottomBand(level);

  if (state === 'paused') {
    renderPausedOverlay();
  } else if (state === 'levelClear') {
    renderLevelClearOverlay(level);
  } else if (state === 'gameOver') {
    renderGameOverOverlay();
  }
}

function drawFoundMarker(cx, cy, r, num) {
  ctx.save();
  ctx.strokeStyle = '#7bf1c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#7bf1c8';
  ctx.beginPath();
  ctx.arc(cx + r, cy - r, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#14102b';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(num, cx + r, cy - r);
  ctx.restore();
}

function renderHeader(level) {
  ctx.save();
  ctx.fillStyle = '#1b1438';
  ctx.fillRect(0, 0, 960, 80);

  ctx.strokeStyle = '#2d2650';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 80);
  ctx.lineTo(960, 80);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TWINLIGHT', 24, 32);

  ctx.fillStyle = '#8b85a3';
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Level ${levelIdx + 1} of 6`, 24, 55);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(level.name, 150, 32);

  ctx.fillStyle = '#a0aec0';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(level.subtitle.substring(0, 48) + '...', 150, 55);

  // Score space: x: 470
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`SCORE: ${score}`, 470, 46);

  // Timer seconds (m:ss) and Timer bar space: barX = 615, barW = 120
  const totalSecs = Math.max(0, Math.ceil(timer));
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  const timerRatio = Math.max(0, timer / maxTimer);
  const barW = 110;
  const barH = 12;
  const barX = 615;
  const barY = 38;

  ctx.fillStyle = '#2d2650';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 6);
  ctx.fill();

  ctx.fillStyle = timer <= 30 ? '#ff6b7a' : '#7bf1c8';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * timerRatio, barH, 6);
  ctx.fill();

  ctx.fillStyle = timer <= 30 ? '#ff6b7a' : '#e2e8f0';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(timeStr, barX - 10, barY + 11);
  ctx.textAlign = 'left';

  // 5 hearts space: x: 755 (5 full hearts in shot modes or normal mode)
  const heartsDisplay = isShotMode ? 5 : Math.max(0, hearts);
  const heartsStr = '❤️'.repeat(heartsDisplay);
  ctx.font = '15px sans-serif';
  ctx.fillText(heartsStr, 750, 46);

  // Mute button space: x: 865 to 944
  ctx.fillStyle = '#2d2650';
  ctx.beginPath();
  ctx.roundRect(865, 22, 79, 36, 6);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sound.muted ? 'MUTED' : 'MUTE', 904, 40);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  ctx.restore();
}

function renderBottomBand(level) {
  ctx.save();
  ctx.fillStyle = '#1b1438';
  ctx.fillRect(0, 486, 960, 114);

  ctx.strokeStyle = '#2d2650';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.lineTo(960, 486);
  ctx.stroke();

  const foundCount = foundDiffs.filter(Boolean).length;
  const leftCount = 7 - foundCount;
  ctx.fillStyle = leftCount === 0 ? '#7bf1c8' : '#ffd166';
  ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${leftCount} LEFT`, 24, 528);

  for (let i = 0; i < 7; i++) {
    const px = 150 + i * 48;
    const py = 512;
    ctx.fillStyle = foundDiffs[i] ? '#7bf1c8' : '#2d2650';
    ctx.beginPath();
    ctx.arc(px + 14, py + 14, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = foundDiffs[i] ? '#14102b' : '#8b85a3';
    ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(i + 1, px + 14, py + 14);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(message, 24, 572);

  const buttons = [
    { label: `Hint (${hints})`, x: 515, w: 95 },
    { label: state === 'paused' ? 'Resume' : 'Pause', x: 615, w: 80 },
    { label: sound.muted ? 'Unmute' : 'Mute', x: 700, w: 75 },
    { label: 'Restart', x: 780, w: 80 },
    { label: 'Levels', x: 865, w: 79 }
  ];

  for (const b of buttons) {
    ctx.fillStyle = '#2d2650';
    ctx.beginPath();
    ctx.roundRect(b.x, 510, b.w, 42, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a3d7a';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, 531);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  ctx.restore();
}

function renderTitle() {
  ctx.save();

  const grad = ctx.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, '#14102b');
  grad.addColorStop(1, '#1b1438');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 600);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TWINLIGHT', 480, 70);

  ctx.fillStyle = '#a0aec0';
  ctx.font = '16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Two pictures. Seven differences. One sharp eye.', 480, 105);

  const cards = getLevelCardRects();
  for (let i = 0; i < 6; i++) {
    const c = cards[i];
    const level = LEVELS[i];
    const unlocked = saveData.unlocked[i];
    const stars = saveData.stars[i];
    const best = saveData.bestScores[i];

    ctx.fillStyle = unlocked ? '#1f193d' : '#14102b';
    ctx.beginPath();
    ctx.roundRect(c.x, c.y, c.w, c.h, 10);
    ctx.fill();

    ctx.strokeStyle = unlocked ? '#4a3d7a' : '#231d3f';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!unlocked) {
      ctx.fillStyle = 'rgba(20, 16, 43, 0.7)';
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, c.h, 10);
      ctx.fill();

      // Locked card text: level name (dimmed) plus "Locked"
      ctx.textAlign = 'left';
      ctx.fillStyle = '#706b8c';
      ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`0${i + 1}. ${level.name}`, c.x + 18, c.y + 32);

      ctx.fillStyle = '#8b85a3';
      ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('🔒 Locked (Complete prev)', c.x + 18, c.y + 68);
      continue;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`0${i + 1}. ${level.name}`, c.x + 18, c.y + 28);

    ctx.fillStyle = '#a0aec0';
    ctx.font = '12px "Segoe UI", system-ui, sans-serif';
    const sub = level.subtitle.length > 38 ? level.subtitle.substring(0, 38) + '...' : level.subtitle;
    ctx.fillText(sub, c.x + 18, c.y + 52);

    ctx.fillStyle = '#7bf1c8';
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Best: ${best}`, c.x + 18, c.y + 90);

    const starStr = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(starStr, c.x + c.w - 18, c.y + 90);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = '#8b85a3';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click picture or press 1–6 to select level · Click differences · H hint · P pause · M mute · Arrows + Enter', 480, 560);

  ctx.restore();
}

function renderPausedOverlay() {
  ctx.save();
  ctx.fillStyle = 'rgba(13, 10, 28, 0.85)';
  ctx.fillRect(0, 0, 960, 600);

  ctx.fillStyle = '#1b1438';
  ctx.beginPath();
  ctx.roundRect(330, 160, 300, 280, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a3d7a';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GAME PAUSED', 480, 215);

  const buttons = [
    { label: 'Resume', y: 250 },
    { label: 'Restart Level', y: 310 },
    { label: 'Levels Menu', y: 370 }
  ];

  for (const b of buttons) {
    ctx.fillStyle = '#2d2650';
    ctx.beginPath();
    ctx.roundRect(380, b.y, 200, 40, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a3d7a';
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(b.label, 480, b.y + 25);
  }

  ctx.textAlign = 'left';
  ctx.restore();
}

function renderLevelClearOverlay(level) {
  ctx.save();
  ctx.fillStyle = 'rgba(13, 10, 28, 0.9)';
  ctx.fillRect(0, 0, 960, 600);

  ctx.fillStyle = '#1b1438';
  ctx.beginPath();
  ctx.roundRect(310, 120, 340, 390, 12);
  ctx.fill();
  ctx.strokeStyle = '#7bf1c8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#7bf1c8';
  ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LEVEL CLEAR!', 480, 175);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(level.name, 480, 205);

  const stars = saveData.stars[levelIdx];
  const starStr = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  ctx.font = '28px sans-serif';
  ctx.fillText(starStr, 480, 250);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Score: ${score}`, 480, 295);

  const nextLabel = levelIdx < 5 ? 'Next Level (N)' : 'Finish Campaign';
  const buttons = [
    { label: nextLabel, y: 330 },
    { label: 'Replay (R)', y: 390 },
    { label: 'Levels Menu (L)', y: 450 }
  ];

  for (const b of buttons) {
    ctx.fillStyle = '#2d2650';
    ctx.beginPath();
    ctx.roundRect(350, b.y, 260, 42, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a3d7a';
    ctx.stroke();

    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(b.label, 480, b.y + 26);
  }

  ctx.textAlign = 'left';
  ctx.restore();
}

function renderGameOverOverlay() {
  ctx.save();
  ctx.fillStyle = 'rgba(13, 10, 28, 0.9)';
  ctx.fillRect(0, 0, 960, 600);

  ctx.fillStyle = '#1b1438';
  ctx.beginPath();
  ctx.roundRect(330, 150, 300, 320, 12);
  ctx.fill();
  ctx.strokeStyle = '#ff6b7a';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ff6b7a';
  ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', 480, 205);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(message, 480, 245);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Final Score: ${score}`, 480, 290);

  const buttons = [
    { label: 'Retry Level (R)', y: 340 },
    { label: 'Levels Menu (L)', y: 400 }
  ];

  for (const b of buttons) {
    ctx.fillStyle = '#2d2650';
    ctx.beginPath();
    ctx.roundRect(380, b.y, 200, 40, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a3d7a';
    ctx.stroke();

    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(b.label, 480, b.y + 25);
  }

  ctx.textAlign = 'left';
  ctx.restore();
}

function renderCampaignClear() {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, '#14102b');
  grad.addColorStop(1, '#241b4e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 600);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 36px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONGRATULATIONS!', 480, 140);

  ctx.fillStyle = '#7bf1c8';
  ctx.font = 'bold 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('You completed the entire TWINLIGHT campaign!', 480, 190);

  const totalStars = saveData.stars.reduce((a, b) => a + b, 0);
  const maxScoreSum = saveData.bestScores.reduce((a, b) => a + b, 0);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Total Stars: ${totalStars} / 18 ⭐`, 480, 250);
  ctx.fillText(`Best Scores Total: ${maxScoreSum}`, 480, 290);

  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.roundRect(380, 360, 200, 50, 8);
  ctx.fill();

  ctx.fillStyle = '#14102b';
  ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Play Again', 480, 392);

  ctx.textAlign = 'left';
  ctx.restore();
}

requestAnimationFrame(loop);
