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

// Word events: [sentenceIndex, word, occurrence]. Story: "Kenapa cuma aku yang digigit nyamuk" (Indonesian only; en mirrors id).
const EV_ID = {
  pasti: [0, 'pasti'], duduk: [1, 'duduk'], digigit: [1, 'digigit'], kenapa: [2, 'kenapa'], aku2: [2, 'aku'],
  darahmu: [3, 'darahmu'], manis: [3, 'manis'], mitos: [4, 'mitos'], merasakan: [5, 'merasakan'], alasan: [6, 'alasan'],
  betina: [7, 'betina'], protein: [8, 'protein'], telur: [8, 'telur'], jantan: [9, 'jantan'], bunga: [9, 'bunga'], santai: [10, 'santai'],
  tiga: [11, 'tiga'], radar: [11, 'radar'], napas: [12, 'napas'], karbon: [13, 'karbon'], jejak: [14, 'jejaknya'], puluhan: [14, 'puluhan'], besar: [15, 'besar'], hamil: [15, 'hamil'],
  panas: [16, 'panas'], olahraga: [17, 'olahraga'], iklan: [18, 'iklan'], makan: [18, 'makan'],
  bau: [19, 'bau'], bakteri: [20, 'bakteri'], penelitian: [21, 'penelitian'], menarik: [21, 'menarik'], bertahun: [21, 'bertahun'],
  ditakdirkan: [22, 'ditakdirkan'], favorit: [22, 'favorit'], buruk: [23, 'buruknya'], baik: [24, 'baiknya'], lotion: [25, 'lotion'], lengan: [25, 'lengan'], menguras: [25, 'menguras'], menutup: [25, 'menutup'], mendaur: [25, 'mendaur'], demam: [25, 'demam'],
  terlindungi: [26, 'terlindungi'], pindah: [26, 'pindah'], lho: [27, 'lho'], sekarang: [27, 'sekarang'], siapa: [28, 'siapa'], tag: [29, 'tag'],
};
export const EV = Object.fromEntries(Object.entries(EV_ID).map(([k, v]) => [k, {id: v, en: v}]));

const L_ID = {betina: 'BETINA ♀', jantan: 'JANTAN ♂', co2: 'CO₂', makan: 'MAKAN DI SINI!', menu: 'ORANG INI WANGINYA ENAK!', guras: 'MENGURAS', tutup: 'MENUTUP', daur: 'MENDAUR ULANG',
  question: 'SIAPA KORBAN NYAMUK DI GENGMU?', comment: 'TAG ORANGNYA!'};
export const LABELS = {id: L_ID, en: L_ID};
