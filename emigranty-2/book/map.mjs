// Условная карта маршрута: контуры упрощены, проекция Меркатора.

const W = 1100;
const LON0 = -100;
const LON1 = 32;
const LAT0 = 24;
const LAT1 = 67;

const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const K = W / (((LON1 - LON0) * Math.PI) / 180);
const H = Math.round((merc(LAT1) - merc(LAT0)) * K);

const px = (lon) => ((lon - LON0) / (LON1 - LON0)) * W;
const py = (lat) => (merc(LAT1) - merc(lat)) * K;
const pt = ([lon, lat]) => `${px(lon).toFixed(1)},${py(lat).toFixed(1)}`;
const poly = (points, cls = 'map-land') => `<polygon class="${cls}" points="${points.map(pt).join(' ')}"/>`;

const northAmerica = [
  [-110, 72], [-95, 72], [-92, 63], [-94, 59], [-90, 57], [-82, 55], [-79, 52], [-79, 56], [-77, 60], [-78, 62],
  [-71, 61], [-65, 60], [-62, 57.5], [-60, 55.5], [-56, 53.2], [-57, 51.6], [-60, 50.3], [-66, 50.2], [-71, 47],
  [-68, 49.2], [-65, 49], [-65, 47.8], [-61, 46.4], [-60, 46], [-61, 45.3], [-64, 44.5], [-66, 43.5], [-64.5, 45.3],
  [-67, 45], [-70, 43.7], [-70.6, 42.6], [-70, 41.8], [-71.5, 41.4], [-73.5, 41], [-74, 40.6], [-74, 39.7],
  [-75, 38.6], [-76, 37.2], [-75.6, 35.6], [-76.6, 34.7], [-78, 33.9], [-80.9, 32], [-81.3, 30.3], [-80, 26.8],
  [-81, 25.1], [-82.8, 28], [-84, 30], [-86, 30.4], [-89, 30.2], [-90, 29.2], [-94, 29.4], [-97, 27.6],
  [-97.5, 24], [-110, 22],
];
const newfoundland = [[-59.3, 47.6], [-55.5, 46.9], [-53, 46.7], [-52.7, 47.6], [-53.6, 48.6], [-55.6, 49.4], [-55.6, 51.6], [-57.6, 50.6], [-58.5, 49], [-59.3, 47.6]];
const greenland = [[-55, 72], [-53.5, 66.5], [-50, 62.5], [-44, 60], [-42, 61.5], [-40, 64], [-36, 66], [-26, 68.5], [-22, 72]];
const iceland = [[-22.5, 63.8], [-24.3, 65.5], [-22, 66.4], [-16, 66.5], [-13.5, 65], [-18.5, 63.4]];
const ireland = [[-10, 51.6], [-6.2, 52.2], [-6, 54], [-7.6, 55.3], [-10, 54.2], [-9.4, 53.1], [-10.3, 52]];
const britain = [
  [-5.6, 50.1], [-3, 50.6], [1.3, 51.1], [1.7, 52.7], [0.3, 52.9], [-0.2, 54.2], [-1.7, 55.6], [-2.2, 56.2],
  [-1.8, 57.6], [-4, 57.6], [-3.1, 58.6], [-5, 58.6], [-5.8, 57], [-5.6, 55.4], [-4.9, 54.7], [-3.2, 54],
  [-4.6, 53.3], [-4.1, 52.4], [-5.2, 51.8], [-3, 51.4],
];
const scandinavia = [
  [11.2, 59], [10.6, 59.7], [8.5, 58.1], [6, 58.1], [5, 59.5], [4.9, 61.8], [8, 63.4], [11, 64.6], [13, 66.5],
  [15, 68.5], [32, 68.5], [32, 61], [28, 60.5], [23, 59.9], [21.4, 60.7], [21.4, 63], [25.4, 65], [22, 65.6],
  [21, 64.6], [18.4, 62.8], [17.2, 61.2], [17.4, 60.6], [19, 59.8], [18, 59], [16.6, 58], [16.4, 56.7],
  [15.8, 56.1], [14.8, 56.1], [14.2, 55.6], [14.2, 55.4], [12.9, 55.4], [12.9, 56], [12, 57.5], [11.3, 58.4],
];
const europe = [
  [-9.3, 43.2], [-8, 43.7], [-2, 43.4], [-1.2, 46], [-2.5, 47.4], [-4.7, 48.4], [-1.5, 48.7], [-1.9, 49.7],
  [0.2, 49.5], [1.6, 50.9], [4, 51.5], [4.8, 52.9], [8.6, 53.9], [8.6, 54.9], [8.1, 55.5], [8.2, 56.8],
  [10.5, 57.7], [10.3, 56.3], [10.9, 56.4], [9.8, 54.9], [11, 54.2], [14.2, 53.9], [18.5, 54.8], [21, 55.3],
  [21, 57], [24.3, 57], [23.4, 59], [28, 59.5], [32, 60], [32, 40], [26.5, 40.3], [23, 40.5], [22.5, 37],
  [20, 39.5], [19, 42], [13.6, 45.6], [12.3, 45], [14, 42.4], [18.4, 40], [16.5, 38], [15.6, 40], [11, 42.5],
  [9.5, 44.2], [7.5, 43.7], [3, 43.2], [3.2, 42], [0, 39.5], [-0.7, 37.6], [-5.5, 36], [-9, 37], [-8.8, 41],
];
const africa = [[-16, 22], [-13, 27.8], [-9.8, 31.5], [-9.6, 33.5], [-5.8, 35.8], [-2, 35.1], [10, 37.3], [11, 33.5], [19, 30.5], [32, 31.2], [32, 22]];
const zealand = [[11, 55.2], [12.5, 55.6], [12.2, 56.1], [11.1, 55.7]];

