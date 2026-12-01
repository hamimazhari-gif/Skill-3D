// Sentence timing -> shot cuts and word times, per language.
import EN from './data/sentence_times_en.json';
import ID from './data/sentence_times_id.json';

export const FPS = 30;
export const SHOTS = 12;
export const TAIL = 0.7; // hold after the last word

const DATA = {en: EN, id: ID};

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// Map a fraction of a sentence's letters to a time, spreading the letters over its voiced segments only.
export function voicedAt(s, f) {
  const segs = s.voiced && s.voiced.length ? s.voiced : [[s.start, s.end]];
  const V = segs.reduce((a, [x, y]) => a + y - x, 0);
  let r = f * V;
  for (const [x, y] of segs) { if (r < y - x - 1e-6) return x + r; r -= y - x; }
  return segs[segs.length - 1][1];
}

// Time of the letter at offset `before` (letters only) inside sentence s. When the sentence has as many
// punctuation-separated phrases as voiced segments, each phrase is placed in its own segment; otherwise the
// letters are spread over the voiced parts.
export function letterTime(s, before) {
  const toks = s.text.split(/\s+/).filter(Boolean);
  const phrases = []; let cur = 0;
  toks.forEach((tk, i) => { cur += norm(tk).replace(/ /g, '').length; if (/[,.!?…:;]["”']?$/.test(tk) || i === toks.length - 1) { phrases.push(cur); cur = 0; } });
  const total = phrases.reduce((a, b) => a + b, 0) || 1;
  const segs = s.voiced && s.voiced.length ? s.voiced : [[s.start, s.end]];
  if (phrases.length === segs.length) {
    let acc = 0;
    for (let i = 0; i < phrases.length; i++) {
      if (before < acc + phrases[i] || i === phrases.length - 1) return segs[i][0] + (segs[i][1] - segs[i][0]) * Math.min(1, (before - acc) / phrases[i]);
      acc += phrases[i];
    }
  }
  return voicedAt(s, before / total);
}

export function makeTiming(lang) {
  const d = DATA[lang];
  const S = d.sentences;
  const total = d.duration + TAIL;
  const CUTS = [0];
  for (let k = 2; k <= SHOTS; k++) {
    const i = S.findIndex((s) => s.shot === k);
    CUTS.push((S[i - 1].end + S[i].start) / 2);
  }
  CUTS.push(total);
  // time of the start of a word inside sentence si (proportional by letters over the voiced parts, pauses skipped)
  function wt(si, word, occ = 0) {
    const s = S[si];
    const text = norm(s.text);
    const letters = text.replace(/ /g, '');
    let idx = -1, from = 0;
    const w = norm(word);
    for (let k = 0; k <= occ; k++) { idx = text.indexOf(w, from); from = idx + 1; }
    if (idx < 0) throw new Error(`word "${word}" not in sentence ${si} (${lang})`);
    const before = text.slice(0, idx).replace(/ /g, '').length;
    return letterTime(s, before);
  }
  function shotOf(t) { for (let k = SHOTS; k >= 1; k--) if (t >= CUTS[k - 1]) return k; return 1; }
  return {S, total, CUTS, wt, shotOf, frames: Math.ceil(total * FPS)};
}

// Word events: [sentenceIndex, word, occurrence]. Story: "Kenapa pesawat bisa terbang" (Indonesian only; en mirrors id).
const EV_ID = {
  ampun: [0, 'ampun'], besi: [0, 'besi'], terbang0: [0, 'terbang'], emak: [1, 'emak'], terbesar: [2, 'terbesar'], ton: [2, 'ton'], gajah: [3, 'gajah'],
  bagaimana: [4, 'bagaimana'], melayang: [4, 'melayang'], empat: [5, 'empat'], tambang: [5, 'tambang'],
  berat: [6, 'berat'], hambatan: [7, 'hambatan'], mesin: [8, 'mesin'], angkat: [9, 'angkat'], atas9: [9, 'atas'],
  sayap: [10, 'sayap'], melengkung: [11, 'melengkung'], miring: [11, 'miring'], cepat: [12, 'cepat'], rendah: [12, 'rendah'], tinggi: [13, 'tinggi'], membelokkan: [14, 'membelokkan'], bawah14: [14, 'bawah'],
  hasilnya: [15, 'hasilnya'], terdorong: [15, 'terdorong'], buktikan: [16, 'membuktikannya'], kertas: [17, 'kertas'], tiup: [17, 'tiup'], naik: [18, 'naik'],
  kecepatan: [19, 'kecepatan'], landasan: [20, 'landasan'], duaRatus: [20, 'dua'], terangkat: [20, 'terangkat'], memanfaatkan: [21, 'memanfaatkannya'],
  ketakutan: [22, 'ketakutan'], sepuluh: [23, 'sepuluh'], pulas: [23, 'pulas'], oleh: [23, 'oleh'], pernah: [24, 'pernah'], degdegan: [25, 'deg'], komentar: [26, 'komentar'],
};
export const EV = Object.fromEntries(Object.entries(EV_ID).map(([k, v]) => [k, {id: v, en: v}]));

const L_ID = {ton: '500+ TON', lift: 'ANGKAT', weight: 'BERAT', thrust: 'DORONG', drag: 'HAMBAT', fast: 'CEPAT • TEKANAN RENDAH', slow: 'TEKANAN TINGGI', down: 'UDARA KE BAWAH', up: 'TERDORONG KE ATAS',
  speed: '±250–300 KM/JAM', question: 'APA YANG BIKIN KAMU DEG-DEGAN?', comment: 'TULIS DI KOMENTAR!'};
export const LABELS = {id: L_ID, en: L_ID};
