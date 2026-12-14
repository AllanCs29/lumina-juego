// Milo is drawn on a 26 × 30 grid. All scenes use the same feet anchor.
const width = 26;
const height = 30;
const frames = new Map();
const palette = {
  ink: '#26293b', dark: '#244851', teal: '#367774', mint: '#83b7a1',
  copper: '#b96241', brass: '#e5a553', gold: '#ffd879', lamp: '#fff2ad',
  glass: '#163c4b', glint: '#598990', red: '#ab3b3e', coral: '#f37760'
};

// The app icon and the moving sprite share this illustration.
export function paintMilo(rect, pose = 'idle', blink = false, stride = 0) {
  function pixel(color, x, y, w, h) { rect(x, y, w, h, palette[color]); }

  // Boots and articulated legs. Lift opposite boots during a step.
  for (const [x, lift] of [[8, stride > 0 ? 1 : 0], [16, stride < 0 ? 1 : 0]]) {
    pixel('ink', x + 1, 24 - lift, 4, 4);
    pixel('brass', x + 2, 25 - lift, 2, 2);
    pixel('ink', x, 27 - lift, 7, 3);
    pixel('teal', x + 1, 27 - lift, 4, 2);
    pixel('mint', x + 4, 27 - lift, 2, 1);
  }

  // A short enamel coat, with brass rivets and a single chest gauge.
  pixel('ink', 8, 16, 12, 10);
  pixel('ink', 6, 18, 16, 6);
  pixel('dark', 8, 18, 12, 7);
  pixel('teal', 9, 18, 10, 5);
  pixel('mint', 10, 19, 2, 3);
  pixel('ink', 14, 18, 5, 5);
  pixel('brass', 15, 19, 3, 3);
  pixel('lamp', 16, 19, 2, 1);
  pixel('brass', 10, 24, 9, 1);
  pixel('ink', 4, 19, 4, 5);
  pixel('copper', 5, 20, 2, 3);
  const hand = pose === 'ok' ? 16 : 20;
  pixel('ink', 20, hand, 4, 5);
  pixel('brass', 21, hand + 1, 2, 3);

  // Copper head and inset glass. The off-centre lamp faces the next floe.
  pixel('ink', 7, 5, 14, 12);
  pixel('ink', 5, 7, 18, 8);
  pixel('copper', 6, 8, 16, 7);
  pixel('brass', 7, 6, 13, 10);
  pixel('gold', 8, 6, 11, 1);
  pixel('ink', 8, 8, 14, 7);
  pixel('glass', 9, 9, 12, 5);
  pixel('glint', 9, 9, 4, 1);
  pixel('ink', 3, 9, 4, 6);
  pixel('teal', 4, 10, 2, 4);
  pixel('mint', 4, 10, 1, 2);
  for (const x of [11, 17]) {
    if (pose === 'ok') {
      pixel('gold', x, 11, 3, 1);
      pixel('gold', x, 12, 1, 1);
      pixel('gold', x + 2, 12, 1, 1);
    } else if (pose === 'miss') {
      pixel('gold', x, 12, 3, 1);
      pixel('gold', x + (x === 11 ? 0 : 2), 11, 1, 1);
    } else {
      pixel('gold', x, blink ? 12 : 10, 2, blink ? 1 : 3);
      if (!blink) pixel('lamp', x, 10, 1, 1);
    }
  }

  // Rail worker's cap and signal lamp.
  pixel('ink', 9, 2, 9, 4);
  pixel('ink', 7, 3, 14, 4);
  pixel('teal', 8, 4, 12, 2);
  pixel('mint', 10, 3, 6, 1);
  pixel('ink', 6, 6, 17, 2);
  pixel('teal', 7, 6, 12, 1);
  pixel('ink', 16, 0, 5, 5);
  pixel('copper', 17, 1, 3, 3);
  pixel('lamp', 18, 1, 2, 2);
  pixel('gold', 16, 5, 5, 1);

  // The scarf is readable in silhouette, including on the snow.
  const tail = stride ? 1 : 0;
  pixel('ink', 0, 16 - tail, 5, 3);
  pixel('red', 1, 16 - tail, 4, 2);
  pixel('ink', 3, 17 - tail, 7, 3);
  pixel('coral', 4, 17 - tail, 5, 1);
  pixel('red', 4, 18 - tail, 6, 1);
  pixel('ink', 7, 15, 13, 4);
  pixel('coral', 8, 16, 11, 1);
  pixel('red', 9, 17, 10, 1);
}

export function drawMilo(ctx, center, ground, pose = 'idle', tick = 17, facing = 1, stride = 0) {
  const blink = pose === 'idle' && tick % 79 < 3;
  const key = [pose, Number(blink), stride].join('/');
  let image = frames.get(key);
  if (!image) {
    image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    const pixels = image.getContext('2d');
    paintMilo((x,y,w,h,color) => {
      pixels.fillStyle = color;
      pixels.fillRect(x,y,w,h);
    }, pose, blink, stride);
    frames.set(key,image);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(center),Math.round(ground));
  ctx.scale(facing < 0 ? -1 : 1,1);
  ctx.drawImage(image,-width/2,-height);
  ctx.restore();
}
