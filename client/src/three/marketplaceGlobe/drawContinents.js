const MAP_WIDTH = 1440;
const MAP_HEIGHT = 720;

const toXY = (lon, lat) => [(lon + 180) * 4, (90 - lat) * 4];

/**
 * Stylized continent ellipses used immediately for instant frame-1 rendering
 * and clean offline resilience.
 */
const CONTINENT_ELLIPSES = [
  // North America & Greenland
  [-100, 48, 30, 18],
  [-105, 63, 38, 10],
  [-90, 20, 12, 9],
  [-42, 72, 14, 9],
  // South America
  [-62, -8, 16, 16],
  [-67, -35, 7, 18],
  // Europe & UK
  [15, 50, 20, 11],
  [-2, 54, 4.5, 5],
  // Africa & Madagascar
  [18, 8, 17, 26],
  [5, 18, 20, 14],
  [47, -19, 3.5, 7.5],
  // Asia, India, SE Asia, Japan
  [90, 52, 52, 20],
  [78, 22, 9, 14],
  [105, 28, 18, 14],
  [115, -2, 18, 6],
  [138, 36, 4.5, 8],
  // Australia
  [134, -25, 19, 11],
];

/**
 * Draw stylized continents onto the globe equirectangular canvas.
 */
export function drawStylizedContinents(ctx) {
  for (const [lon, lat, w, h] of CONTINENT_ELLIPSES) {
    const [x, y] = toXY(lon, lat);
    ctx.beginPath();
    ctx.ellipse(x, y, w * 4, h * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Paint the ocean/land canvas texture AND compute 3D dot coordinates sitting strictly on continents.
 */
export function paintGlobeTextureAndDots(ctx, radius) {
  // Pass 1: black/white land mask to sample dot coordinates strictly on land
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  ctx.fillStyle = '#fff';
  drawStylizedContinents(ctx);

  const pixels = ctx.getImageData(0, 0, MAP_WIDTH, MAP_HEIGHT).data;
  const dotPositions = [];

  for (let lat = -56; lat <= 82; lat += 2.0) {
    const count = Math.floor((Math.cos((lat * Math.PI) / 180) * 360) / 2.0);
    for (let i = 0; i < count; i++) {
      const lon = -180 + (i * 360) / count;
      const px = Math.floor((lon + 180) * 4) % MAP_WIDTH;
      const py = Math.floor((90 - lat) * 4);
      if (pixels[(py * MAP_WIDTH + px) * 4] > 128) {
        const phi = (lat * Math.PI) / 180;
        const lambda = (lon * Math.PI) / 180;
        const r = radius + 0.025;
        dotPositions.push(
          r * Math.cos(phi) * Math.cos(lambda),
          r * Math.sin(phi),
          -r * Math.cos(phi) * Math.sin(lambda)
        );
      }
    }
  }

  // Pass 2: final rich night-ocean and cyan continent colors
  ctx.fillStyle = '#06172c';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  ctx.fillStyle = '#125f96';
  drawStylizedContinents(ctx);

  return dotPositions;
}

export { MAP_WIDTH, MAP_HEIGHT };
