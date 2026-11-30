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

// Word events: [sentenceIndex, word, occurrence]. Story: "Gali lubang tembus Bumi" (Indonesian only; en mirrors id).
const EV_ID = {
  ma: [0, 'ma'], gali: [0, 'gali'], tiket: [0, 'tiket'], jenius: [1, 'jenius'], bawah: [2, 'bawah'],
  kerak: [3, 'kerak'], tinggal: [3, 'tinggal'], lima: [4, 'lima'], pegunungan: [4, 'pegunungan'],
  terdalam: [5, 'terdalam'], duaBelas: [5, 'dua'], dihentikan: [6, 'dihentikan'], panas: [6, 'panas'], seratus: [6, 'seratus'],
  baru: [7, 'baru'], oven: [7, 'oven'], mantel: [8, 'mantel'], tebalnya: [9, 'tebalnya'], duaRibu: [9, 'dua'], batuan: [10, 'batuan'], dodol: [10, 'dodol'], diaduk: [10, 'diaduk'],
  inti: [11, 'inti'], cair: [12, 'cair'], dalamnya: [13, 'dalamnya'], padat: [13, 'padat'], limaRibu: [13, 'lima'], matahari: [14, 'matahari'],
  andaikan: [15, 'andaikan'], melompat: [15, 'melompat'], meluncur: [16, 'meluncur'], empat: [16, 'empat'], bandara: [17, 'bandara'],
  indonesia: [18, 'indonesia'], serikat: [18, 'serikat'], selatan: [19, 'selatan'], kolombia: [19, 'kolombia'], hola: [20, 'hola'], lho: [21, 'lho'], york: [21, 'york'],
  kalau: [22, 'kalau'], negara: [22, 'negara'],
};
export const EV = Object.fromEntries(Object.entries(EV_ID).map(([k, v]) => [k, {id: v, en: v}]));

const L_ID = {ask: '"MAU NGAPAIN?"', crust: 'KERAK', mantle: 'MANTEL', outer: 'INTI LUAR', inner: 'INTI DALAM', record: 'REKOR MANUSIA: ±12 KM', km5: '±5 KM (LAUT)', km40: 'PULUHAN KM (GUNUNG)',
  c180: '180°C', c6000: '±6.000°C', sun: 'PERMUKAAN MATAHARI ±5.500°C', airport: 'KE BANDARA: 1 JAM+', fall: 'TEMBUS BUMI: 42 MENIT', indo: 'INDONESIA', col: 'KOLOMBIA', usa: 'AMERIKA SERIKAT',
  question: 'MAU MUNCUL DI NEGARA MANA?'};
export const LABELS = {id: L_ID, en: L_ID};
