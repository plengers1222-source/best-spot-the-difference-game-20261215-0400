// TWINLIGHT - Scenes and Levels Data (vanilla JS, canvas)

export const PANEL = { w: 440, h: 380 };

// --- Helper Functions ---
function fillCircle(ctx, x, y, r, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function strokeCircle(ctx, x, y, r, stroke, lw = 2) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function fillRect(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function strokeRect(ctx, x, y, w, h, stroke, lw = 2) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function fillRoundedRect(ctx, x, y, w, h, r, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();
}

function strokeRoundedRect(ctx, x, y, w, h, r, stroke, lw = 2) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
  ctx.restore();
}

function fillPolygon(ctx, points, fill) {
  if (!points || points.length === 0) return;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function strokePolygon(ctx, points, stroke, lw = 2) {
  if (!points || points.length === 0) return;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawCloud(ctx, x, y, scale = 1, fill = 'rgba(255,255,255,0.85)') {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, 16 * scale, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(x + 14 * scale, y - 12 * scale, 18 * scale, Math.PI * 1.0, Math.PI * 2.0);
  ctx.arc(x + 32 * scale, y - 6 * scale, 14 * scale, Math.PI * 1.25, Math.PI * 2.25);
  ctx.arc(x + 44 * scale, y + 4 * scale, 12 * scale, Math.PI * 0.0, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  let rot = (Math.PI / 2) * 3;
  let x = cx;
  let y = cy;
  let step = Math.PI / spikes;
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerR;
    y = cy + Math.sin(rot) * outerR;
    ctx.lineTo(x, y);
    rot += step;
    x = cx + Math.cos(rot) * innerR;
    y = cy + Math.sin(rot) * innerR;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerR);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTree(ctx, x, y, scale = 1, leafColor = '#2d6a4f', trunkColor = '#8d5524') {
  ctx.save();
  fillRect(ctx, x - 5 * scale, y - 25 * scale, 10 * scale, 25 * scale, trunkColor);
  fillCircle(ctx, x, y - 32 * scale, 18 * scale, leafColor);
  fillCircle(ctx, x - 10 * scale, y - 24 * scale, 14 * scale, leafColor);
  fillCircle(ctx, x + 10 * scale, y - 24 * scale, 14 * scale, leafColor);
  ctx.restore();
}

export const LEVELS = [
  // 1. Meadow Cottage
  {
    name: "Meadow Cottage",
    subtitle: "A peaceful morning in the countryside beside a cozy cottage.",
    diffs: [
      { x: 70, y: 62, r: 28, label: "Sun rays" },
      { x: 155, y: 118, r: 26, label: "Bird in sky" },
      { x: 318, y: 138, r: 26, label: "Chimney smoke" },
      { x: 238, y: 238, r: 26, label: "Window curtains" },
      { x: 112, y: 292, r: 30, label: "Apple count" },
      { x: 366, y: 318, r: 28, label: "Fence plank" },
      { x: 58, y: 344, r: 28, label: "Flower color" }
    ],
    draw(ctx, right, t) {
      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 240);
      skyGrad.addColorStop(0, '#87ceeb');
      skyGrad.addColorStop(1, '#e0f7fa');
      fillRect(ctx, 0, 0, 440, 240, skyGrad);

      // Sun at (70, 62)
      fillCircle(ctx, 70, 62, 22, '#ffd166');
      // Sun rays
      ctx.save();
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      const rayCount = right ? 4 : 8;
      for (let i = 0; i < rayCount; i++) {
        const angle = (i * Math.PI * 2) / 8;
        const x1 = 70 + Math.cos(angle) * 26;
        const y1 = 62 + Math.sin(angle) * 26;
        const x2 = 70 + Math.cos(angle) * 36;
        const y2 = 62 + Math.sin(angle) * 36;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // Clouds & birds background details
      drawCloud(ctx, 220, 45, 0.9);
      drawCloud(ctx, 350, 75, 0.7);
      drawCloud(ctx, 80, 140, 0.5, 'rgba(255,255,255,0.5)');

      // Bird at (155, 118) - left has bird, right has none
      if (!right) {
        ctx.save();
        ctx.strokeStyle = '#2b2d42';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(148, 120, 8, Math.PI, Math.PI * 2);
        ctx.arc(162, 120, 8, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Distant hills (layered silhouettes)
      fillPolygon(ctx, [
        { x: 0, y: 240 },
        { x: 90, y: 190 },
        { x: 200, y: 220 },
        { x: 320, y: 175 },
        { x: 440, y: 210 },
        { x: 440, y: 240 }
      ], '#90a955');

      fillPolygon(ctx, [
        { x: 0, y: 240 },
        { x: 120, y: 180 },
        { x: 280, y: 210 },
        { x: 440, y: 170 },
        { x: 440, y: 240 }
      ], '#a3b18a');

      // Foreground grass / ground
      const groundGrad = ctx.createLinearGradient(0, 240, 0, 380);
      groundGrad.addColorStop(0, '#588157');
      groundGrad.addColorStop(1, '#3a5a40');
      fillRect(ctx, 0, 240, 440, 140, groundGrad);

      // Path
      fillPolygon(ctx, [
        { x: 220, y: 380 },
        { x: 245, y: 280 },
        { x: 275, y: 280 },
        { x: 310, y: 380 }
      ], '#dda15e');
      // Cobbles on path
      for (let i = 0; i < 12; i++) {
        fillCircle(ctx, 240 + (i * 7) % 50, 290 + i * 8, 4, '#bc6c25');
      }

      // Cottage building shadow & walls
      fillRect(ctx, 175, 185, 160, 110, 'rgba(0,0,0,0.15)');
      fillRoundedRect(ctx, 180, 190, 150, 100, 6, '#fefae0');
      strokeRoundedRect(ctx, 180, 190, 150, 100, 6, '#bc6c25', 3);

      // Brick / plank lines on cottage wall
      ctx.save();
      ctx.strokeStyle = '#e9edc9';
      ctx.lineWidth = 1;
      for (let y = 210; y < 280; y += 15) {
        ctx.beginPath();
        ctx.moveTo(182, y);
        ctx.lineTo(328, y);
        ctx.stroke();
      }
      ctx.restore();

      // Cottage roof
      fillPolygon(ctx, [
        { x: 165, y: 195 },
        { x: 255, y: 130 },
        { x: 345, y: 195 }
      ], '#9b2226');
      strokePolygon(ctx, [
        { x: 165, y: 195 },
        { x: 255, y: 130 },
        { x: 345, y: 195 }
      ], '#6a040f', 3);

      // Roof tile details
      ctx.save();
      ctx.strokeStyle = '#6a040f';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(165 + i * 18, 195 - i * 13);
        ctx.lineTo(345 - i * 18, 195 - i * 13);
        ctx.stroke();
      }
      ctx.restore();

      // Chimney at (318, 138)
      fillRect(ctx, 305, 130, 24, 40, '#bc6c25');
      strokeRect(ctx, 305, 130, 24, 40, '#6a040f');
      // Chimney smoke: left = 3 puffs, right = 1 puff
      const smokeCount = right ? 1 : 3;
      fillCircle(ctx, 317, 118, 10, 'rgba(255,255,255,0.7)');
      if (smokeCount > 1) {
        fillCircle(ctx, 325, 100, 13, 'rgba(255,255,255,0.6)');
        fillCircle(ctx, 335, 82, 16, 'rgba(255,255,255,0.5)');
      }

      // Cottage door & doorstep
      fillRect(ctx, 230, 285, 46, 8, '#582f0e');
      fillRoundedRect(ctx, 235, 235, 36, 55, 4, '#bb3e03');
      fillCircle(ctx, 262, 265, 3, '#eae2b7');

      // Cottage window at (238, 238)
      fillRoundedRect(ctx, 205, 205, 40, 35, 4, '#8ecae6');
      strokeRoundedRect(ctx, 205, 205, 40, 35, 4, '#3d405b', 3);
      // Window crossbars
      ctx.save();
      ctx.strokeStyle = '#3d405b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(225, 205); ctx.lineTo(225, 240);
      ctx.moveTo(205, 222); ctx.lineTo(245, 222);
      ctx.stroke();
      // Curtains mutation: left = warm yellow light, right = teal curtains
      if (right) {
        fillRect(ctx, 207, 207, 17, 31, '#2a9d8f');
        fillRect(ctx, 224, 207, 17, 31, '#2a9d8f');
      } else {
        fillRect(ctx, 207, 207, 36, 31, 'rgba(255, 209, 102, 0.6)');
      }
      ctx.restore();

      // Apple tree left (112, 292)
      drawTree(ctx, 110, 320, 1.4, '#2d6a4f', '#6f4e37');
      // Apples: left = 5, right = 3
      const appleCount = right ? 3 : 5;
      const apples = [
        { x: 95, y: 285 },
        { x: 125, y: 280 },
        { x: 110, y: 305 },
        { x: 90, y: 305 },
        { x: 130, y: 300 }
      ];
      for (let i = 0; i < appleCount; i++) {
        fillCircle(ctx, apples[i].x, apples[i].y, 5, '#e63946');
      }

      // Fence right (366, 318) - complete vs one plank missing
      const fenceX = [340, 360, 380, 400, 420];
      fenceX.forEach((fx, idx) => {
        if (!(right && idx === 1)) {
          fillRect(ctx, fx, 280, 10, 60, '#faedcd');
          strokeRect(ctx, fx, 280, 10, 60, '#d4a373', 1);
        }
      });
      // Horizontal fence rails
      fillRect(ctx, 335, 295, 95, 6, '#d4a373');
      fillRect(ctx, 335, 325, 95, 6, '#d4a373');

      // Flower patch bottom-left (58, 344) - purple vs orange
      const flowerColor = right ? '#f77f00' : '#7209b7';
      [40, 58, 76, 94].forEach((fx, i) => {
        fillCircle(ctx, fx, 340 + (i % 2) * 12, 6, flowerColor);
        fillCircle(ctx, fx, 340 + (i % 2) * 12, 2, '#ffb703');
      });

      // Extra rich background & foreground details (bushes, tufts of grass, mushrooms, wildflowers) -> total ~85 shapes
      for (let i = 0; i < 30; i++) {
        const bx = (i * 17) % 430 + 5;
        const by = 250 + (i * 23) % 120;
        fillCircle(ctx, bx, by, 3 + (i % 3), i % 2 === 0 ? '#52b788' : '#40916c');
      }
      for (let i = 0; i < 15; i++) {
        const mx = (i * 31) % 420 + 10;
        const my = 330 + (i * 7) % 40;
        fillCircle(ctx, mx, my, 4, '#e76f51');
        fillCircle(ctx, mx, my - 3, 2, '#fff');
      }
    }
  },

  // 2. Harbor Morning
  {
    name: "Harbor Morning",
    subtitle: "Gentle waves lap against the docks as boats greet the dawn.",
    diffs: [
      { x: 82, y: 72, r: 28, label: "Gulls count" },
      { x: 348, y: 118, r: 28, label: "Lighthouse stripe" },
      { x: 188, y: 186, r: 30, label: "Sail pattern" },
      { x: 262, y: 246, r: 26, label: "Boat flag" },
      { x: 92, y: 304, r: 26, label: "Buoy color" },
      { x: 382, y: 322, r: 28, label: "Jumping fish" },
      { x: 212, y: 84, r: 26, label: "Sky kite" }
    ],
    draw(ctx, right, t) {
      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, 220);
      sky.addColorStop(0, '#ffcad4');
      sky.addColorStop(1, '#b5e2fa');
      fillRect(ctx, 0, 0, 440, 220, sky);

      // Sun & sun glow
      fillCircle(ctx, 380, 70, 25, '#ffe5ec');
      fillCircle(ctx, 380, 70, 35, 'rgba(255, 229, 236, 0.4)');

      // Kite at (212, 84) - left has kite, right has none
      if (!right) {
        fillPolygon(ctx, [
          { x: 212, y: 70 },
          { x: 222, y: 84 },
          { x: 212, y: 98 },
          { x: 202, y: 84 }
        ], '#e63946');
        ctx.save();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(212, 98);
        ctx.quadraticCurveTo(200, 120, 215, 140);
        ctx.stroke();
        ctx.restore();
      }

      // Gulls at (82, 72) - left = 3 gulls, right = 2 gulls
      const gullCount = right ? 2 : 3;
      const gullCoords = [{x: 70, y: 70}, {x: 88, y: 62}, {x: 100, y: 80}];
      for (let i = 0; i < gullCount; i++) {
        ctx.save();
        ctx.strokeStyle = '#2b2d42';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const gx = gullCoords[i].x;
        const gy = gullCoords[i].y;
        ctx.moveTo(gx - 10, gy + 5);
        ctx.quadraticCurveTo(gx, gy - 6, gx + 10, gy + 5);
        ctx.stroke();
        ctx.restore();
      }

      // Distant hills / coastline silhouettes
      fillPolygon(ctx, [
        { x: 0, y: 220 },
        { x: 100, y: 180 },
        { x: 220, y: 200 },
        { x: 350, y: 170 },
        { x: 440, y: 190 },
        { x: 440, y: 220 }
      ], '#1d3557');

      fillPolygon(ctx, [
        { x: 0, y: 220 },
        { x: 150, y: 170 },
        { x: 300, y: 190 },
        { x: 440, y: 160 },
        { x: 440, y: 220 }
      ], '#457b9d');

      // Sea water
      const sea = ctx.createLinearGradient(0, 220, 0, 380);
      sea.addColorStop(0, '#1d3557');
      sea.addColorStop(1, '#457b9d');
      fillRect(ctx, 0, 220, 440, 160, sea);

      // Waves and ripples
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        let wy = 235 + i * 12;
        ctx.arc(40 + (i * 55) % 380, wy, 18, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();

      // Dock on left/bottom
      fillRect(ctx, 0, 320, 140, 60, '#8d5524');
      for (let i = 0; i < 4; i++) {
        fillRect(ctx, 30 + i * 35, 310, 12, 70, '#5c4033');
      }
      // Wooden planks detail on dock
      ctx.save();
      ctx.strokeStyle = '#5c4033';
      ctx.lineWidth = 2;
      for (let x = 10; x < 130; x += 25) {
        ctx.beginPath();
        ctx.moveTo(x, 320);
        ctx.lineTo(x, 380);
        ctx.stroke();
      }
      ctx.restore();

      // Buoy at (92, 304) - red/white vs green/white
      fillCircle(ctx, 92, 304, 12, right ? '#2a9d8f' : '#e63946');
      fillRect(ctx, 87, 296, 10, 5, '#fff');
      fillRect(ctx, 89, 288, 6, 8, '#333');

      // Sailboat center (hull ~250, 260)
      fillPolygon(ctx, [
        { x: 195, y: 280 },
        { x: 305, y: 280 },
        { x: 285, y: 315 },
        { x: 215, y: 315 }
      ], '#f4a261');
      // Mast
      fillRect(ctx, 248, 215, 4, 65, '#333');

      // Sail at (188, 186) - plain cream vs orange stripes
      fillPolygon(ctx, [
        { x: 252, y: 220 },
        { x: 310, y: 260 },
        { x: 252, y: 280 }
      ], '#fefae0');
      if (right) {
        ctx.save();
        ctx.fillStyle = '#e76f51';
        ctx.beginPath();
        ctx.moveTo(270, 238); ctx.lineTo(295, 255); ctx.lineTo(285, 262); ctx.lineTo(260, 245);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Boat flag at (262, 246) - red triangle vs blue square
      if (right) {
        fillRect(ctx, 252, 210, 14, 10, '#3a86ff');
      } else {
        fillPolygon(ctx, [
          { x: 252, y: 210 },
          { x: 268, y: 216 },
          { x: 252, y: 222 }
        ], '#e63946');
      }

      // Lighthouse right (348, 118)
      fillPolygon(ctx, [
        { x: 335, y: 320 },
        { x: 360, y: 320 },
        { x: 354, y: 140 },
        { x: 342, y: 140 }
      ], '#fff');
      // Lighthouse stripes: red/white vs teal/white
      const stripeCol = right ? '#2a9d8f' : '#e63946';
      fillRect(ctx, 343, 165, 14, 25, stripeCol);
      fillRect(ctx, 343, 225, 14, 25, stripeCol);
      fillRect(ctx, 343, 285, 14, 25, stripeCol);
      // Lighthouse top lamp
      fillRect(ctx, 338, 125, 20, 15, '#333');
      fillCircle(ctx, 348, 118, 10, '#ffd166');

      // Jumping fish at (382, 322) - present vs absent
      if (!right) {
        ctx.save();
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.ellipse(382, 322, 14, 7, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        // Tail
        fillPolygon(ctx, [
          { x: 370, y: 310 },
          { x: 365, y: 315 },
          { x: 375, y: 320 }
        ], '#ffb703');
        ctx.restore();
      }

      // Additional background details (ripples, stars in dawn sky, distant buoys) -> ~80+ shapes
      for (let i = 0; i < 25; i++) {
        fillCircle(ctx, (i * 29) % 430 + 10, (i * 11) % 180 + 10, 2, 'rgba(255,255,255,0.7)');
      }
      for (let i = 0; i < 15; i++) {
        fillCircle(ctx, (i * 37) % 420 + 10, 340 + (i * 5) % 30, 3, '#f4a261');
      }
    }
  },

  // 3. Night Market
  {
    name: "Night Market",
    subtitle: "Lively lantern glow lights up the bustling evening bazaar.",
    diffs: [
      { x: 72, y: 60, r: 28, label: "Moon phase" },
      { x: 148, y: 142, r: 26, label: "Lantern color" },
      { x: 304, y: 132, r: 28, label: "Awning stripes" },
      { x: 222, y: 244, r: 26, label: "Resting cat" },
      { x: 362, y: 262, r: 26, label: "Counter jars" },
      { x: 102, y: 322, r: 28, label: "Stall sign" },
      { x: 394, y: 82, r: 26, label: "Light bulb" }
    ],
    draw(ctx, right, t) {
      // Night sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, 380);
      sky.addColorStop(0, '#0b090a');
      sky.addColorStop(1, '#161a1d');
      fillRect(ctx, 0, 0, 440, 380, sky);

      // Stars in sky
      const starPositions = [
        {x: 40, y: 30}, {x: 120, y: 50}, {x: 200, y: 40}, {x: 280, y: 60},
        {x: 350, y: 35}, {x: 420, y: 70}, {x: 90, y: 110}, {x: 250, y: 100},
        {x: 30, y: 150}, {x: 170, y: 130}, {x: 390, y: 120}
      ];
      starPositions.forEach(s => fillCircle(ctx, s.x, s.y, 2, '#fff'));

      // Moon at (72, 60) - crescent vs full
      if (right) {
        fillCircle(ctx, 72, 60, 20, '#f4f1de');
        fillCircle(ctx, 72, 60, 24, 'rgba(244, 241, 222, 0.2)');
      } else {
        fillCircle(ctx, 72, 60, 20, '#f4f1de');
        fillCircle(ctx, 78, 56, 18, '#0b090a'); // crescent cutout
        fillCircle(ctx, 72, 60, 24, 'rgba(244, 241, 222, 0.2)');
      }

      // String lights across top (bulb at 394, 82)
      ctx.save();
      ctx.strokeStyle = '#adb5bd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 80);
      ctx.quadraticCurveTo(220, 140, 440, 80);
      ctx.stroke();
      ctx.restore();

      const bulbX = [60, 130, 210, 290, 394];
      bulbX.forEach((bx, i) => {
        fillCircle(ctx, bx, 103 + (i === 4 ? -21 : 0), 5, '#333');
        const isTarget = (i === 4);
        const bulbCol = (isTarget && right) ? '#212529' : '#ffd166';
        fillCircle(ctx, bx, 110 + (i === 4 ? -21 : 0), 8, bulbCol);
      });

      // Street ground / pavement
      fillRect(ctx, 0, 300, 440, 80, '#212529');
      for (let i = 0; i < 12; i++) {
        fillRect(ctx, i * 40, 310, 35, 60, '#343a40');
      }

      // Stall 1 (Left)
      fillRect(ctx, 40, 180, 140, 120, '#4a4e69');
      // Awning 1
      fillPolygon(ctx, [
        { x: 30, y: 180 },
        { x: 190, y: 180 },
        { x: 170, y: 150 },
        { x: 50, y: 150 }
      ], '#e63946');
      // Awning stripes
      fillRect(ctx, 70, 150, 15, 30, '#f8f9fa');
      fillRect(ctx, 110, 150, 15, 30, '#f8f9fa');
      fillRect(ctx, 150, 150, 15, 30, '#f8f9fa');

      // Hanging lantern at (148, 142) - red vs gold
      fillRect(ctx, 146, 125, 4, 15, '#333');
      fillCircle(ctx, 148, 142, 14, right ? '#ffb703' : '#e63946');
      strokeCircle(ctx, 148, 142, 14, '#333', 2);

      // Stall sign at (102, 322) - star vs heart
      fillRoundedRect(ctx, 80, 210, 44, 26, 4, '#f8f9fa');
      if (right) {
        // Heart symbol
        ctx.save();
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.arc(97, 220, 5, Math.PI, 0, false);
        ctx.arc(107, 220, 5, Math.PI, 0, false);
        ctx.lineTo(102, 230);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        drawStar(ctx, 102, 223, 5, 8, 4, '#ffb703');
      }

      // Stall 2 (Right)
      fillRect(ctx, 260, 160, 150, 140, '#22223b');
      // Awning at (304, 132) - teal/cream vs purple/cream
      const awningCol1 = right ? '#7209b7' : '#2a9d8f';
      fillPolygon(ctx, [
        { x: 240, y: 160 },
        { x: 430, y: 160 },
        { x: 410, y: 125 },
        { x: 260, y: 125 }
      ], awningCol1);
      fillRect(ctx, 280, 125, 20, 35, '#f4f1de');
      fillRect(ctx, 330, 125, 20, 35, '#f4f1de');
      fillRect(ctx, 380, 125, 20, 35, '#f4f1de');

      // Cat at (222, 244) - present vs absent on crate
      fillRect(ctx, 205, 250, 35, 30, '#8d5524'); // crate
      if (!right) {
        // Cat body & head
        fillCircle(ctx, 222, 238, 12, '#adb5bd');
        fillCircle(ctx, 222, 230, 9, '#adb5bd');
        // Cat ears
        fillPolygon(ctx, [{x: 214, y: 222}, {x: 218, y: 214}, {x: 222, y: 222}], '#adb5bd');
        fillPolygon(ctx, [{x: 222, y: 222}, {x: 226, y: 214}, {x: 230, y: 222}], '#adb5bd');
      }

      // Jars on counter at (362, 262) - 3 jars vs 2 jars
      const jarCount = right ? 2 : 3;
      for (let i = 0; i < jarCount; i++) {
        fillRoundedRect(ctx, 340 + i * 22, 245, 16, 25, 4, '#e9d8a6');
        strokeRoundedRect(ctx, 340 + i * 22, 245, 16, 25, 4, '#bb3e03', 2);
      }

      // Additional background props (crates, sacks, glowing lanterns, market items) -> ~85 shapes
      for (let i = 0; i < 25; i++) {
        fillCircle(ctx, (i * 19) % 430 + 10, 310 + (i * 7) % 60, 3, '#495057');
      }
      for (let i = 0; i < 15; i++) {
        fillCircle(ctx, (i * 29) % 400 + 20, 180 + (i * 11) % 100, 2, '#ffb703');
      }
    }
  },

  // 4. Desert Observatory
  {
    name: "Desert Observatory",
    subtitle: "Stargazing under the vast, quiet desert night sky.",
    diffs: [
      { x: 92, y: 82, r: 28, label: "Planet ring" },
      { x: 322, y: 122, r: 28, label: "Telescope tube" },
      { x: 182, y: 204, r: 26, label: "Cactus flower" },
      { x: 384, y: 232, r: 28, label: "Sign arrow" },
      { x: 72, y: 312, r: 26, label: "Rock count" },
      { x: 252, y: 332, r: 26, label: "Lantern light" },
      { x: 408, y: 58, r: 28, label: "Star cluster" }
    ],
    draw(ctx, right, t) {
      // Twilight sky
      const sky = ctx.createLinearGradient(0, 0, 0, 280);
      sky.addColorStop(0, '#10002b');
      sky.addColorStop(0.5, '#3c096c');
      sky.addColorStop(1, '#ff70a6');
      fillRect(ctx, 0, 0, 440, 280, sky);

      // Planet at (92, 82) - ringed vs unringed
      fillCircle(ctx, 92, 82, 18, '#ffb703');
      if (!right) {
        ctx.save();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(92, 82, 32, 10, Math.PI / 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Star cluster at (408, 58) - 5 bright stars vs 3 stars
      const starCount = right ? 3 : 5;
      const starCoords = [
        {x: 400, y: 50}, {x: 418, y: 52}, {x: 408, y: 68},
        {x: 392, y: 64}, {x: 422, y: 72}
      ];
      for (let i = 0; i < starCount; i++) {
        drawStar(ctx, starCoords[i].x, starCoords[i].y, 4, 7, 3, '#fff');
      }

      // Desert dunes (layered silhouettes)
      const duneGrad = ctx.createLinearGradient(0, 260, 0, 380);
      duneGrad.addColorStop(0, '#f4a261');
      duneGrad.addColorStop(1, '#e76f51');
      fillRect(ctx, 0, 260, 440, 120, duneGrad);

      fillPolygon(ctx, [
        { x: 0, y: 280 },
        { x: 180, y: 220 },
        { x: 440, y: 270 },
        { x: 440, y: 380 },
        { x: 0, y: 380 }
      ], '#d4a373');

      fillPolygon(ctx, [
        { x: 0, y: 320 },
        { x: 260, y: 240 },
        { x: 440, y: 300 },
        { x: 440, y: 380 },
        { x: 0, y: 380 }
      ], '#bc6c25');

      // Observatory dome (center ~300, 220)
      fillCircle(ctx, 300, 220, 50, '#e9ecef');
      strokeCircle(ctx, 300, 220, 50, '#adb5bd', 3);
      fillRect(ctx, 290, 170, 20, 100, '#ced4da');
      // Dome slit
      fillRect(ctx, 295, 175, 10, 45, '#212529');

      // Telescope at (322, 122) - brass vs silver-blue tube
      ctx.save();
      ctx.translate(320, 180);
      ctx.rotate(-Math.PI / 5);
      const teleCol = right ? '#457b9d' : '#dda15e';
      fillRect(ctx, -10, -40, 20, 70, teleCol);
      strokeRect(ctx, -10, -40, 20, 70, '#212529', 2);
      ctx.restore();

      // Cactus at (182, 204) - flower present vs absent
      fillRect(ctx, 178, 180, 12, 70, '#2d6a4f');
      // Cactus arms
      fillRect(ctx, 160, 200, 22, 10, '#2d6a4f');
      fillRect(ctx, 160, 185, 10, 20, '#2d6a4f');
      fillRect(ctx, 186, 215, 20, 10, '#2d6a4f');
      fillRect(ctx, 196, 200, 10, 20, '#2d6a4f');
      // Flower on cactus at (182, 204)
      if (!right) {
        fillCircle(ctx, 182, 196, 8, '#ff70a6');
        fillCircle(ctx, 182, 196, 3, '#ffd166');
      }

      // Wooden sign at (384, 232) - points left vs points right
      fillRect(ctx, 375, 220, 8, 60, '#8d5524');
      if (right) {
        // Point right
        fillPolygon(ctx, [
          { x: 365, y: 220 },
          { x: 395, y: 220 },
          { x: 405, y: 230 },
          { x: 395, y: 240 },
          { x: 365, y: 240 }
        ], '#dda15e');
      } else {
        // Point left
        fillPolygon(ctx, [
          { x: 405, y: 220 },
          { x: 375, y: 220 },
          { x: 365, y: 230 },
          { x: 375, y: 240 },
          { x: 405, y: 240 }
        ], '#dda15e');
      }

      // Rocks at (72, 312) - 3 rocks vs 2 rocks
      const rockCount = right ? 2 : 3;
      fillCircle(ctx, 65, 315, 16, '#6c757d');
      fillCircle(ctx, 85, 320, 12, '#495057');
      if (rockCount === 3) {
        fillCircle(ctx, 75, 298, 10, '#adb5bd');
      }

      // Small lantern at (252, 332) - lit warm vs unlit
      fillRect(ctx, 248, 320, 8, 25, '#333');
      fillRoundedRect(ctx, 242, 305, 20, 18, 4, right ? '#6c757d' : '#ffd166');

      // Additional background details (pebbles, sand ripples, small cacti) -> ~80 shapes
      for (let i = 0; i < 30; i++) {
        fillCircle(ctx, (i * 17) % 430 + 5, 330 + (i * 11) % 45, 3, '#d4a373');
      }
      for (let i = 0; i < 15; i++) {
        fillCircle(ctx, (i * 29) % 400 + 15, (i * 13) % 120 + 20, 2, '#fff');
      }
    }
  },

  // 5. Snow Cabin
  {
    name: "Snow Cabin",
    subtitle: "A warm retreat tucked away in the snowy winter woods.",
    diffs: [
      { x: 86, y: 66, r: 28, label: "Aurora color" },
      { x: 304, y: 142, r: 28, label: "Roof icicles" },
      { x: 202, y: 234, r: 26, label: "Door wreath" },
      { x: 118, y: 312, r: 26, label: "Snowman scarf" },
      { x: 372, y: 318, r: 28, label: "Tree ornaments" },
      { x: 414, y: 196, r: 26, label: "Side window" },
      { x: 52, y: 214, r: 26, label: "Snow rabbit" }
    ],
    draw(ctx, right, t) {
      // Night winter sky
      const sky = ctx.createLinearGradient(0, 0, 0, 380);
      sky.addColorStop(0, '#03071e');
      sky.addColorStop(1, '#370617');
      fillRect(ctx, 0, 0, 440, 380, sky);

      // Aurora band at (86, 66) - green vs violet
      ctx.save();
      ctx.strokeStyle = right ? 'rgba(157, 78, 221, 0.6)' : 'rgba(82, 183, 136, 0.7)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, 80);
      ctx.bezierCurveTo(120, 40, 280, 100, 410, 50);
      ctx.stroke();
      ctx.restore();

      // Distant pine trees silhouette
      for (let i = 0; i < 6; i++) {
        drawTree(ctx, 40 + i * 70, 260, 0.8, '#1d3557', '#333');
      }

      // Snow ground
      const snowGrad = ctx.createLinearGradient(0, 260, 0, 380);
      snowGrad.addColorStop(0, '#caf0f8');
      snowGrad.addColorStop(1, '#90e0ef');
      fillRect(ctx, 0, 260, 440, 120, snowGrad);

      // Cabin building shadow & walls
      fillRect(ctx, 215, 175, 150, 100, 'rgba(0,0,0,0.2)');
      fillRoundedRect(ctx, 220, 180, 140, 90, 6, '#6f4e37');
      strokeRoundedRect(ctx, 220, 180, 140, 90, 6, '#381d0a', 3);

      // Cabin roof with snow
      fillPolygon(ctx, [
        { x: 200, y: 185 },
        { x: 290, y: 120 },
        { x: 380, y: 185 }
      ], '#f8f9fa');

      // Roof icicles at (304, 142) - 5 icicles vs 2 icicles
      const icicleCount = right ? 2 : 5;
      const icicleX = [290, 305, 320, 335, 350];
      for (let i = 0; i < icicleCount; i++) {
        fillPolygon(ctx, [
          { x: icicleX[i], y: 182 },
          { x: icicleX[i] + 8, y: 182 },
          { x: icicleX[i] + 4, y: 202 }
        ], '#fff');
      }

      // Cabin door at (202, 234) with wreath
      fillRect(ctx, 270, 210, 35, 60, '#3a2618');
      fillCircle(ctx, 287, 245, 3, '#ffd166');
      if (!right) {
        // Wreath
        strokeCircle(ctx, 287, 230, 8, '#2d6a4f', 4);
        fillCircle(ctx, 287, 224, 3, '#e63946');
      }

      // Cabin side window at (414, 196) - lit warm vs dark
      fillRoundedRect(ctx, 310, 195, 30, 30, 4, right ? '#212529' : '#ffd166');
      strokeRoundedRect(ctx, 310, 195, 30, 30, 4, '#381d0a', 2);

      // Snowman at (118, 312) - scarf red vs teal
      fillCircle(ctx, 118, 330, 22, '#fff');
      fillCircle(ctx, 118, 300, 16, '#fff');
      fillCircle(ctx, 118, 276, 12, '#fff');
      // Scarf color
      fillRect(ctx, 108, 286, 20, 6, right ? '#2a9d8f' : '#e63946');
      fillRect(ctx, 120, 290, 6, 15, right ? '#2a9d8f' : '#e63946');
      // Eyes & buttons
      fillCircle(ctx, 114, 274, 2, '#333');
      fillCircle(ctx, 122, 274, 2, '#333');

      // Pine tree right (372, 318) - 6 round ornaments vs 3 ornaments
      drawTree(ctx, 370, 330, 1.5, '#1b4332', '#523a28');
      const ornamentCount = right ? 3 : 6;
      const ornCoords = [
        {x: 355, y: 300}, {x: 385, y: 290}, {x: 370, y: 270},
        {x: 360, y: 320}, {x: 380, y: 315}, {x: 370, y: 250}
      ];
      for (let i = 0; i < ornamentCount; i++) {
        fillCircle(ctx, ornCoords[i].x, ornCoords[i].y, 5, '#ffb703');
      }

      // Rabbit in snow at (52, 214) - present vs absent
      if (!right) {
        fillCircle(ctx, 52, 332, 10, '#fff');
        fillCircle(ctx, 52, 320, 7, '#fff');
        // Ears
        fillRect(ctx, 48, 305, 3, 10, '#fff');
        fillRect(ctx, 54, 305, 3, 10, '#fff');
      }

      // Additional background details (snowflakes, snow drifts) -> ~80 shapes
      for (let i = 0; i < 30; i++) {
        fillCircle(ctx, (i * 17) % 430 + 10, (i * 11) % 200 + 10, 2, 'rgba(255,255,255,0.8)');
      }
      for (let i = 0; i < 15; i++) {
        fillCircle(ctx, (i * 31) % 420 + 10, 300 + (i * 5) % 60, 4, '#ade8f4');
      }
    }
  },

  // 6. Coral Reef
  {
    name: "Coral Reef",
    subtitle: "A vibrant underwater oasis teeming with colorful marine life.",
    diffs: [
      { x: 92, y: 92, r: 28, label: "Sea turtle" },
      { x: 322, y: 84, r: 28, label: "Bubble count" },
      { x: 184, y: 182, r: 30, label: "Fish stripes" },
      { x: 382, y: 202, r: 26, label: "Seahorse" },
      { x: 112, y: 304, r: 28, label: "Starfish color" },
      { x: 262, y: 334, r: 28, label: "Clam pearl" },
      { x: 414, y: 302, r: 28, label: "Coral branches" }
    ],
    draw(ctx, right, t) {
      // Underwater gradient background
      const bg = ctx.createLinearGradient(0, 0, 0, 380);
      bg.addColorStop(0, '#0077b6');
      bg.addColorStop(1, '#03045e');
      fillRect(ctx, 0, 0, 440, 380, bg);

      // Sandy floor
      const sand = ctx.createLinearGradient(0, 300, 0, 380);
      sand.addColorStop(0, '#e9d8a6');
      sand.addColorStop(1, '#ca6702');
      fillRect(ctx, 0, 300, 440, 80, sand);

      // Seaweed and background corals
      for (let i = 0; i < 8; i++) {
        fillRect(ctx, 30 + i * 55, 240 + (i % 3) * 15, 6, 80, '#2d6a4f');
      }

      // Bubbles column at (322, 84) - 6 bubbles vs 3 bubbles
      const bubbleCount = right ? 3 : 6;
      for (let i = 0; i < bubbleCount; i++) {
        strokeCircle(ctx, 322 + (i % 2) * 6, 300 - i * 40, 6 + i, 'rgba(255,255,255,0.6)', 1.5);
      }

      // Sea turtle at (92, 92) - present vs absent
      if (!right) {
        fillCircle(ctx, 92, 92, 16, '#2d6a4f'); // shell
        // Flippers
        fillPolygon(ctx, [{x: 75, y: 82}, {x: 65, y: 70}, {x: 82, y: 80}], '#1b4332');
        fillPolygon(ctx, [{x: 109, y: 82}, {x: 119, y: 70}, {x: 102, y: 80}], '#1b4332');
        fillCircle(ctx, 92, 74, 8, '#52b788'); // head
      }

      // Big fish center (184, 182) - stripes orange vs violet
      fillPolygon(ctx, [
        { x: 140, y: 182 },
        { x: 200, y: 152 },
        { x: 210, y: 182 },
        { x: 200, y: 212 }
      ], '#4ea8de');
      // Tail
      fillPolygon(ctx, [
        { x: 210, y: 182 },
        { x: 230, y: 162 },
        { x: 230, y: 202 }
      ], '#4ea8de');
      // Stripes: orange vs violet
      const stripeCol = right ? '#7209b7' : '#f77f00';
      fillRect(ctx, 170, 162, 10, 40, stripeCol);

      // Seahorse at (382, 202) - present vs absent
      if (!right) {
        ctx.save();
        ctx.fillStyle = '#ff70a6';
        ctx.beginPath();
        ctx.arc(382, 202, 12, 0, Math.PI * 1.5);
        ctx.lineTo(382, 220);
        ctx.arc(378, 222, 6, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Starfish at (112, 304) - orange vs pink
      const starCol = right ? '#ff70a6' : '#f77f00';
      drawStar(ctx, 112, 310, 5, 16, 8, starCol);

      // Clam at (262, 334) - open with pearl vs pearl absent
      fillRoundedRect(ctx, 240, 320, 44, 25, 12, '#adb5bd');
      strokeRoundedRect(ctx, 240, 320, 44, 25, 12, '#495057', 2);
      // Pearl: left = present, right = absent
      if (!right) {
        fillCircle(ctx, 262, 332, 8, '#f8f9fa');
      }

      // Coral right (414, 302) - 4 branches vs 3 branches
      const branchCount = right ? 3 : 4;
      ctx.save();
      ctx.fillStyle = '#ffb703';
      for (let i = 0; i < branchCount; i++) {
        fillRect(ctx, 390 + i * 12, 260, 8, 45, '#e76f51');
      }
      ctx.restore();

      // Additional background seaweed and small fish/shells -> ~80 shapes
      for (let i = 0; i < 30; i++) {
        fillCircle(ctx, (i * 17) % 430 + 10, (i * 13) % 150 + 210, 3, '#90e0ef');
      }
      for (let i = 0; i < 15; i++) {
        fillCircle(ctx, (i * 29) % 400 + 20, 330 + (i * 7) % 40, 4, '#f77f00');
      }
    }
  }
];