const lakes = [
  [[-92, 46.7], [-89.6, 48], [-86.5, 48.8], [-84.8, 47], [-84.5, 46.5], [-87, 46.5], [-89.8, 46.8]],
  [[-87.8, 42], [-87.9, 43.8], [-86.4, 45.8], [-84.8, 45.9], [-86.3, 44], [-86.3, 42.2], [-87.1, 41.7]],
  [[-84.6, 45.8], [-82, 46], [-80, 45.2], [-81.7, 44.5], [-81.7, 43], [-83.6, 43.6], [-83.3, 45]],
  [[-83.3, 41.7], [-80.5, 42.6], [-79, 42.9], [-81.5, 41.5]],
  [[-79.8, 43.3], [-76.4, 44.1], [-76.4, 43.5], [-79, 43.2]],
];

// Плавная линия через точки (Catmull–Rom → Безье)
function smooth(points) {
  const p = points.map(([lon, lat]) => [px(lon), py(lat)]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const sea = [
  [14.86, 56.17], [14.6, 55.25], [13.2, 55.15], [12.65, 55.75], [11.8, 57], [10.2, 57.95], [7.5, 57.6], [3, 57.9],
  [-2, 59.4], [-8, 59.2], [-20, 56.5], [-33, 52], [-45, 46.5], [-55, 42.5], [-65, 40.4], [-73.8, 40.45],
];
const inland = [[-74, 40.75], [-73.8, 42.7], [-78.8, 42.9], [-83, 42.3], [-87.6, 41.9], [-91.2, 43], [-92.8, 45.35]];

function marker(lon, lat, label, dx = 8, dy = -8, anchor = 'start') {
  const x = px(lon);
  const y = py(lat);
  return `<circle class="map-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><text class="map-label" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}">${label}</text>`;
}

function graticule() {
  let out = '';
  for (let lon = -90; lon <= 30; lon += 15) out += `<line x1="${px(lon).toFixed(1)}" y1="0" x2="${px(lon).toFixed(1)}" y2="${H}"/>`;
  for (let lat = 30; lat <= 60; lat += 10) out += `<line x1="0" y1="${py(lat).toFixed(1)}" x2="${W}" y2="${py(lat).toFixed(1)}"/>`;
  return `<g class="map-grid">${out}</g>`;
}

// Врезка: юг Швеции крупно
function inset() {
  const box = { x: 762, y: H - 232, w: 322, h: 214 };
  const lon0 = 13.1;
  const lon1 = 17.6;
  const k = box.w / (((lon1 - lon0) * Math.PI) / 180);
  const lat1 = 57.2;
  const ix = (lon) => box.x + ((lon - lon0) / (lon1 - lon0)) * box.w;
  const iy = (lat) => box.y + (merc(lat1) - merc(lat)) * k;
  const ipt = ([lon, lat]) => `${ix(lon).toFixed(1)},${iy(lat).toFixed(1)}`;
  const land = [
    [13, 57.4], [16.75, 57.4], [16.5, 57], [16.4, 56.6], [16.05, 56.2], [15.85, 56.08], [15.55, 56.16],
    [15.1, 56.14], [14.86, 56.17], [14.7, 56.02], [14.35, 55.98], [14.2, 55.75], [14.2, 55.4], [13, 55.35],
  ];
  const oland = [[16.4, 56.2], [16.55, 56.3], [16.75, 56.8], [17.1, 57.35], [16.9, 57.32], [16.45, 56.65]];
  const L = [15.5, 56.64];
  const Kh = [14.86, 56.17];
  const dot = ([lon, lat], r = 5) => `<circle class="map-dot" cx="${ix(lon).toFixed(1)}" cy="${iy(lat).toFixed(1)}" r="${r}"/>`;
  const label = ([lon, lat], text, dx, dy, anchor = 'start', cls = 'map-label') =>
    `<text class="${cls}" x="${(ix(lon) + dx).toFixed(1)}" y="${(iy(lat) + dy).toFixed(1)}" text-anchor="${anchor}">${text}</text>`;
  return `
<g class="map-inset">
  <clipPath id="insetClip"><rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="10"/></clipPath>
  <rect class="map-sea" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="10"/>
  <g clip-path="url(#insetClip)">
    <polygon class="map-land" points="${land.map(ipt).join(' ')}"/>
    <polygon class="map-land" points="${oland.map(ipt).join(' ')}"/>
    <path class="map-inland" d="M${ipt(L)} Q${ipt([15.5, 56.3])} ${ipt(Kh)}"/>
  </g>
  <rect class="map-frame" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="10"/>
  ${dot(L)}${label(L, 'Юдер', 9, -6)}
  ${dot(Kh)}${label(Kh, 'Карлсхамн', -6, 24, 'end')}
  ${dot([14.81, 56.88], 3)}${label([14.81, 56.88], 'Векшё', 8, 4, 'start', 'map-small')}
  <text class="map-title" x="${box.x + 12}" y="${box.y + 22}">СМОЛАНД И БЛЕКИНГЕ</text>
</g>`;
}

export function routeMap() {
  const land = [northAmerica, newfoundland, greenland, iceland, ireland, britain, scandinavia, europe, africa, zealand]
    .map((p) => poly(p))
    .join('');
  const ship = (lon, lat) =>
    `<g class="map-ship" transform="translate(${px(lon).toFixed(1)} ${py(lat).toFixed(1)})"><path d="M-16 4h32l-6 9h-20z"/><path d="M-2 2v-24c8 4 13 12 14 22zM-4 2v-18c-6 4-9 10-10 16z"/></g>`;
  return `
<figure class="map-figure">
  <div class="map-scroll">
    <svg class="route-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Карта пути из Юдера через Карлсхамн в Нью-Йорк и далее в Миннесоту">
      <rect class="map-sea" x="0" y="0" width="${W}" height="${H}"/>
      ${graticule()}
      ${land}
      ${lakes.map((l) => poly(l, 'map-sea map-lake')).join('')}
      <path class="map-route" d="${smooth(sea)}"/>
      <path class="map-inland" d="${smooth(inland)}"/>
      ${ship(-28, 53.8)}
      <text class="map-ocean" x="${px(-40).toFixed(1)}" y="${py(36).toFixed(1)}" text-anchor="middle">АТЛАНТИЧЕСКИЙ ОКЕАН</text>
      <text class="map-small" x="${px(3.5).toFixed(1)}" y="${py(55.6).toFixed(1)}" text-anchor="middle">Северное море</text>
      ${marker(-73.9, 40.6, 'Нью-Йорк', 10, 18)}
      ${marker(-92.8, 45.35, 'Чисаго', -8, -12, 'middle')}
      <text class="map-small" x="${px(-91).toFixed(1)}" y="${py(49).toFixed(1)}" text-anchor="middle">Миннесота</text>
      ${marker(14.86, 56.17, 'Карлсхамн', 6, 30)}
      <rect class="map-frame" x="${px(13.4).toFixed(1)}" y="${py(57.3).toFixed(1)}" width="${(px(16.9) - px(13.4)).toFixed(1)}" height="${(py(55.7) - py(57.3)).toFixed(1)}"/>
      ${inset()}
    </svg>
  </div>
  <figcaption>Маршрут показан условно. Пунктир на западе — путь вглубь Америки из второго романа.</figcaption>
</figure>`;
}
