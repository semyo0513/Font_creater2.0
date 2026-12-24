// 모두의 폰트 생성기 - 글자 엔진 (DOM 의존성 없음: 브라우저와 Node.js에서 동일하게 동작)
//
//  1) 래스터화 / 윤곽 추출 : 스캔 칸, 웹 드로잉, SVG 경로 -> 512x512 농도 필드 -> 매끄러운 2차 곡선 윤곽
//  2) 자소 분리            : 붙어 있는 획을 "잉크를 가장 적게 지나는 절단선"으로 초성/중성/종성 분리
//  3) 음절 조합            : 글쓴이의 실제 배치(간격, 비율)를 따르고, 크기를 바꿔도 획 굵기는 유지
//  4) TrueType 작성        : glyf/loca 기반 표준 TTF (Windows GDI/DirectWrite 호환)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FontEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const N = 512;          // 글자 좌표 공간 크기
  const G = 256;          // 자소 분리용 격자 크기
  const CELL_W = 275, CELL_H = 345; // 보정된 템플릿(2480x3508)의 한 칸 크기
  const CELL_SCALE = N / CELL_H;    // 가로세로 같은 비율로 확대 (글씨가 찌그러지지 않도록)
  const CELL_OX = (N - CELL_W * CELL_SCALE) / 2;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const median = (arr) => {
    if (!arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b);
    return s[s.length >> 1];
  };

  // ---------------------------------------------------------------- 한글 표
  const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  const H_VOWELS = new Set([...'ㅗㅛㅜㅠㅡ']);
  const MIXED_VOWELS = new Set([...'ㅘㅙㅚㅝㅞㅟㅢ']);
  const INWARD_VOWELS = new Set([...'ㅓㅔㅕㅖ']);     // 가지가 초성 쪽으로 뻗는 모음
  const RING_VOWELS = new Set([...'ㅐㅒㅓㅔㅕㅖ']);   // ㅇ과 붙기 쉬워 고리로 분리하는 모음

  const compose = (c, v, t) => String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(t || ''));
  function decompose(ch) {
    const s = ch.charCodeAt(0) - 0xac00;
    if (s < 0 || s >= 11172) return null;
    return { cho: CHO[Math.floor(s / 588)], jung: JUNG[Math.floor((s % 588) / 28)], jong: JONG[s % 28] };
  }
  const vowelKind = (v) => (H_VOWELS.has(v) ? 'H' : MIXED_VOWELS.has(v) ? 'M' : 'V');

  // ---------------------------------------------------------------- SVG 경로
  function parsePath(d) {
    const out = [];
    if (!d) return out;
    const re = /([MLQZ])|(-?\d*\.?\d+(?:e[-+]?\d+)?)/gi;
    const tok = [];
    let m;
    while ((m = re.exec(d)) !== null) tok.push(m[1] ? m[1].toUpperCase() : parseFloat(m[2]));
    let i = 0, cmd = '', cur = null;
    const num = () => (typeof tok[i] === 'number' ? tok[i++] : NaN);
    while (i < tok.length) {
      if (typeof tok[i] === 'string') cmd = tok[i++];
      if (cmd === 'Z') { cmd = ''; continue; }
      if (typeof tok[i] !== 'number') continue;
      if (cmd === 'M') { cur = [{ x: num(), y: num() }]; out.push(cur); cmd = 'L'; }
      else if (cmd === 'L' && cur) cur.push({ x: num(), y: num() });
      else if (cmd === 'Q' && cur) cur.push({ cx: num(), cy: num(), x: num(), y: num() });
      else i++;
    }
    return out;
  }

  function flattenPath(d) {
    return parsePath(d).map((sub) => {
      const pts = [];
      let p = null;
      sub.forEach((c) => {
        if (c.cx !== undefined && p) {
          for (let k = 1; k <= 6; k++) {
            const t = k / 6, u = 1 - t;
            pts.push([u * u * p.x + 2 * u * t * c.cx + t * t * c.x, u * u * p.y + 2 * u * t * c.cy + t * t * c.y]);
          }
        } else pts.push([c.x, c.y]);
        p = c;
      });
      return pts;
    });
  }

  // 윤곽(제어점 목록) -> SVG 경로. 이웃 제어점의 중점이 곡선 위의 점이 된다.
  function contoursToPath(contours) {
    const f = (v) => v.toFixed(1);
    return contours.map((c) => {
      const n = c.length;
      const mid = (i) => [(c[i % n][0] + c[(i + 1) % n][0]) / 2, (c[i % n][1] + c[(i + 1) % n][1]) / 2];
      const s = mid(n - 1);
      let d = `M ${f(s[0])} ${f(s[1])}`;
      for (let i = 0; i < n; i++) {
        const e = mid(i);
        d += ` Q ${f(c[i][0])} ${f(c[i][1])} ${f(e[0])} ${f(e[1])}`;
      }
      return d + ' Z';
    }).join(' ');
  }

  // ---------------------------------------------------------------- 래스터화
  function rasterPath(d) {
    const field = new Float32Array(N * N);
    const SUB = 4;
    const edges = [];
    flattenPath(d).forEach((pts) => {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if (a[1] !== b[1] && [...a, ...b].every(Number.isFinite)) edges.push(a[1] < b[1] ? [a[0], a[1], b[0], b[1], 1] : [b[0], b[1], a[0], a[1], -1]);
      }
    });
    const rows = Array.from({ length: N * SUB }, () => []);
    edges.forEach(([x0, y0, x1, y1, dir]) => {
      const from = Math.max(0, Math.ceil(y0 * SUB - 0.5)), to = Math.min(N * SUB - 1, Math.ceil(y1 * SUB - 0.5) - 1);
      for (let r = from; r <= to; r++) rows[r].push([x0 + (((r + 0.5) / SUB - y0) / (y1 - y0)) * (x1 - x0), dir]);
    });
    rows.forEach((xs, r) => {
      xs.sort((a, b) => a[0] - b[0]);
      const base = Math.floor(r / SUB) * N;
      let wind = 0;
      for (let i = 0; i < xs.length - 1; i++) {
        wind += xs[i][1];
        if (!wind) continue;
        const a = clamp(xs[i][0], 0, N), b = clamp(xs[i + 1][0], 0, N);
        for (let x = Math.floor(a); x < b; x++) field[base + x] += (Math.min(b, x + 1) - Math.max(a, x)) / SUB;
      }
    });
    for (let i = 0; i < field.length; i++) if (field[i] > 1) field[i] = 1;
    return field;
  }

  function rasterStrokes(strokes, width, into) {
    const field = into || new Float32Array(N * N);
    const r = width / 2;
    strokes.forEach((s) => {
      for (let i = 0; i < Math.max(1, s.length - 1); i++) {
        const a = s[i], b = s[i + 1] || s[i];
        const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
        const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - r - 1)), x1 = Math.min(N - 1, Math.ceil(Math.max(a[0], b[0]) + r + 1));
        const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - r - 1)), y1 = Math.min(N - 1, Math.ceil(Math.max(a[1], b[1]) + r + 1));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const t = L ? clamp(((x + 0.5 - a[0]) * dx + (y + 0.5 - a[1]) * dy) / L, 0, 1) : 0;
          const v = clamp(r + 0.5 - Math.hypot(x + 0.5 - a[0] - t * dx, y + 0.5 - a[1] - t * dy), 0, 1);
          if (v > field[y * N + x]) field[y * N + x] = v;
        }
      }
    });
    return field;
  }

  // ---------------------------------------------------------------- 윤곽 추출
  // 마칭 스퀘어로 농도 0.5 등고선을 따라간다. 배경은 윤곽에 포함되지 않고, 구멍은 반대 방향이 된다.
  function marchingSquares(field, n) {
    const at = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? 0 : field[y * n + x]);
    const next = new Map();
    const pos = new Map();
    const W = n + 2;
    const hId = (x, y) => ((y + 1) * W + (x + 1)) * 2;      // (x,y)-(x+1,y)
    const vId = (x, y) => ((y + 1) * W + (x + 1)) * 2 + 1;  // (x,y)-(x,y+1)
    const cross = (a, b) => clamp((0.5 - a) / (b - a), 0.02, 0.98);
    for (let y = -1; y < n; y++) for (let x = -1; x < n; x++) {
      const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1);
      const k = (a >= 0.5 ? 8 : 0) | (b >= 0.5 ? 4 : 0) | (c >= 0.5 ? 2 : 0) | (d >= 0.5 ? 1 : 0);
      if (k === 0 || k === 15) continue;
      const T = hId(x, y), B = hId(x, y + 1), L = vId(x, y), R = vId(x + 1, y);
      if ((k & 8) >> 3 !== (k & 4) >> 2) pos.set(T, [x + 0.5 + cross(a, b), y + 0.5]);
      if ((k & 1) !== (k & 2) >> 1) pos.set(B, [x + 0.5 + cross(d, c), y + 1.5]);
      if ((k & 8) >> 3 !== (k & 1)) pos.set(L, [x + 0.5, y + 0.5 + cross(a, d)]);
      if ((k & 4) >> 2 !== (k & 2) >> 1) pos.set(R, [x + 1.5, y + 0.5 + cross(b, c)]);
      const link = (p, q) => next.set(p, q);
      switch (k) { // 잉크가 항상 진행 방향의 오른쪽
        case 1: link(B, L); break;
        case 2: link(R, B); break;
        case 3: link(R, L); break;
        case 4: link(T, R); break;
        case 5: link(T, L); link(B, R); break;
        case 6: link(T, B); break;
        case 7: link(T, L); break;
        case 8: link(L, T); break;
        case 9: link(B, T); break;
        case 10: link(L, B); link(R, T); break;
        case 11: link(R, T); break;
        case 12: link(L, R); break;
        case 13: link(B, R); break;
        case 14: link(L, B); break;
      }
    }
    const loops = [];
    while (next.size) {
      const start = next.keys().next().value;
      const loop = [];
      let p = start;
      while (next.has(p)) { loop.push(pos.get(p)); const q = next.get(p); next.delete(p); p = q; }
      loops.push(loop);
    }
    return loops;
  }

  const signedArea = (c) => {
    let s = 0;
    for (let i = 0, j = c.length - 1; i < c.length; j = i++) s += c[j][0] * c[i][1] - c[i][0] * c[j][1];
    return s / 2;
  };

  function simplifyClosed(pts, tol) {
    if (pts.length < 8) return pts;
    let far = 0, best = -1;
    pts.forEach((p, i) => { const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]); if (d > best) { best = d; far = i; } });
    const rdp = (a) => {
      const keep = new Uint8Array(a.length);
      keep[0] = keep[a.length - 1] = 1;
      const st = [[0, a.length - 1]];
      while (st.length) {
        const [s, e] = st.pop();
        const dx = a[e][0] - a[s][0], dy = a[e][1] - a[s][1], L = Math.hypot(dx, dy) || 1;
        let m = -1, md = tol;
        for (let i = s + 1; i < e; i++) {
          const d = Math.abs((a[i][0] - a[s][0]) * dy - (a[i][1] - a[s][1]) * dx) / L;
          if (d > md) { md = d; m = i; }
        }
        if (m > 0) { keep[m] = 1; st.push([s, m], [m, e]); }
      }
      return a.filter((_, i) => keep[i]);
    };
    const p1 = rdp(pts.slice(0, far + 1)), p2 = rdp([...pts.slice(far), pts[0]]);
    return [...p1.slice(0, -1), ...p2.slice(0, -1)];
  }

  function traceField(field, minArea = 40) {
    return marchingSquares(field, N)
      .filter((l) => Math.abs(signedArea(l)) >= minArea)
      .map((l) => {
        const n = l.length;
        const sm = l.map((p, i) => { // 화소 계단 제거
          const a = l[(i + n - 1) % n], b = l[(i + 1) % n];
          return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
        });
        const s = simplifyClosed(sm, 1.1);
        // 긴 변의 양 끝에 보조점을 두어 직선 구간이 곡선으로 뭉개지지 않게 한다.
        const out = [];
        s.forEach((p, i) => {
          const q = s[(i + 1) % s.length];
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
          out.push(p);
          if (L > 28) {
            const t = 7 / L;
            out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [q[0] - (q[0] - p[0]) * t, q[1] - (q[1] - p[1]) * t]);
          }
        });
        return out;
      })
      .filter((c) => c.length >= 3);
  }

  function makePart(contours) {
    if (!contours || !contours.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, area = 0, per = 0;
    contours.forEach((c) => {
      area += signedArea(c);
      c.forEach((p, i) => {
        const q = c[(i + 1) % c.length];
        per += Math.hypot(q[0] - p[0], q[1] - p[1]);
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      });
    });
    return { contours, x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, pen: (2 * Math.abs(area)) / (per || 1) };
  }

  // ---------------------------------------------------------------- 연결 요소
  function components(on, n) {
    const lab = new Int32Array(n * n).fill(-1);
    const list = [];
    const st = [];
    for (let i = 0; i < on.length; i++) {
      if (!on[i] || lab[i] >= 0) continue;
      const id = list.length, c = { id, area: 0, x0: n, y0: n, x1: 0, y1: 0, first: i };
      lab[i] = id; st.push(i);
      while (st.length) {
        const p = st.pop(), x = p % n, y = (p / n) | 0;
        c.area++;
        if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy, q = Y * n + X;
          if (X >= 0 && Y >= 0 && X < n && Y < n && on[q] && lab[q] < 0) { lab[q] = id; st.push(q); }
        }
      }
      list.push(c);
    }
    return { lab, list };
  }

  // ---------------------------------------------------------------- 스캔 칸 -> 농도 필드
  // gray: 보정된 페이지의 밝기 배열, (cx, cy): 칸의 왼쪽 위 좌표
  function sampleCell(gray, W, H, cx, cy) {
    const inset = 6;
    const px = [];
    for (let y = inset; y < CELL_H - inset; y += 3) for (let x = inset; x < CELL_W - inset; x += 3) px.push(gray[(cy + y) * W + cx + x]);
    px.sort((a, b) => a - b);
    const paper = Math.max(40, px[Math.floor(px.length * 0.8)]); // 그림자 보정용 종이 밝기
    const raw = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const sx = (x + 0.5 - CELL_OX) / CELL_SCALE - 0.5, sy = (y + 0.5) / CELL_SCALE - 0.5;
      if (sx < inset || sy < inset || sx > CELL_W - inset || sy > CELL_H - inset) continue;
      const X = cx + sx, Y = cy + sy, ix = Math.min(W - 2, X | 0), iy = Math.min(H - 2, Y | 0), fx = X - ix, fy = Y - iy, o = iy * W + ix;
      const g = (gray[o] * (1 - fx) + gray[o + 1] * fx) * (1 - fy) + (gray[o + W] * (1 - fx) + gray[o + W + 1] * fx) * fy;
      raw[y * N + x] = clamp(1 - g / paper, 0, 1);
    }
    return raw;
  }

  // 페이지 전체에서 펜 농도를 추정한다. (흐린 가이드 글자/인쇄 라벨과 구분하는 기준)
  function estimateInk(raws) {
    const hist = new Uint32Array(101);
    let n = 0;
    raws.forEach((r) => {
      for (let y = 70; y < N; y += 2) for (let x = 0; x < N; x += 2) {
        const v = r[y * N + x];
        if (v > 0.38) { hist[Math.round(v * 100)]++; n++; }
      }
    });
    if (n < 200) return 0;
    let acc = 0;
    for (let i = 100; i >= 0; i--) { acc += hist[i]; if (acc >= n * 0.4) return i / 100; }
    return 0;
  }

  function cleanCell(raw, ink, hasJongLabel) {
    const f = new Float32Array(N * N);
    const thr = Math.max(0.3, ink * 0.5);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      const b = (raw[i] * 4 + (raw[i - 1] + raw[i + 1] + raw[i - N] + raw[i + N]) * 2 + raw[i - N - 1] + raw[i - N + 1] + raw[i + N - 1] + raw[i + N + 1]) / 16;
      f[i] = clamp((b / thr) * 0.5, 0, 1);
    }
    const on = new Uint8Array(N * N);
    for (let i = 0; i < f.length; i++) on[i] = f[i] >= 0.5 ? 1 : 0;
    const { lab, list } = components(on, N);
    const peak = new Float32Array(list.length);
    for (let i = 0; i < f.length; i++) if (lab[i] >= 0 && raw[i] > peak[lab[i]]) peak[lab[i]] = raw[i];
    const sx = (v) => CELL_OX + v * CELL_SCALE, sy = (v) => v * CELL_SCALE;
    const drop = list.map((c) => {
      const w = c.x1 - c.x0 + 1, h = c.y1 - c.y0 + 1;
      if (c.area < 45 || peak[c.id] < ink * 0.72) return true;
      if (Math.min(w, h) < 7 && Math.max(w, h) > 45) return true;                       // 칸 테두리
      const atEdge = c.x0 <= sx(9) || c.x1 >= sx(CELL_W - 9) || c.y0 <= sy(9) || c.y1 >= sy(CELL_H - 9);
      if (atEdge && Math.min(w, h) < 12) return true;                                   // 이웃 칸에서 넘어온 획
      if (c.x1 < sx(125) && c.y1 < sy(44) && c.area < 900) return true;                 // "001: 가" 라벨
      if (hasJongLabel && c.x1 < sx(92) && c.y0 > sy(196) && c.y1 < sy(244) && c.area < 700) return true; // "받침 작성"
      return false;
    });
    let kept = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      if (lab[i] >= 0) { if (drop[lab[i]]) f[i] = 0; else kept++; continue; }
      if (f[i] === 0) continue;
      // 남은 획 바로 옆의 경계 농도만 유지 (부드러운 윤곽용)
      let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) {
        const X = x + dx, Y = y + dy;
        if (X >= 0 && Y >= 0 && X < N && Y < N) { const l = lab[Y * N + X]; if (l >= 0 && !drop[l]) { near = true; break; } }
      }
      if (!near) f[i] = 0;
    }
    return kept ? f : null;
  }

  // 한 페이지의 모든 칸을 추출한다. 반환: [{char, path}] (빈 칸은 path = '')
  const GRID_X = [141, 416, 691, 966, 1241, 1516, 1791, 2066];
  const GRID_Y = [281, 626, 971, 1316, 1661, 2006, 2351, 2695, 3041];
  function preparePage(gray, W, H, chars) {
    const raws = chars.map((_, i) => sampleCell(gray, W, H, GRID_X[i % 8], GRID_Y[(i / 8) | 0]));
    return { raws, ink: estimateInk(raws), chars };
  }
  function extractCell(page, i) {
    if (!page.ink) return '';
    const d = decompose(page.chars[i]);
    const f = cleanCell(page.raws[i], page.ink, !!(d && d.jong));
    return f ? contoursToPath(traceField(f)) : '';
  }

  // ---------------------------------------------------------------- 절단선 (최소 비용 경로)
  // 왼쪽 끝에서 오른쪽 끝까지, 잉크를 가장 적게 자르며 지나가는 선. 위쪽이면 1을 표시한다.
  function seam(ink, box, lo, hi, prior, block) {
    const x0 = Math.max(0, box.x0 - 2), x1 = Math.min(G - 1, box.x1 + 2);
    lo = clamp(Math.round(lo), 0, G - 1); hi = clamp(Math.round(hi), lo, G - 1);
    const span = Math.max(1, box.y1 - box.y0);
    const dist = new Float64Array(G * G).fill(Infinity), prev = new Int32Array(G * G).fill(-1);
    const heap = [];
    const push = (d, p) => {
      let i = heap.length; heap.push([d, p]);
      while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= d) break; heap[i] = heap[q]; i = q; }
      heap[i] = [d, p];
    };
    const pop = () => {
      const t = heap[0], l = heap.pop();
      if (heap.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[c][0] >= l[0]) break;
          heap[i] = heap[c]; i = c;
        }
        heap[i] = l;
      }
      return t;
    };
    const cost = (p) => 0.02 + (ink[p] ? 1 : 0) + (0.06 * Math.abs(((p / G) | 0) - prior)) / span + (block && block[p] ? 40 : 0);
    for (let y = lo; y <= hi; y++) { const p = y * G + x0; dist[p] = cost(p); push(dist[p], p); }
    let end = -1;
    while (heap.length) {
      const [d, p] = pop();
      if (d > dist[p]) continue;
      const x = p % G, y = (p / G) | 0;
      if (x === x1) { end = p; break; }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if ((!dx && !dy) || X < x0 || X > x1 || Y < lo || Y > hi) continue;
        const q = Y * G + X, nd = d + cost(q) * (dx && dy ? 1.414 : 1);
        if (nd < dist[q]) { dist[q] = nd; prev[q] = p; push(nd, q); }
      }
    }
    const above = new Uint8Array(G * G), wall = new Uint8Array(G * G);
    for (let p = end; p >= 0; p = prev[p]) wall[p] = 1;
    const st = [];
    for (let x = x0; x <= x1; x++) if (!wall[x]) { above[x] = 1; st.push(x); }
    while (st.length) {
      const p = st.pop(), x = p % G, y = (p / G) | 0;
      const go = (X, Y) => { const q = Y * G + X; if (X >= x0 && X <= x1 && Y >= 0 && Y < G && !wall[q] && !above[q]) { above[q] = 1; st.push(q); } };
      go(x - 1, y); go(x + 1, y); go(x, y - 1); go(x, y + 1);
    }
    for (let i = 0; i < wall.length; i++) if (wall[i]) above[i] = 1;
    return above;
  }

  const transpose = (a) => { const o = new Uint8Array(G * G); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) o[x * G + y] = a[y * G + x]; return o; };

  function boxOf(on) {
    let x0 = G, y0 = G, x1 = -1, y1 = -1;
    for (let i = 0; i < on.length; i++) if (on[i]) {
      const x = i % G, y = (i / G) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return x1 < 0 ? null : { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  // 모음의 긴 세로 기둥 찾기 (기울어진 글씨 허용). leftmost: 기둥이 둘이면 왼쪽 것
  function findStem(on, box, leftmost) {
    const cand = [];
    for (let xm = Math.round(box.x0 + box.w * 0.38); xm <= box.x1; xm++) {
      let best = null;
      for (let s = -0.3; s <= 0.301; s += 0.03) {
        let run = 0, st = 0;
        for (let y = box.y0; y <= box.y1; y++) {
          const x = Math.round(xm + s * (y - (box.y0 + box.y1) / 2));
          if (x >= 0 && x < G && on[y * G + x]) { if (!run) st = y; run++; if (!best || run > best.len) best = { len: run, xm, s, y0: st, y1: y }; } else run = 0;
        }
      }
      if (best) cand.push(best);
    }
    if (!cand.length) return null;
    const max = Math.max(...cand.map((c) => c.len));
    if (max < box.h * 0.3) return null;
    let pool = cand.filter((c) => c.len >= max * (leftmost ? 0.55 : 0.92));
    pool.sort((a, b) => a.xm - b.xm);
    if (leftmost) { const f = pool[0].xm; pool = pool.filter((c) => c.xm - f < 14); }
    const top = pool.reduce((a, b) => (b.len > a.len ? b : a));
    const ym = (box.y0 + box.y1) / 2;
    return { ...top, at: (y) => top.xm + top.s * (y - ym) };
  }

  function dropCrumbs(a, b, pen) { // 절단 뒤 남은 부스러기는 상대편으로 돌려보낸다.
    const fix = (from, to) => {
      const { lab, list } = components(from, G);
      if (list.length < 2) return;
      for (let i = 0; i < from.length; i++) if (from[i] && list[lab[i]].area < pen * pen * 0.9) { from[i] = 0; to[i] = 1; }
    };
    fix(a, b); fix(b, a);
  }

  // 닫힌 ㅇ: 조건에 맞는 구멍을 둘러싼 획(펜 굵기만큼)을 찾는다. 닫힌 구멍이 없으면 null
  function ringMask(on, box, pen, accept, topmost) {
    const bg = new Uint8Array(G * G);
    for (let i = 0; i < bg.length; i++) bg[i] = on[i] ? 0 : 1;
    const { lab, list } = components(bg, G);
    const holes = list.filter((c) => c.id !== lab[0] && c.area > pen * pen * 0.35 && accept(c));
    if (!holes.length) return null;
    const first = holes.reduce((a, b) => ((topmost ? b.y0 < a.y0 : b.x0 < a.x0) ? b : a));
    const use = new Set(topmost ? holes.map((h) => h.id) : [first.id]);
    const d = new Float32Array(G * G).fill(Infinity);
    let front = [];
    for (let i = 0; i < d.length; i++) if (use.has(lab[i])) { d[i] = 0; front.push(i); }
    while (front.length) {
      const nx = [];
      front.forEach((p) => {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const q = p + dy * G + dx;
          if (q < 0 || q >= d.length || !on[q]) continue;
          const nd = d[p] + (dx && dy ? 1.414 : 1);
          if (nd <= pen * 1.3 && nd < d[q] - 1e-3) { d[q] = nd; nx.push(q); }
        }
      });
      front = nx;
    }
    const m = new Uint8Array(G * G);
    for (let i = 0; i < m.length; i++) m[i] = d[i] < Infinity ? 1 : 0;
    return m;
  }

  // ---------------------------------------------------------------- 음절 -> 초/중/종성 마스크
  function segment(on, ch, pen) {
    const { jung, jong } = decompose(ch);
    const kind = vowelKind(jung);
    let upper = on, jongMask = null;
    const full = boxOf(on);
    if (!full) return null;

    if (jong) {
      const above = seam(on, full, full.y0 + full.h * 0.42, full.y1 - full.h * 0.12, full.y0 + full.h * 0.57);
      upper = new Uint8Array(G * G); jongMask = new Uint8Array(G * G);
      for (let i = 0; i < on.length; i++) if (on[i]) (above[i] ? upper : jongMask)[i] = 1;
      dropCrumbs(upper, jongMask, pen);
    }
    const box = boxOf(upper);
    if (!box) return null;
    const choMask = new Uint8Array(G * G), jungMask = new Uint8Array(G * G);
    let stem = null;

    const assign = (isCho) => { for (let i = 0; i < upper.length; i++) if (upper[i]) (isCho(i) ? choMask : jungMask)[i] = 1; };

    if (kind === 'H') {
      const above = ringMask(upper, box, pen, (c) => (c.y0 + c.y1) / 2 < box.y0 + box.h * 0.45, true)
        || seam(upper, box, box.y0 + box.h * 0.3, box.y1 - box.h * 0.07, box.y0 + box.h * 0.56);
      assign((i) => above[i]);
    } else if (kind === 'M') {
      stem = findStem(upper, box, true);
      const left = new Uint8Array(G * G);
      const edge = (y) => (stem ? stem.at(clamp(y, stem.y0, stem.y1)) - pen * 0.6 : box.x0 + box.w * 0.62);
      for (let i = 0; i < upper.length; i++) if (upper[i] && i % G < edge((i / G) | 0)) left[i] = 1;
      const lb = boxOf(left);
      if (lb) {
        const above = ringMask(left, lb, pen, (c) => (c.y0 + c.y1) / 2 < lb.y0 + lb.h * 0.45, true)
          || seam(left, lb, lb.y0 + lb.h * 0.35, lb.y1 - lb.h * 0.07, lb.y0 + lb.h * 0.6);
        assign((i) => left[i] && above[i]);
      } else assign(() => false);
    } else {
      let done = false;
      if (RING_VOWELS.has(jung)) { // ㅇ 고리: 안쪽 구멍을 둘러싼 획만 떼어낸다.
        const ring = ringMask(upper, box, pen, (c) => (c.x0 + c.x1) / 2 < box.x0 + box.w * 0.5, false);
        if (ring) { assign((i) => ring[i]); done = true; }
      }
      if (!done) {
        stem = findStem(upper, box, jung === 'ㅐ' || jung === 'ㅒ');
        const block = new Uint8Array(G * G);
        let lim = box.x0 + box.w * 0.6;
        if (stem) {
          lim = stem.xm - pen * 0.5;
          for (let y = stem.y0; y <= stem.y1; y++) for (let x = Math.round(stem.at(y) - pen * 0.35); x < Math.min(G, stem.at(y) + pen * 0.6); x++) if (x >= 0) block[y * G + x] = 1;
        }
        const hi = stem ? Math.max(stem.at(stem.y0), stem.at(stem.y1)) + pen * 0.4 : box.x0 + box.w * 0.8;
        const prior = INWARD_VOWELS.has(jung) ? box.x0 + (lim - box.x0) * 0.65 : lim - 2;
        const T = seam(transpose(upper), { x0: box.y0, x1: box.y1, y0: box.x0, y1: box.x1 }, box.x0 + box.w * 0.22, hi, prior, transpose(block));
        const leftOf = transpose(T);
        assign((i) => leftOf[i]);
      }
    }
    dropCrumbs(choMask, jungMask, pen);
    return { cho: choMask, jung: jungMask, jong: jongMask, stemX: stem ? stem.xm * (N / G) : null };
  }

  // 마스크 -> 원래 농도 필드에서 해당 자소만 잘라 윤곽 추출
  function partFromMask(field, mask) {
    if (!mask || !boxOf(mask)) return null;
    const lab = new Uint8Array(G * G);
    for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) {
      const i = y * G + x;
      if (mask[i] || mask[i - 1] || mask[i + 1] || mask[i - G] || mask[i + G] || mask[i - G - 1] || mask[i - G + 1] || mask[i + G - 1] || mask[i + G + 1]) lab[i] = mask[i] ? 2 : 1;
    }
    return lab;
  }

  function splitField(field, ch) {
    const on = new Uint8Array(G * G);
    let area = 0;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const i = 2 * y * N + 2 * x;
      if (field[i] + field[i + 1] + field[i + N] + field[i + N + 1] >= 2) { on[y * G + x] = 1; area++; }
    }
    const whole = makePart(traceField(field));
    if (!whole || !area) return null;
    const seg = segment(on, ch, clamp(whole.pen / 2, 3, 40));
    if (!seg) return null;
    const masks = { cho: seg.cho, jung: seg.jung, jong: seg.jong };
    const out = { whole, stemX: seg.stemX };
    Object.keys(masks).forEach((k) => {
      const lab = partFromMask(field, masks[k]);
      if (!lab) return;
      const f = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const g = (y >> 1) * G + (x >> 1);
        if (lab[g] === 2) f[y * N + x] = field[y * N + x];
        else if (lab[g] === 1) { // 다른 자소의 획이면 버리고, 배경 경계면 농도를 유지
          const other = Object.keys(masks).some((o) => o !== k && masks[o] && masks[o][g]);
          if (!other) f[y * N + x] = Math.min(field[y * N + x], 0.95);
        }
      }
      out[k] = makePart(traceField(f, 60));
    });
    return out;
  }

  // ---------------------------------------------------------------- 기본(미작성) 자소
  // 스캔이나 드로잉이 없는 글자는 기본 획으로 "템플릿 글자"를 만들어 같은 과정을 거친다.
  const VOWEL_PARTS = { 'ㅐ': 'ㅏㅣ', 'ㅒ': 'ㅑㅣ', 'ㅔ': 'ㅓㅣ', 'ㅖ': 'ㅕㅣ', 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
  const CONS_PARTS = { 'ㄲ': 'ㄱㄱ', 'ㄸ': 'ㄷㄷ', 'ㅃ': 'ㅂㅂ', 'ㅆ': 'ㅅㅅ', 'ㅉ': 'ㅈㅈ', 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };

  function fitStrokes(strokes, box) {
    const xs = strokes.flat().map((p) => p[0]), ys = strokes.flat().map((p) => p[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    return strokes.map((s) => s.map((p) => [
      w ? box[0] + ((p[0] - x0) / w) * (box[2] - box[0]) : (box[0] + box[2]) / 2,
      h ? box[1] + ((p[1] - y0) / h) * (box[3] - box[1]) : (box[1] + box[3]) / 2
    ]));
  }
  function consonantStrokes(base, c, b) {
    const two = CONS_PARTS[c];
    if (!two) return fitStrokes(base[c], b);
    const w = b[2] - b[0], g = w * 0.08, m = (b[0] + b[2]) / 2;
    return [...fitStrokes(base[two[0]], [b[0], b[1], m - g, b[3]]), ...fitStrokes(base[two[1]], [m + g, b[1], b[2], b[3]])];
  }
  function verticalStrokes(base, v, b) {
    const two = VOWEL_PARTS[v];
    if (two) return [...verticalStrokes(base, two[0], [b[0], b[1] + 12, b[0] + (b[2] - b[0]) * 0.6, b[3] - 12]), ...fitStrokes(base['ㅣ'], [b[2], b[1], b[2], b[3]])];
    return fitStrokes(base[v], v === 'ㅣ' ? [b[0] + 30, b[1], b[0] + 30, b[3]] : b);
  }
  function defaultSyllable(base, ch, pen) {
    const { cho, jung, jong } = decompose(ch);
    const kind = vowelKind(jung);
    const bot = jong ? 285 : 420, ph = bot - 90;
    const p = {};
    if (kind === 'V') {
      p.cho = consonantStrokes(base, cho, [105, 90 + ph * 0.12, 250, 90 + ph * 0.8]);
      p.jung = verticalStrokes(base, jung, [INWARD_VOWELS.has(jung) ? 280 : 310, 90, 400, bot]);
    } else if (kind === 'H') {
      p.cho = consonantStrokes(base, cho, [165, 90, 347, 90 + ph * 0.48]);
      p.jung = fitStrokes(base[jung], jung === 'ㅡ' ? [96, 90 + ph * 0.8, 416, 90 + ph * 0.8] : [96, 90 + ph * 0.62, 416, bot]);
    } else {
      const [h, v] = jung === 'ㅢ' ? ['ㅡ', 'ㅣ'] : VOWEL_PARTS[jung];
      p.cho = consonantStrokes(base, cho, [120, 95, 255, 90 + ph * 0.42]);
      p.jung = [...fitStrokes(base[h], h === 'ㅡ' ? [96, 90 + ph * 0.72, 285, 90 + ph * 0.72] : [96, 90 + ph * 0.55, 285, 90 + ph * 0.82]),
        ...verticalStrokes(base, v, [INWARD_VOWELS.has(v) ? 300 : 335, 90, 410, bot])];
    }
    if (jong) p.jong = consonantStrokes(base, jong, [150, 320, 390, 430]);
    const out = {};
    Object.keys(p).forEach((k) => { out[k] = makePart(traceField(rasterStrokes(p[k], pen))); });
    out.whole = makePart(Object.values(out).flatMap((q) => q.contours));
    out.stemX = kind === 'M' ? 300 : null;
    return out;
  }

  // ---------------------------------------------------------------- 음절 조합
  // 가로모음(ㅗㅜㅡ) 위의 초성은 "가"의 세로로 긴 ㄱ이 아니라 "각"의 납작한 ㄱ에서 가져온다.
  const CHO_WIDE = { 'ㄱ': '각', 'ㄲ': '갂', 'ㄷ': '갇', 'ㄹ': '갈', 'ㅁ': '감', 'ㅅ': '갓', 'ㅆ': '갔', 'ㅈ': '갖', 'ㅋ': '갘', 'ㅌ': '같' };
  // 나머지(ㄴㅂㅊㅍㅎ 등)는 받침일 때 흘려 쓰는 경우가 많아 "나, 바..."의 모양을 넓혀 쓴다.
  const EM_H = 820;      // 세로모음 글자의 목표 높이 (1000 em 기준)
  const DEFAULT_BASELINE = 360; // 기본 로마자/기호를 그릴 때의 밑줄 위치 (300px 글꼴)
  const MID_Y = 330;     // 글자 중심의 높이

  const NEUTRAL = { choScaleX: 1, choScaleY: 1, choOffsetX: 0, choOffsetY: 0, jungScaleX: 1, jungScaleY: 1, jungOffsetX: 0, jungOffsetY: 0, jongScaleX: 1, jongScaleY: 1, jongOffsetX: 0, jongOffsetY: 0, letterSpacing: 0 };

  const hasInk = (d) => !!(d && d.data && d.data.length);
  const fieldOf = (d, brushSize) => (d.type === 'svg' ? rasterPath(d.data) : rasterStrokes(d.data, brushSize));
  const stampOf = (d, brushSize) => (d.type === 'svg' ? d.data : brushSize + JSON.stringify(d.data));
  const cachedIn = (cache, key, stamp, make) => {
    const hit = cache.get(key);
    if (hit && hit.stamp === stamp) return hit.value;
    const value = make();
    cache.set(key, { stamp, value });
    return value;
  };
  // 자소 분리 결과를 캐시에 넣는다. 스캔 도중 칸마다 미리 호출하면 화면이 멈추지 않는다.
  const splitDrawing = (cache, ch, d, brushSize) => cachedIn(cache, 'S' + ch, stampOf(d, brushSize), () => splitField(fieldOf(d, brushSize), ch));

  // getDrawing(ch, withDefault) -> {type:'svg'|'strokes', data, isDefault?} | null
  function createBuilder({ getDrawing, defaultStrokes, brushSize = 16, layout = {}, cache = new Map() }) {
    const L = { ...NEUTRAL, ...layout };
    const neutral = Object.keys(NEUTRAL).every((k) => k === 'letterSpacing' || L[k] === NEUTRAL[k]);

    const sourceOf = (ch) => { const d = getDrawing(ch); return hasInk(d) ? d.type : 'default'; };
    const memo = new Map();
    const syllable = (ch) => {
      if (!memo.has(ch)) memo.set(ch, makeSyllable(ch));
      return memo.get(ch);
    };
    const makeSyllable = (ch) => {
      const d = getDrawing(ch);
      if (hasInk(d)) {
        const s = splitDrawing(cache, ch, d, brushSize);
        const need = decompose(ch).jong ? ['cho', 'jung', 'jong'] : ['cho', 'jung'];
        if (s && need.every((k) => s[k])) return s;
      }
      return cachedIn(cache, 'D' + ch, 'default' + brushSize, () => defaultSyllable(defaultStrokes, ch, Math.max(brushSize, 14)));
    };

    // 출처(스캔/웹 드로잉/기본)마다 글씨 크기가 다르므로 각각의 평균 크기로 맞춘다.
    const V_REFS = [...'가나다라마바사자차카타파하아야어여이'];
    const J_REFS = [...'각간갈감갑갓강'];
    const metrics = {};
    ['svg', 'strokes', 'default'].forEach((src) => {
      const refs = V_REFS.filter((c) => sourceOf(c) === src).map(syllable);
      if (refs.length) { metrics[src] = { S: EM_H / median(refs.map((s) => s.whole.h)), pen: median(refs.map((s) => s.whole.pen)), W: median(refs.map((s) => s.whole.w)) }; return; }
      const alt = J_REFS.filter((c) => sourceOf(c) === src).map(syllable);
      if (alt.length) metrics[src] = { S: EM_H / median(alt.map((s) => s.whole.h)), pen: median(alt.map((s) => s.whole.pen)), W: median(alt.map((s) => s.whole.w)) };
      else metrics[src] = src === 'svg' ? { S: 2.45, pen: 20, W: 280 } : { S: 2.4, pen: Math.max(brushSize, 14), W: 300 };
    });
    const count = { svg: 0, strokes: 0, default: 0 };
    V_REFS.forEach((c) => count[sourceOf(c)]++);
    const main = count.svg + count.strokes === 0 ? 'default' : count.svg >= count.strokes ? 'svg' : 'strokes';
    const penEm = clamp(metrics[main].pen * metrics[main].S, 24, 110);  // 폰트 전체의 획 굵기
    const bodyW = clamp(metrics[main].W * metrics[main].S, 480, 860);
    const advance = Math.round(clamp(bodyW + 90, 620, 960) + L.letterSpacing);

    // 자소 조각: 폰트 단위(em)로 환산된 배치 정보를 가진다.
    const piece = (ch, role) => {
      const s = syllable(ch), m = metrics[sourceOf(ch)];
      return s && s[role] ? { part: s[role], S: m.S, src: s, role } : null;
    };
    const place = (pc, sx, sy, cx, cy) => ({ part: pc.part, role: pc.role, sx: pc.S * sx, sy: pc.S * sy, cx, cy });
    const box = (it) => ({ x0: it.cx - (it.part.w * it.sx) / 2, x1: it.cx + (it.part.w * it.sx) / 2, y0: it.cy - (it.part.h * it.sy) / 2, y1: it.cy + (it.part.h * it.sy) / 2 });
    const union = (items) => items.map(box).reduce((a, b) => ({ x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1) }));
    const scaleGroup = (items, sx, sy) => items.map((it) => ({ ...it, sx: it.sx * sx, sy: it.sy * sy, cx: it.cx * sx, cy: it.cy * sy }));

    const jungPiece = (v) => piece(compose('ㅇ', v), 'jung');
    const choTall = (c) => piece(compose(c, 'ㅏ'), 'cho');
    const choWide = (c) => (c === 'ㅇ' ? piece('우', 'cho') : CHO_WIDE[c] ? piece(CHO_WIDE[c], 'jong') : choTall(c));

    // 초성+중성 (받침 없음)
    function upperItems(c, v, hasJong) {
      const kind = vowelKind(v);
      const jp = jungPiece(v);
      if (kind === 'V') {
        const cp = choTall(c);
        const src = cp.src, S = cp.S;
        const vh = clamp(jp.part.h * jp.S, EM_H * 0.88, EM_H * 1.08);
        const vs = vh / (jp.part.h * jp.S);
        const jung = place(jp, 1, vs, 0, 0);
        const jb = box(jung);
        const ch0 = cp.part.h * S, cw0 = cp.part.w * S;
        const cs = Math.min(1, (EM_H * 0.86) / ch0);
        let gap = clamp((src.jung.x0 - src.cho.x1) * S, 5, 60);          // "가"에서 실제로 띄운 간격
        if (INWARD_VOWELS.has(v)) gap = clamp(gap * 0.4, 4, 18);
        const dy = clamp((src.cho.cy - src.jung.cy) * S, -EM_H * 0.15, EM_H * 0.15);
        const room = bodyW * 1.1 - (jb.x1 - jb.x0) - gap;
        const cx = clamp(room / (cw0 * cs), 0.66, 1);
        return [place(cp, cs * cx, cs, jb.x0 - gap - (cw0 * cs * cx) / 2, dy), jung];
      }
      const cp = choWide(c);
      const ring = jp.src.cho, S = jp.S;
      const jung = place(jp, 1, 1, 0, 0);
      const rel = (x, y) => [(x - jp.part.cx) * S, (y - jp.part.cy) * S];
      const [rx, rtop] = rel(ring.cx, ring.y0);
      const rbot = rel(0, ring.y1)[1];
      const cw0 = cp.part.w * cp.S, ch0 = cp.part.h * cp.S;
      if (kind === 'H') {
        const wantH = clamp(rbot - rtop, EM_H * 0.28, hasJong ? EM_H * 0.36 : EM_H * 0.4);
        let sy = clamp(wantH / ch0, 0.6, 1.35);
        let sx = clamp(sy, 0.8, 1.15);
        if (cp.role === 'cho' && c !== 'ㅇ') sx = clamp((bodyW * 0.5) / cw0, sx, sx * 1.4);
        sx = Math.min(sx, (bodyW * 0.72) / cw0);
        const jb = box(jung);
        const up = v === 'ㅗ' || v === 'ㅛ';
        const gap = up ? clamp(jb.y0 - rbot, -4, 14) : clamp(jb.y0 - rbot, -10, 45);
        const cx = clamp(rx, -bodyW * 0.12, bodyW * 0.12);
        return [place(cp, sx, sy, cx, jb.y0 - gap - (ch0 * sy) / 2), jung];
      }
      // 복합 모음: ㅇ이 있던 자리(왼쪽 위)에 맞춘다.
      const stemL = jp.src.stemX ? rel(jp.src.stemX, 0)[0] - penEm * 0.5 : rel(ring.x1, 0)[0] + 30;
      const left = Math.min(rel(ring.x0, 0)[0], box(jung).x0 + 10);
      const maxW = Math.max(120, stemL - 14 - left);
      let sy = clamp(((rbot - rtop) * 1.05) / ch0, 0.55, 1.2);
      let sx = clamp(Math.min(sy * 1.05, maxW / cw0), 0.45, 1.15);
      const w = cw0 * sx;
      const cx = clamp(rx, left + w / 2, Math.max(left + w / 2, stemL - 14 - w / 2));
      return [place(cp, sx, sy, cx, rbot - (ch0 * sy) / 2), jung];
    }

    // 받침 글자의 위쪽(초성+중성) 높이 비율은 글쓴이의 "각/간/갈..."에서 잰다.
    const upperRatio = clamp(median(J_REFS.map((c) => { const s = syllable(c), S = metrics[sourceOf(c)].S; return ((Math.max(s.cho.y1, s.jung.y1) - Math.min(s.cho.y0, s.jung.y0)) * S) / EM_H; })), 0.5, 0.66);

    function syllableItems(ch) {
      const { cho, jung, jong } = decompose(ch);
      if (sourceOf(ch) !== 'default') { // 직접 쓴 글자는 쓴 그대로 사용
        const s = syllable(ch), S = metrics[sourceOf(ch)].S;
        if (neutral) return [{ part: s.whole, role: 'whole', sx: S, sy: S, cx: 0, cy: 0 }];
        return ['cho', 'jung', 'jong'].filter((k) => s[k]).map((k) => ({ part: s[k], role: k, sx: S, sy: S, cx: (s[k].cx - s.whole.cx) * S, cy: (s[k].cy - s.whole.cy) * S }));
      }
      let items = upperItems(cho, jung, !!jong);
      if (!jong) return items;

      const kind = vowelKind(jung);
      if (kind === 'H') {
        const [c, v] = items;
        const flat = jung === 'ㅡ' ? 1 : 0.68;
        const cb = box(c), vb = box(v);
        const c2 = { ...c, sy: c.sy * 0.88 };
        const v2 = { ...v, sy: v.sy * flat };
        const ch2 = c2.part.h * c2.sy, vh2 = v2.part.h * v2.sy;
        v2.cy = 0;
        c2.cy = -vh2 / 2 - (vb.y0 - cb.y1) - ch2 / 2;
        items = [c2, v2];
      } else {
        const b = union(items);
        const target = EM_H * upperRatio;
        items = scaleGroup(items, 0.94, clamp(target / (b.y1 - b.y0), 0.5, 1));
      }
      const u = union(items);
      const tp = piece(compose('ㄱ', 'ㅏ', jong), 'jong');
      const ts = tp.src;
      const tw0 = tp.part.w * tp.S, th0 = tp.part.h * tp.S;
      const srcBottom = ts.jung.y1;
      let gap = clamp((ts.jong.y0 - srcBottom) * tp.S, kind === 'H' ? 14 : -12, 34);
      const maxH = EM_H * 1.06 - (u.y1 - u.y0) - gap;
      const sy = clamp(Math.min(1, maxH / th0), 0.62, 1);
      const sx = clamp(Math.min(1, (bodyW * 0.84) / tw0), 0.7, 1);
      const srcCx = (Math.min(ts.cho.x0, ts.jung.x0) + Math.max(ts.cho.x1, ts.jung.x1)) / 2;
      const dx = clamp((ts.jong.cx - srcCx) * tp.S, -bodyW * 0.1, bodyW * 0.1) * (kind === 'H' ? 0.3 : 1);
      items.push(place(tp, sx, sy, (u.x0 + u.x1) / 2 + dx, u.y1 + gap + (th0 * sy) / 2));
      return items;
    }

    // 크기를 바꿔도 획 굵기가 유지되도록 윤곽을 법선 방향으로 보정하며 변환
    function transform(it, dx, dy) {
      const { part, sx, sy } = it;
      const hw = part.pen / 2, target = clamp(penEm / 2, 0.75 * hw * Math.min(sx, sy), 1.6 * hw * Math.max(sx, sy));
      const uniform = Math.abs(sx - sy) < 1e-6 && Math.abs(target - hw * sx) < target * 0.12;
      return part.contours.map((c) => {
        const n = c.length;
        return c.map((p, i) => {
          let ox = 0, oy = 0;
          if (!uniform) {
            const a = c[(i + n - 1) % n], b = c[(i + 1) % n];
            let tx = b[0] - a[0], ty = b[1] - a[1];
            const l = Math.hypot(tx, ty) || 1;
            const nx = -ty / l, ny = tx / l;      // 바깥쪽 법선
            let mx = nx / sx, my = ny / sy;
            const k = Math.hypot(mx, my) || 1;
            mx /= k; my /= k;
            ox = mx * target - nx * hw * sx; oy = my * target - ny * hw * sy;
            const o = Math.hypot(ox, oy), cap = target * 0.5;
            if (o > cap) { ox *= cap / o; oy *= cap / o; }
          }
          return [(p[0] - part.cx) * sx + it.cx + dx + ox, MID_Y - ((p[1] - part.cy) * sy + it.cy + dy + oy)];
        });
      });
    }

    function adjust(items) {
      if (neutral) return items;
      return items.map((it) => (it.role === 'whole' ? it : {
        ...it,
        sx: it.sx * L[it.role + 'ScaleX'], sy: it.sy * L[it.role + 'ScaleY'],
        cx: it.cx + L[it.role + 'OffsetX'], cy: it.cy + L[it.role + 'OffsetY']
      }));
    }

    function hangul(ch) {
      const raw = syllableItems(ch);
      const u = union(raw); // 조정 전 상자로 정렬해야 슬라이더 이동이 상쇄되지 않는다.
      const dx = (advance - (u.x1 - u.x0)) / 2 - u.x0, dy = -(u.y0 + u.y1) / 2;
      return { advance, contours: adjust(raw).flatMap((it) => transform(it, dx, dy)) };
    }

    function jamo(j) {
      const isV = JUNG.includes(j);
      const pc = isV ? jungPiece(j) : CHO.includes(j) ? choWide(j) : piece(compose('ㄱ', 'ㅏ', j), 'jong');
      const s = isV ? 1 : clamp(Math.min((bodyW * 0.9) / (pc.part.w * pc.S), (EM_H * 0.7) / (pc.part.h * pc.S)), 0.6, 1.5);
      return { advance, contours: transform(place(pc, s, s, 0, 0), advance / 2, 0) };
    }

    // 로마자, 숫자, 기호: 대문자/숫자의 높이와 밑줄을 기준으로 정렬
    const symCache = {};
    const glyphPart = (ch) => {
      const d = getDrawing(ch, true);
      if (!hasInk(d)) return null;
      const part = cachedIn(cache, 'W' + ch, stampOf(d, brushSize), () => makePart(traceField(fieldOf(d, brushSize))));
      return part ? { part, src: d.isDefault ? 'default' : d.type } : null;
    };
    const capMetrics = (src) => {
      if (src === 'default') return { S: 640 / 216, base: DEFAULT_BASELINE };
      if (symCache[src]) return symCache[src];
      const g = [...'ABDEFHIKLMNPRTXZ0123456789'].map(glyphPart).filter((x) => x && x.src === src).map((x) => x.part);
      const m = g.length >= 3 ? { S: 640 / median(g.map((p) => p.h)), base: median(g.map((p) => p.y1)) } : null;
      return (symCache[src] = m);
    };
    const shapes = (items, side = 45) => {
      const list = items.filter(Boolean);
      if (!list.length) return null;
      const u = union(list);
      const w = u.x1 - u.x0;
      return { advance: Math.round(w + side * 2 + L.letterSpacing), contours: list.flatMap((it) => transform(it, side + L.letterSpacing / 2 - u.x0, 0)) };
    };
    const HANGUL_PUNCT = new Set([...'.,!?~']);
    function symbol(ch) {
      const g = glyphPart(ch);
      if (g) {
        let S, base;
        if (HANGUL_PUNCT.has(ch) && g.src !== 'default') {
          // 1쪽 문장부호는 한글과 같은 크기로, 마침표/느낌표 바닥을 밑줄에 맞춘다.
          S = metrics[g.src].S * 0.85;
          const refs = ['.', '!', '?'].map(glyphPart).filter((x) => x && x.src === g.src).map((x) => x.part.y1);
          base = refs.length ? median(refs) : g.part.y1;
        } else {
          const m = capMetrics(g.src);
          S = m ? m.S : metrics[g.src].S * 0.8;
          base = m ? m.base : 330;
        }
        const cy = (g.part.cy - base) * S + MID_Y;
        return shapes([{ part: g.part, role: 'whole', sx: S, sy: S, cx: 0, cy }]);
      }
      return derived(ch);
    }

    // 템플릿에 없는 기호는 글쓴이의 획(ㅡ, ㅣ, 마침표, 쉼표)으로 만든다.
    function derived(ch) {
      const bar = (w, y) => { const p = jungPiece('ㅡ'); return place(p, w / (p.part.w * p.S), Math.min(1, w / (p.part.w * p.S) * 1.4), 0, MID_Y - y); };
      const col = (h, y) => { const p = jungPiece('ㅣ'); return place(p, 1, h / (p.part.h * p.S), 0, MID_Y - y); };
      const mark = (c, x, y) => { const g = glyphPart(c); if (!g) return null; const S = g.src === 'default' ? 2.4 : metrics[g.src].S * 0.8; return { part: g.part, role: 'whole', sx: S, sy: S, cx: x, cy: MID_Y - y }; };
      switch (ch) {
        case '-': return shapes([bar(300, 300)]);
        case '_': return shapes([bar(480, -60)], 10);
        case '=': return shapes([bar(380, 380), bar(380, 210)]);
        case '+': return shapes([bar(400, 300), col(400, 300)]);
        case '|': return shapes([col(820, 330)]);
        case ':': return shapes([mark('.', 0, 420), mark('.', 0, 90)]);
        case ';': return shapes([mark('.', 0, 420), mark(',', 0, 60)]);
        case '·': return shapes([mark('.', 0, 330)]);
        case '…': return shapes([mark('.', 0, 50), mark('.', 190, 50), mark('.', 380, 50)]);
        case "'": case '\u2018': case '\u2019': return shapes([mark(',', 0, 640)]);
        case '"': case '\u201c': case '\u201d': return shapes([mark(',', 0, 640), mark(',', 150, 640)]);
      }
      return null;
    }

    function glyph(ch) {
      if (ch === ' ') return { advance: Math.round(advance * 0.42), contours: [] };
      if (decompose(ch)) return hangul(ch);
      if (CHO.includes(ch) || JUNG.includes(ch) || JONG.includes(ch)) return jamo(ch);
      return symbol(ch);
    }
    return { glyph, advance, syllable, metrics, penEm, bodyW, upperRatio };
  }

  // ---------------------------------------------------------------- TrueType 작성
  // opentype.js 1.3.4는 (1) CFF(OTTO)만 만들고 (2) cmap 형식4에 글자마다 구간을 하나씩 써서
  // 8,190자를 넘으면 16비트 길이 필드가 넘친다(90,960 -> 25,424). Windows는 이 파일을 거부한다.
  function buildTTF(glyphs, opt = {}) {
    const family = opt.family || 'ModuFont', familyKo = opt.familyKo || '모두의 폰트', style = 'Regular';
    const asc = 900, desc = 300, upm = 1000;
    const list = [{ code: 0, advance: 600, contours: [[[60, 0], [60, 700], [540, 700], [540, 0]], [[110, 50], [490, 50], [490, 650], [110, 650]]], straight: true }];
    const seen = new Set();
    [...glyphs].sort((a, b) => a.code - b.code).forEach((g) => { if (g.code > 0 && g.code <= 0xffff && !seen.has(g.code)) { seen.add(g.code); list.push(g); } });

    class Buf {
      constructor(n = 1024) { this.a = new Uint8Array(n); this.n = 0; }
      need(k) { if (this.n + k > this.a.length) { const b = new Uint8Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
      u8(v) { this.need(1); this.a[this.n++] = v & 255; return this; }
      u16(v) { return this.u8(v >> 8).u8(v); }
      u32(v) { return this.u16(Math.floor(v / 65536)).u16(v % 65536); }
      tag(s) { for (const c of s) this.u8(c.charCodeAt(0)); return this; }
      bytes(b) { this.need(b.length); this.a.set(b, this.n); this.n += b.length; return this; }
      out() { return this.a.slice(0, this.n); }
    }

    // glyf / loca
    const glyf = new Buf(1 << 20), loca = new Buf(), hmtx = new Buf();
    const M = { x0: 1e5, y0: 1e5, x1: -1e5, y1: -1e5, adv: 0, lsb: 1e5, rsb: 1e5, ext: -1e5, pts: 0, cts: 0, sum: 0 };
    list.forEach((g) => {
      loca.u32(glyf.n);
      const cs = [];
      (g.contours || []).forEach((c) => {
        const pts = [];
        const add = (x, y, on) => {
          x = Math.round(x); y = Math.round(y);
          const p = pts[pts.length - 1];
          if (p && p[0] === x && p[1] === y) { p[2] = p[2] || on; return; }
          pts.push([x, y, on]);
        };
        if (g.straight) c.forEach((p) => add(p[0], p[1], 1));
        else { // 제어점 사이의 중점은 TrueType 규칙상 자동으로 곡선 위의 점이 된다.
          const n = c.length;
          add((c[n - 1][0] + c[0][0]) / 2, (c[n - 1][1] + c[0][1]) / 2, 1);
          c.forEach((p) => add(p[0], p[1], 0));
        }
        while (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
        if (pts.length >= 3) cs.push(pts);
      });
      const adv = clamp(Math.round(g.advance), 0, 65535);
      M.adv = Math.max(M.adv, adv); M.sum += adv;
      if (!cs.length) { hmtx.u16(adv).u16(0); return; }
      const all = cs.flat();
      let x0 = 1e5, y0 = 1e5, x1 = -1e5, y1 = -1e5;
      all.forEach((p) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      hmtx.u16(adv).u16(x0);
      M.x0 = Math.min(M.x0, x0); M.x1 = Math.max(M.x1, x1); M.y0 = Math.min(M.y0, y0); M.y1 = Math.max(M.y1, y1);
      M.lsb = Math.min(M.lsb, x0); M.rsb = Math.min(M.rsb, adv - x1); M.ext = Math.max(M.ext, x1);
      M.pts = Math.max(M.pts, all.length); M.cts = Math.max(M.cts, cs.length);
      glyf.u16(cs.length).u16(x0).u16(y0).u16(x1).u16(y1);
      let e = -1;
      cs.forEach((c) => { e += c.length; glyf.u16(e); });
      glyf.u16(0);
      const xs = new Buf(256), ys = new Buf(256);
      let px = 0, py = 0;
      all.forEach((p, i) => {
        const dx = p[0] - px, dy = p[1] - py;
        let f = p[2] | (i === 0 ? 0x40 : 0); // 0x40: 겹친 획 허용
        if (dx === 0) f |= 0x10; else if (Math.abs(dx) < 256) { f |= 2 | (dx > 0 ? 0x10 : 0); xs.u8(Math.abs(dx)); } else xs.u16(dx);
        if (dy === 0) f |= 0x20; else if (Math.abs(dy) < 256) { f |= 4 | (dy > 0 ? 0x20 : 0); ys.u8(Math.abs(dy)); } else ys.u16(dy);
        glyf.u8(f);
        px = p[0]; py = p[1];
      });
      glyf.bytes(xs.out()).bytes(ys.out());
      while (glyf.n % 4) glyf.u8(0);
    });
    loca.u32(glyf.n);

    // cmap: 연속된 글자를 한 구간으로 묶는다. (한글 11,172자 = 1구간)
    const segs = [];
    list.forEach((g, i) => {
      if (!i) return;
      const l = segs[segs.length - 1];
      if (l && l.end + 1 === g.code) l.end = g.code; else segs.push({ start: g.code, end: g.code, gid: i });
    });
    const s4 = [...segs];
    if (!s4.length || s4[s4.length - 1].end !== 0xffff) s4.push({ start: 0xffff, end: 0xffff, gid: 0 });
    const pow = (n) => { const e = Math.floor(Math.log2(n)); return [2 ** e, e]; };
    const f4 = new Buf(), [p2, ex] = pow(s4.length);
    f4.u16(4).u16(16 + 8 * s4.length).u16(0).u16(s4.length * 2).u16(p2 * 2).u16(ex).u16((s4.length - p2) * 2);
    s4.forEach((s) => f4.u16(s.end)); f4.u16(0);
    s4.forEach((s) => f4.u16(s.start));
    s4.forEach((s) => f4.u16((s.gid - s.start) & 0xffff));
    s4.forEach(() => f4.u16(0));
    const cmap = new Buf().u16(0).u16(2);
    cmap.u16(0).u16(3).u32(20).u16(3).u16(1).u32(20).bytes(f4.out());

    const count = list.length;
    const head = new Buf().u32(0x10000).u32(0x10000).u32(0).u32(0x5f0f3cf5).u16(3).u16(upm);
    const t = Math.floor((opt.date || new Date()).getTime() / 1000) + 2082844800;
    head.u32(Math.floor(t / 2 ** 32)).u32(t % 2 ** 32).u32(Math.floor(t / 2 ** 32)).u32(t % 2 ** 32);
    head.u16(M.x0).u16(M.y0).u16(M.x1).u16(M.y1).u16(0).u16(8).u16(2).u16(1).u16(0);
    const hhea = new Buf().u32(0x10000).u16(asc).u16(-desc).u16(0).u16(M.adv).u16(M.lsb).u16(M.rsb).u16(M.ext).u16(1).u16(0).u16(0);
    for (let i = 0; i < 5; i++) hhea.u16(0);
    hhea.u16(count);
    const maxp = new Buf().u32(0x10000).u16(count).u16(M.pts).u16(M.cts).u16(0).u16(0).u16(2);
    for (let i = 0; i < 8; i++) maxp.u16(0);

    const codes = list.slice(1).map((g) => g.code);
    const winAsc = Math.max(asc, M.y1), winDesc = Math.max(desc, -M.y0);
    const os2 = new Buf().u16(4).u16(Math.round(M.sum / count)).u16(400).u16(5).u16(0);
    [650, 600, 0, 75, 650, 600, 0, 350, 50, 300].forEach((v) => os2.u16(v));
    os2.u16(0);
    for (let i = 0; i < 10; i++) os2.u8(0);
    // 라틴, 일반 문장부호(31), 한글 호환 자모(52), 한글 음절(56)
    os2.u32(0x80000003).u32((1 << 20) | (1 << 24)).u32(0).u32(0).tag('MODU').u16(0x40)
      .u16(codes[0] || 0).u16(codes[codes.length - 1] || 0).u16(asc).u16(-desc).u16(0).u16(winAsc).u16(winDesc)
      .u32((1 << 19) | 1).u32(0).u16(450).u16(640).u16(0).u16(32).u16(1);

    const recs = [];
    // PostScript 이름은 영문/숫자만 허용되므로, 한글 이름은 고유한 코드로 바꿔 다른 폰트와 겹치지 않게 한다.
    let hash = 0;
    for (const c of family) hash = (hash * 31 + c.codePointAt(0)) >>> 0;
    const ascii = family.replace(/[^A-Za-z0-9]/g, '');
    const ps = (/[^\x20-\x7e]/.test(family) || !ascii ? `ModuFont${ascii.slice(0, 30)}${hash.toString(16)}` : ascii) + '-' + style;
    const names = (fam) => [[1, fam], [2, style], [3, `${ps};${t}`], [4, fam], [5, 'Version 1.000'], [6, ps]];
    names(family).forEach(([id, s]) => recs.push([3, 1, 0x409, id, s]));
    names(familyKo).forEach(([id, s]) => recs.push([3, 1, 0x412, id, s]));
    const name = new Buf().u16(0).u16(recs.length).u16(6 + 12 * recs.length), str = new Buf();
    recs.forEach(([p, e, l, id, s]) => {
      name.u16(p).u16(e).u16(l).u16(id).u16(s.length * 2).u16(str.n);
      for (let i = 0; i < s.length; i++) str.u16(s.charCodeAt(i));
    });
    name.bytes(str.out());
    const post = new Buf().u32(0x30000).u32(0).u16(-100).u16(50).u32(0).u32(0).u32(0).u32(0).u32(0);
    const gasp = new Buf().u16(1).u16(1).u16(0xffff).u16(0x000f);

    const tables = { 'OS/2': os2, cmap, gasp, glyf, head, hhea, hmtx, loca, maxp, name, post };
    const tags = Object.keys(tables).sort((a, b) => (a < b ? -1 : 1));
    const sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + (((b[i] << 24) | ((b[i + 1] || 0) << 16) | ((b[i + 2] || 0) << 8) | (b[i + 3] || 0)) >>> 0)) >>> 0; return s; };
    const [q2, qe] = pow(tags.length);
    const dir = new Buf().u32(0x10000).u16(tags.length).u16(q2 * 16).u16(qe).u16((tags.length - q2) * 16);
    const body = new Buf(glyf.n + 200000);
    let off = 12 + 16 * tags.length, headAt = 0;
    tags.forEach((k) => {
      const b = tables[k].out();
      if (k === 'head') headAt = off + body.n;
      dir.tag(k).u32(sum(b)).u32(off + body.n).u32(b.length);
      body.bytes(b);
      while (body.n % 4) body.u8(0);
    });
    const file = dir.bytes(body.out()).out();
    const adj = (0xb1b0afba - sum(file)) >>> 0;
    new DataView(file.buffer).setUint32(headAt + 8, adj);
    return file.buffer;
  }

  return { N, CHO, JUNG, JONG, NEUTRAL, compose, decompose, rasterPath, rasterStrokes, traceField, contoursToPath, makePart, splitField, splitDrawing, DEFAULT_BASELINE, preparePage, extractCell, createBuilder, buildTTF };
});
