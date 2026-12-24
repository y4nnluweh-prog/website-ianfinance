/**
 * IAN Fintech — AI Anti-Slop Engine (v4.0)
 * Memeriksa dan membersihkan teks UI, copywriting landing page, dan output AI
 * dari kalimat klise, filler repetitif, dan gaya bahasa robotik.
 */

const SLOP_PHRASES = [
  'di era digital yang serba cepat',
  'di era modern ini',
  'solusi inovatif terdepan',
  'revolusioner',
  'mengubah permainan',
  'game changer',
  'tidak dapat dipungkiri',
  'seperti yang kita ketahui bersama',
  'dengan kata lain',
  'secara keseluruhan',
  'kesimpulannya',
  'dalam dunia yang terus berkembang',
  'tingkatkan ke level berikutnya',
  'buka potensi penuh',
  'pengalaman yang tak tertandingi',
  'kami hadir untuk membantu anda',
  'jangan ragu untuk',
  'seamless',
  'cutting-edge',
  'synergy',
  'leverage',
];

export function auditCopyAntiSlop(text = '') {
  const clean = String(text || '').trim();
  if (!clean) {
    return { score: 100, status: 'OK', findings: [], cleaned: '' };
  }

  const lower = clean.toLowerCase();
  const findings = [];
  for (const phrase of SLOP_PHRASES) {
    if (lower.includes(phrase)) {
      findings.push(phrase);
    }
  }

  const words = lower.match(/[a-z0-9]+/gi) || [];
  const freq = {};
  for (const w of words) {
    if (w.length >= 5) freq[w] = (freq[w] || 0) + 1;
  }
  const repeated = Object.entries(freq)
    .filter(([, count]) => count >= 4)
    .map(([w, count]) => `${w} (${count}x)`);

  const penalty = Math.min(80, findings.length * 15 + repeated.length * 8);
  const score = Math.max(20, 100 - penalty);

  return {
    score,
    status: score >= 85 ? 'CLEAN' : score >= 60 ? 'REVIEW' : 'SLOP_DETECTED',
    findings,
    repeated,
    summary: findings.length === 0 && repeated.length === 0
      ? 'Copy natural, padat, dan bebas klise AI.'
      : `Ditemukan ${findings.length} frasa klise dan ${repeated.length} kata berulang.`,
  };
}

export function cleanCopyAntiSlop(text = '') {
  let out = String(text || '');
  for (const phrase of SLOP_PHRASES) {
    const re = new RegExp(phrase, 'gi');
    out = out.replace(re, '').replace(/\s{2,}/g, ' ').trim();
  }
  return out;
}

if (typeof window !== 'undefined') {
  window.IANAntiSlop = { audit: auditCopyAntiSlop, clean: cleanCopyAntiSlop };
}
