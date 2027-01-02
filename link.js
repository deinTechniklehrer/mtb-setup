// Hinterbau-Modelle der Beispielräder. Drehpunkte aus Seitenfotos abgelesen (02.01.2027) und um wenige Millimeter
// so verschoben, dass Federweg und Dämpfermaß des Herstellers herauskommen. Näherung, keine Herstellerdaten.
// Maße in mm, Nullpunkt Tretlager, x nach vorn, y nach oben.
// M Kettenstrebe oder untere Umlenkung am Rahmen, H deren anderes Ende, K Sitzstrebe an der Wippe, R Wippe am Rahmen,
// P und Q Dämpferaugen (pb, qb: U Wippe, C Hinterbau, L unten, Z Zwischenhebel, F Rahmen), E/T/G Zusatzhebel, X Achse, fa Vorderachse.
// L (nur Eingelenker mit Umlenkung) Gelenk zwischen Zugstrebe K–L und Wippe L–R–P, sp 1 = Bremse an der Kettenstrebe, hq 1 = Dämpfermaß am Foto gemessen.
// hub Dämpferhub, id Umlenkrolle [x, y, r], w 1 = ein Drehpunkt auf dem Foto verdeckt, w 2 = ein Dämpferauge verdeckt, dm Dämpferlänge, wenn ein Bügel dazwischen sitzt.
const LINK = (() => {
  const D = {
    slash: { M: [37.1, 164.9], H: [-429.1, 8.8], K: [-36.8, 275.4], R: [21.3, 254.8], P: [61.3, 332.1], Q: [110.1, 115.4], X: [-429.1, 8.8], hub: 65.0, fa: [785.7, 38.0], id: [12.4, 116.8, 29], w: 0 },
    fuzz: { M: [-0.3, 37.8], H: [-372.2, -5.3], K: [-83.6, 253.4], R: [24.7, 242.8], P: [93.3, 252.2], Q: [-25.2, 64.2], X: [-454.0, 29.8], hub: 75.0, fa: [831.8, 29.8], w: 1 },
    rallon: { M: [14.2, 63.1], H: [-449.7, 17.3], K: [-26.5, 236.8], R: [52.4, 207.6], P: [99.8, 264.7], Q: [111.8, 62.6], X: [-449.7, 17.3], hub: 62.5, fa: [827.4, 43.7], w: 1 },
    rallondh: { M: [17.2, 62.3], H: [-439.8, 10.7], K: [-26.3, 228.5], R: [52.1, 203.3], P: [95.8, 262.0], Q: [113.0, 42.1], X: [-439.8, 10.7], hub: 75.0, fa: [818.1, 31.2], w: 1 },
    wild: { M: [-1.1, 68.7], H: [-446.8, 33.0], K: [-91.4, 290.9], R: [6.1, 271.9], P: [45.1, 325.3], Q: [63.3, 122.7], X: [-446.8, 33.0], hub: 65.0, fa: [829.3, 34.9], w: 1 },
    firebird: { M: [30.2, 77.1], H: [-29.9, 74.3], K: [22.5, 277.7], R: [45.8, 214.0], P: [96.6, 246.9], Q: [120.8, 44.0], X: [-430.2, 25.4], hub: 65.0, fa: [828.7, 24.5], w: 0 },
    glory: { M: [65.3, 66.3], H: [-39.5, 44.5], K: [-84.1, 302.3], R: [18.9, 246.3], P: [85.6, 290.6], Q: [65.3, 66.3], X: [-447.4, 20.2], hub: 75.0, fa: [848.1, 48.6], w: 0 },
    levo: { M: [7.1, 66.5], H: [-385.5, -3.5], K: [-78.5, 222.1], R: [29.1, 224.0], P: [-42.9, 231.8], Q: [195.4, 413.4], X: [-434.8, 11.7], hub: 55.0, fa: [817.7, 30.5], w: 1, dm: 210.0 },
    session: { M: [-39.4, 113.2], H: [-444.3, 25.8], K: [-50.8, 285.4], R: [47.3, 273.2], P: [108.6, 318.4], Q: [51.0, 75.2], X: [-444.3, 25.8], hub: 72.5, fa: [827.8, 24.8], id: [-13.8, 105.8, 20], w: 0 },
    demo: { M: [12.2, 64.1], H: [-390.8, -4.7], K: [-82.7, 246.2], R: [62.3, 221.0], P: [-48.3, 78.2], Q: [154.5, 171.7], E: [-82.7, 246.2], T: [-48.3, 78.2], G: [80.3, 70.4], X: [-437.2, 26.8], hub: 75.0, fa: [811.0, 45.5], pb: 'Z', w: 1 },
    enduro29: { M: [9.1, 53.0], H: [-391.9, 10.5], K: [-63.4, 238.1], R: [61.6, 223.8], P: [-39.3, 83.6], Q: [178.5, 184.4], E: [-34.7, 219.3], T: [-39.3, 83.6], G: [83.0, 66.4], X: [-441.2, 26.9], hub: 60.0, fa: [813.3, 28.7], pb: 'Z', w: 1, dm: 205.0 },
    tues: { M: [5.6, 45.2], H: [-347.6, -2.0], K: [58.1, 154.8], R: [166.1, 146.4], P: [50.7, 82.8], Q: [193.5, 285.8], X: [-438.8, 14.5], hub: 75.0, fa: [805.1, 33.5], w: 1 },
    rage: { M: [139.1, 57.5], H: [30.1, 42.5], K: [102.6, 233.6], R: [112.3, 314.1], P: [63.5, 320.6], Q: [58.0, 83.7], X: [-444.8, 11.7], hub: 75, fa: [827.4, 18.0], qb: 'L', w: 1 },
    tyee: { M: [97.9, 52.1], H: [25.8, 40.2], K: [89.7, 212.4], R: [84.8, 291.4], P: [30.9, 280.7], Q: [46.3, 76.2], X: [-429.5, 20.4], hub: 55.0, fa: [789.8, 24.8], qb: 'L', w: 0 },
    capra: { M: [-3.3, 58.8], H: [-362.1, -2.2], K: [-24.7, 182.6], R: [54.8, 160.3], P: [-15.4, 219.7], Q: [248.5, 340.0], X: [-437.3, 24.8], hub: 65.0, fa: [811.3, 34.8], pb: 'C', w: 1, dm: 230.0 },
    madonna: { M: [-20.8, 78.1], H: [-395.0, 26.3], K: [-98.7, 247.7], R: [11.2, 244.7], P: [74.5, 294.3], Q: [36.4, 92.8], X: [-443.7, 33.4], hub: 65, fa: [792.8, 42.4], w: 0 },
    stevo: { M: [-20.5, 74.6], H: [-396.7, 26.9], K: [-74.6, 223.4], R: [20.7, 212.2], P: [-49.5, 218.8], Q: [181.8, 400.3], X: [-435.9, 42.8], hub: 55.0, fa: [807.6, 42.8], w: 0, dm: 210.0 },
    define170: { M: [-0.0, 42.4], H: [-380.6, -28.0], K: [-101.2, 264.4], R: [10.6, 245.5], P: [78.6, 278.1], Q: [49.1, 53.1], X: [-437.7, 15.4], hub: 70.0, fa: [817.5, 31.7], w: 0 },
    define150: { M: [-3.6, 43.4], H: [-377.0, -7.2], K: [-102.2, 261.3], R: [6.5, 240.4], P: [72.2, 273.4], Q: [55.0, 70.9], X: [-438.4, 37.1], hub: 62.5, fa: [779.2, 40.7], w: 0 },
    bullit: { M: [-0.9, 62.9], H: [-401.4, 17.9], K: [-96.9, 231.7], R: [7.2, 209.8], P: [43.1, 286.2], Q: [93.5, 88.4], X: [-442.8, 12.6], hub: 65.0, fa: [814.5, 27.0], w: 1 },
    vala: { M: [-2.3, 46.4], H: [-397.9, 19.4], K: [-82.3, 240.2], R: [9.2, 225.5], P: [46.4, 285.8], Q: [67.6, 83.0], X: [-439.8, 12.2], hub: 60.0, fa: [809.0, 31.4], w: 1 },
    reigne: { M: [39.8, 81.0], H: [-69.0, 59.7], K: [-114.4, 256.0], R: [-9.6, 214.7], P: [61.7, 282.1], Q: [39.8, 81.0], X: [-449.9, 8.2], hub: 65.0, fa: [819.1, 48.1], w: 0 },
    rail: { M: [3.6, 62.1], H: [-445.4, 22.9], K: [-95.2, 264.7], R: [-1.3, 239.4], P: [47.6, 292.2], Q: [64.1, 88.9], X: [-445.4, 22.9], hub: 65.0, fa: [781.7, 42.3], w: 1 },
    shuttle: { M: [11.0, 82.1], H: [-47.7, 79.3], K: [-23.6, 305.5], R: [9.1, 228.6], P: [51.3, 280.2], Q: [119.7, 86.7], X: [-440.2, 26.1], hub: 65.0, fa: [830.9, 29.7], w: 0 },
    switchblade: { M: [18.7, 77.6], H: [-26.4, 76.6], K: [1.9, 269.6], R: [24.4, 209.3], P: [75.6, 234.6], Q: [82.8, 51.5], X: [-427.8, 31.7], hub: 55.0, fa: [795.8, 33.5], w: 0 },
    trancex: { M: [82.9, 64.5], H: [-38.8, 55.5], K: [-50.8, 241.8], R: [35.1, 205.4], P: [96.8, 250.6], Q: [82.9, 64.5], X: [-438.1, 40.9], hub: 52.5, fa: [815.7, 51.2], w: 1 },
    fuelex: { M: [5.3, 73.4], H: [-431.4, 37.1], K: [-8.0, 255.5], R: [63.0, 234.2], P: [114.1, 272.5], Q: [95.3, 89.9], X: [-431.4, 37.1], hub: 55.0, fa: [768.2, 35.4], w: 0 },
    sj15: { M: [6.4, 74.4], H: [-394.5, 29.6], K: [-54.9, 233.2], R: [38.4, 223.0], P: [-31.1, 228.1], Q: [191.5, 419.3], X: [-429.8, 43.8], hub: 55.0, fa: [820.5, 44.8], w: 1, dm: 210.0 },
    reign: { M: [74.1, 57.7], H: [-36.4, 41.0], K: [-45.4, 246.9], R: [37.1, 218.4], P: [94.1, 262.7], Q: [74.1, 57.7], X: [-444.4, 23.4], hub: 62.5, fa: [816.7, 43.4], w: 1 },
    occam: { M: [2.7, 81.1], H: [-436.4, 37.4], K: [-78.2, 270.9], R: [17.6, 257.3], P: [-42.9, 277.2], Q: [178.0, 394.5], X: [-436.4, 37.4], hub: 55.0, fa: [832.6, 41.1], w: 0, dm: 210.0 },
    phoenix: { M: [29.3, 72.8], H: [-43.9, 66.3], R: [32.8, 173.1], K: [14.6, 208.1], P: [-10.3, 191.9], Q: [214.7, 300.9], X: [-441.8, 33], hub: 70, fa: [843, 33], w: 0, cv: 1, gz: [36, 16] },
    yalla: { M: [-16.4, 74.7], H: [-398.0, 24.0], K: [-73.4, 235.3], R: [33.7, 229.4], P: [94.6, 277.0], Q: [47.8, 58.2], X: [-449.0, 29.6], hub: 75, fa: [851.1, 29.6], w: 0 },
    madonnar: { M: [-20.4, 72.5], H: [-399.1, 21.9], K: [-95.0, 242.6], R: [16.6, 233.0], P: [82.1, 290.9], Q: [44.2, 91.5], X: [-449.3, 25.4], hub: 65, fa: [834.7, 25.4], hq: 1, w: 0 },
    jibblt: { M: [-20.0, 68.5], H: [-392.6, 24.3], K: [-94.1, 239.8], R: [6.8, 229.2], P: [65.3, 282.4], Q: [37.0, 101.0], X: [-444.0, 29.3], hub: 55, fa: [784.0, 29.3], hq: 1, w: 0 },
    coal: { M: [29.0, 67.1], K: [-106.0, 229.5], L: [-57.4, 258.0], R: [13.4, 220.0], P: [49.3, 268.9], Q: [108.3, 93.2], X: [-438.0, 2.5], hub: 55, fa: [859.0, 2.5], w: 0 },
    glen: { M: [32.4, 64.8], K: [-92.9, 236.3], L: [-39.6, 266.9], R: [17.6, 217.4], P: [54.4, 268.2], Q: [111.4, 92.4], X: [-437.7, 15.0], hub: 55, fa: [848.3, 15.0], w: 0 },
    tarvo: { M: [20.4, 64.5], H: [-437.1, 27.4], K: [-41.2, 280.6], R: [5.1, 217.0], P: [36.5, 275.6], Q: [112.5, 86.8], X: [-437.1, 27.4], hub: 65, fa: [830.9, 27.4], sp: 1, w: 0 },
    asco: { M: [29.3, 67.2], H: [-429.2, 39.2], K: [-32.3, 287.6], R: [16.1, 219.9], P: [53.6, 286.6], Q: [123.4, 89.1], X: [-429.2, 39.2], hub: 55, fa: [784.8, 39.2], sp: 1, w: 2 },
    rootmiller: { M: [0.0, 38.1], H: [-371.6, 1.9], K: [-66.9, 261.1], R: [37.2, 251.5], P: [83.9, 292.4], Q: [77.8, 86.7], X: [-440.8, 33.0], hub: 55, fa: [796.2, 33.0], hq: 1, w: 0 },
    v10: { M: [3.5, 46.7], H: [-63.5, 4.7], K: [41.2, 200.8], R: [19.2, 317.6], P: [-51.1, 109.9], Q: [166.5, 227.5], X: [-450.0, -2.5], hub: 75, fa: [825.0, 16.5], pb: 'L', w: 1 },
    nomad: { M: [13.0, 40.5], H: [-50.0, 6.1], K: [57.8, 211.2], R: [25.9, 317.4], P: [-20.7, 107.2], Q: [199.3, 172.7], X: [-439.9, 11.0], hub: 65, fa: [799.1, 30.0], pb: 'L', w: 2 },
    hightower: { M: [21.1, 39.7], H: [-47.2, 7.7], K: [69.7, 216.5], R: [38.2, 331.2], P: [5.3, 119.7], Q: [232.5, 149.4], X: [-435.1, 28.2], hub: 57.5, fa: [801.9, 28.2], pb: 'L', w: 2 },
    spectral: { M: [6.9, 64.5], H: [-380.5, 21.6], K: [-26.7, 220.8], R: [39.6, 206.7], P: [80.6, 269.6], Q: [274.3, 349.3], X: [-435.7, 33.5], hub: 55, fa: [785.3, 33.5], pb: 'C', w: 1 },
    supv5: { id: [-85, 90, 32], six: 1, A: [21.6, 198.8], B: [-6, 219.8], C: [-399.9, -4.4], D: [-54, 5.8], E: [-19, 60.4], F: [-60.7, 48.5], G: [-8.1, 178.3], P: [62.2, 231.4], Q: [58.6, -18.6], X: [-454, 2.5], hub: 75, fa: [836, 20], w: 0, cv: 1 },
    supv52: { id: [-85, 90, 32], six: 1, A: [21.6, 198.8], B: [-6, 219.8], C: [-399.9, -4.4], D: [-54, 5.8], E: [-19, 60.4], F: [-60.7, 48.5], G: [-8.1, 178.3], P: [62.2, 231.4], Q: [58.6, -18.6], X: [-442, 2.5], hub: 75, fa: [836, 20], w: 0, cv: 0, n: 1 },
  };
  const N = 120, CG = 1075;
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), rot = (o, p, t) => { const x = p[0] - o[0], y = p[1] - o[1], c = Math.cos(t), s = Math.sin(t); return [o[0] + x * c - y * s, o[1] + x * s + y * c]; }, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const circ = (p, q, a, b, pr) => { const d = len(p, q), x = (a * a - b * b + d * d) / (2 * d), h2 = a * a - x * x; if (h2 < 0) return null; const h = Math.sqrt(h2), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], m = [p[0] + x * u[0], p[1] + x * u[1]], s = [[m[0] - h * u[1], m[1] + h * u[0]], [m[0] + h * u[1], m[1] - h * u[0]]]; return len(s[0], pr) < len(s[1], pr) ? s[0] : s[1]; };
  const rig = (a, b, c, d) => { const t = ang(c, d) - ang(a, b); return p => { const r = rot(a, p, t); return [r[0] + c[0] - a[0], r[1] + c[1] - a[1]]; }; };
  function four(g, dir, st) {
    const { M, H, K, R, P, Q, X } = g, r = []; let h = H, e = g.T, L0;
    for (let i = 0; i < 400; i++) {
      const k = rot(R, K, dir * st * i); h = circ(k, M, len(K, H), len(H, M), h); if (!h) break;
      const C = rig(H, K, h, k), B = { U: rig(R, K, R, k), C, L: rig(M, H, M, h), F: p => p }, s = { M, H: h, K: k, R, X: C(X), a: ang(h, k) };
      if (g.T) { s.E = B.U(g.E); e = circ(s.E, g.G, len(g.E, g.T), len(g.G, g.T), e); if (!e) break; s.T = e; s.G = g.G; B.Z = rig(g.G, g.T, g.G, e); }
      s.P = B[g.pb || 'U'](P); s.Q = B[g.qb || 'F'](Q); const l = len(s.P, s.Q); L0 ??= l; s.h = L0 - l; r.push(s);
      if (s.h > g.hub + .3 || s.h < -6) break;
    } return r;
  }
  function swing(g, st) {
    const { M, K, L, R, P, Q, X } = g, r = []; let l = L, L0;
    for (let i = 0; i < 400; i++) { const t = -st * i, k = rot(M, K, t); l = circ(k, R, len(K, L), len(L, R), l); if (!l) break;
      const s = { M, K: k, L: l, R, P: rig(R, L, R, l)(P), Q, X: rot(M, X, t), a: t }, d = len(s.P, Q); L0 ??= d; s.h = L0 - d; r.push(s); if (s.h > g.hub + .3 || s.h < -6) break; } return r;
  }
  function six(g, st) {
    const { A, B, C, D: Dd, E, F, G, P, Q, X } = g, r = []; let f = F, c = C, L0;
    for (let i = 0; i < 400; i++) { const t = -st * i, b = rot(A, B, t), gg = rot(A, G, t); f = circ(E, gg, len(E, F), len(F, G), f); if (!f) break; const d = rig(E, F, E, f)(Dd); c = circ(b, d, len(B, C), len(C, Dd), c); if (!c) break;
      const s = { A, B: b, C: c, D: d, E, F: f, G: gg, P: rot(A, P, t), Q, X: rig(B, C, b, c)(X), a: ang(b, c) }, l = len(s.P, s.Q); L0 ??= l; s.h = L0 - l; r.push(s); if (s.h > g.hub + .3) break; } return r;
  }
  const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : typeof a === 'number' ? a + (b - a) * t : a;
  const memo = {};
  function get(k, e) {
    const g = D[k]; if (!g) return null; if (memo[k]) return memo[k];
    let r = g.six ? six(g, .006) : g.L ? swing(g, .006) : [four(g, 1, .006), four(g, -1, .006)].sort((a, b) => b[b.length - 1].X[1] - a[a.length - 1].X[1])[0];
    const X0 = r[0].X, end = r.findIndex(s => s.h >= g.hub); if (end > 0) { const a = r[end - 1], b = r[end], t = (g.hub - a.h) / (b.h - a.h), z = {}; for (const n in a) z[n] = mix(a[n], b[n], t); r = [...r.slice(0, end), z]; }
    r.forEach((s, i) => { const p = r[Math.max(i - 1, 0)], n = r[Math.min(i + 1, r.length - 1)], da = n.a - p.a, dx = n.X[0] - p.X[0], dy = n.X[1] - p.X[1]; s.v = s.X[1] - X0[1]; s.lr = dy / (n.h - p.h); s.ic = [s.X[0] - dy / da, s.X[1] + dx / da]; });
    const fr = []; let i = 1; const tr = r[r.length - 1].v; for (let q = 0; q <= N; q++) { const v = tr * q / N; while (i < r.length - 1 && r[i].v < v) i++; const a = r[i - 1], b = r[i], t = (v - a.v) / (b.v - a.v), o = {}; for (const n in a) o[n] = mix(a[n], b[n], t); fr.push(o); }
    // Antrieb: oberes Kettentrum als Tangente, Boden unter dem Vorderrad, Schwerpunkt 1075 mm über dem Boden
    const gz = g.gz || (e === 'dh' ? [34, 14] : [32, 21]), rr = z => z * 12.7 / (2 * Math.PI), gr = g.fa[1] - 372, Xf = g.fa[0];
    const isc = (a, b, c, d) => { const x = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]), m = a[0] * b[1] - a[1] * b[0], n = c[0] * d[1] - c[1] * d[0]; return Math.abs(x) < 1e-6 ? null : [(m * (c[0] - d[0]) - (a[0] - b[0]) * n) / x, (m * (c[1] - d[1]) - (a[1] - b[1]) * n) / x]; };
    for (const s of fr) { const c = g.id ? [g.id[0], g.id[1]] : [0, 0], r1 = g.id ? g.id[2] : rr(gz[0]), r2 = rr(gz[1]), d = len(s.X, c), al = ang(s.X, c), be = Math.asin((r1 - r2) / d), n = [Math.cos(al + be + Math.PI / 2), Math.sin(al + be + Math.PI / 2)], a = [s.X[0] + n[0] * r2, s.X[1] + n[1] * r2], b = [c[0] + n[0] * r1, c[1] + n[1] * r1], bo = [s.X[0], gr + (s.X[1] - X0[1])], up = q => q ? (bo[1] + (q[1] - bo[1]) / (q[0] - bo[0]) * (Xf - bo[0]) - gr) / CG * 100 : null;
      s.as = up(isc(s.X, s.ic, a, b)); s.ar = up(g.sp ? s.M : s.ic); s.bx = -(s.X[0] - X0[0]); s.ks = Math.hypot(...s.X) - Math.hypot(...X0); }
    return memo[k] = { g, fr, tr, gz, lr0: fr[0].lr, lr1: fr[N].lr, prog: (fr[0].lr - fr[N].lr) / fr[0].lr * 100 };
  }
  const at = (m, v) => { const q = Math.max(0, Math.min(N, v / m.tr * N)), i = Math.min(N - 1, Math.floor(q)), a = m.fr[i], b = m.fr[i + 1], o = {}; for (const n in a) o[n] = mix(a[n], b[n], q - i); return o; };
  return { has: k => !!D[k], get, at, N };
})();
