/**
 * Anti-Slop & Pre-Publish Quality Gate.
 * Mengecek placeholder bocor, URL berbahaya, SEO kosong, warna logo pink terlarang,
 * dan kualitas teks Indonesia santai sebelum website dipublish ke publik.
 */

const SLOP_PATTERNS = [
  /lorem ipsum/i,
  /TODO/i,
  /FIXME/i,
  /\[NAMA\]/i,
  /\[URL\]/i,
  /GANTI_DENGAN/i,
  /example\.com/i,
  /javascript:/i,
];

function isPinkishHex(hex) {
  if (!hex || typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r > 205 && g < 165 && b > 140;
}

export function runAntiSlopAudit(config) {
  const issues = [];
  if (!config || typeof config !== "object") {
    return [{ level: "error", area: "Global", msg: "Data konfigurasi kosong atau rusak." }];
  }

  // 1) Placeholder / slop text check
  const raw = JSON.stringify(config);
  for (const re of SLOP_PATTERNS) {
    if (re.test(raw)) {
      issues.push({
        level: "warn",
        area: "Konten",
        msg: `Ditemukan pola placeholder/berisiko (${re.source}). Cek ulang sebelum publish.`,
      });
    }
  }

  // 2) Branding & SEO completeness
  if (!config.branding?.name?.trim()) {
    issues.push({ level: "error", area: "Branding", msg: "Nama brand masih kosong." });
  }
  if (!config.seo?.title || config.seo.title.length < 10) {
    issues.push({ level: "warn", area: "SEO", msg: "Judul SEO terlalu pendek (idealnya 30–65 karakter)." });
  }
  if (!config.seo?.description || config.seo.description.length < 40) {
    issues.push({ level: "warn", area: "SEO", msg: "Meta description masih pendek. Isi minimal 50–155 karakter." });
  }

  // 3) Palette preference check (no pink in brand theme!)
  const theme = config.theme || {};
  ["mint", "babyBlue", "butterYellow", "softLavender", "darkNavy"].forEach((k) => {
    if (isPinkishHex(theme[k])) {
      issues.push({
        level: "warn",
        area: "Desain",
        msg: `Warna tema '${k}' (${theme[k]}) mengarah ke pink. Sesuai style IAN Fintech, pakai Mint / Baby Blue / Butter Yellow / Lavender / Navy.`,
      });
    }
  });

  // 4) Unsafe URL check
  const urlsToCheck = [
    ["Hero CTA Utama", config.hero?.primaryCtaUrl],
    ["Hero CTA Kedua", config.hero?.secondaryCtaUrl],
    ["Logo URL", config.branding?.logoUrl],
    ["Favicon URL", config.branding?.faviconUrl],
  ];
  for (const [label, url] of urlsToCheck) {
    if (url && !/^(https?:\/\/|\.\/|\.\.\/|\/|#|data:image\/)/i.test(String(url).trim())) {
      issues.push({ level: "error", area: "Keamanan", msg: `${label} memakai skema URL yang tidak aman: ${url}` });
    }
  }

  // 5) Hero headline check
  if (!config.hero?.headline || config.hero.headline.trim().length < 12) {
    issues.push({ level: "warn", area: "Hero", msg: "Headline utama hero masih terlalu singkat." });
  }

  return issues;
}
