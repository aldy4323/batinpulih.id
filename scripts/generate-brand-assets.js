import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "../public");

// 1. Favicon SVG (Teal Circle with White Leaf Icon)
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <circle cx="256" cy="256" r="240" fill="#0D9488" />
  <g transform="translate(106, 106) scale(12.5)" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
  </g>
</svg>`;

// 2. Full Brand Logo SVG (Icon + "batinpulih.id" text)
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="240" viewBox="0 0 800 240">
  <!-- Teal Circle Icon -->
  <circle cx="120" cy="120" r="100" fill="#0D9488" />
  <g transform="translate(57, 57) scale(5.25)" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
  </g>
  <!-- Text -->
  <text x="260" y="145" font-family="'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif" font-size="70" font-weight="800" fill="#0F172A">batinpulih.id</text>
</svg>`;

// 3. Open Graph Social Preview Image SVG (1200 x 630)
const ogImageSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F8FAFC"/>
      <stop offset="50%" stop-color="#F1F5F9"/>
      <stop offset="100%" stop-color="#E6F4F1"/>
    </linearGradient>
    <linearGradient id="cardGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F8FAFC"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#0D9488" flood-opacity="0.12"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bgGrad)"/>
  
  <!-- Subtle ambient decorative glow circles -->
  <circle cx="1050" cy="120" r="320" fill="#0D9488" opacity="0.08" />
  <circle cx="150" cy="520" r="280" fill="#93C5FD" opacity="0.08" />

  <!-- Main Card -->
  <rect x="80" y="70" width="1040" height="490" rx="32" fill="url(#cardGrad)" stroke="#CBD5E1" stroke-width="2" filter="url(#shadow)" />

  <!-- Brand Logo Header -->
  <g transform="translate(140, 130)">
    <!-- Teal Circle Badge -->
    <circle cx="55" cy="55" r="55" fill="#0D9488"/>
    <g transform="translate(20, 20) scale(2.9)" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
    </g>
    <!-- Brand Title -->
    <text x="135" y="70" font-family="'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif" font-size="52" font-weight="800" fill="#0F172A" letter-spacing="-1">batinpulih.id</text>
  </g>

  <!-- Divider line -->
  <line x1="140" y1="275" x2="1020" y2="275" stroke="#E2E8F0" stroke-width="2"/>

  <!-- Subtitle Tagline -->
  <text x="140" y="335" font-family="'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif" font-size="32" font-weight="700" fill="#0D9488">
    Ruang Aman Pemulihan Emosional untuk Perempuan
  </text>

  <!-- Description Body -->
  <text x="140" y="390" font-family="'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif" font-size="22" font-weight="500" fill="#475569">
    Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7,
  </text>
  <text x="140" y="425" font-family="'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif" font-size="22" font-weight="500" fill="#475569">
    dan 7-Day Healing Path. Pendampingan privat, aman &amp; terenkripsi.
  </text>

  <!-- Footer Badges -->
  <g transform="translate(140, 475)">
    <rect x="0" y="0" width="165" height="40" rx="20" fill="#CCFBF1" />
    <text x="82.5" y="25" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Inter', sans-serif" font-size="15" font-weight="700" fill="#0F766E">🔒 100% Privat</text>

    <rect x="180" y="0" width="165" height="40" rx="20" fill="#E0F2FE" />
    <text x="262.5" y="25" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Inter', sans-serif" font-size="15" font-weight="700" fill="#0369A1">🌿 Safe Space</text>

    <rect x="360" y="0" width="165" height="40" rx="20" fill="#FEE2E2" />
    <text x="442.5" y="25" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Inter', sans-serif" font-size="15" font-weight="700" fill="#B91C1C">🆘 SOS 24/7</text>
  </g>

  <!-- Website URL badge bottom right -->
  <text x="1020" y="500" text-anchor="end" font-family="'Plus Jakarta Sans', 'Inter', sans-serif" font-size="18" font-weight="600" fill="#64748B">batinpulih.id</text>
</svg>`;

console.log("Writing SVGs to public directory...");
fs.writeFileSync(path.join(publicDir, "favicon.svg"), faviconSvg);
fs.writeFileSync(path.join(publicDir, "logo.svg"), logoSvg);
fs.writeFileSync(path.join(publicDir, "og-image.svg"), ogImageSvg);

console.log("Converting SVGs to PNGs using macOS qlmanage/sips...");
try {
  // Convert og-image.svg -> og-image.png (1200x630)
  execSync(`qlmanage -t -s 1200 -o "${publicDir}" "${path.join(publicDir, "og-image.svg")}"`);
  if (fs.existsSync(path.join(publicDir, "og-image.svg.png"))) {
    fs.renameSync(path.join(publicDir, "og-image.svg.png"), path.join(publicDir, "og-image.png"));
  }

  // Convert favicon.svg -> favicon.png (512x512)
  execSync(`qlmanage -t -s 512 -o "${publicDir}" "${path.join(publicDir, "favicon.svg")}"`);
  if (fs.existsSync(path.join(publicDir, "favicon.svg.png"))) {
    fs.renameSync(path.join(publicDir, "favicon.svg.png"), path.join(publicDir, "favicon.png"));
  }

  // Convert logo.svg -> logo.png (800x240)
  execSync(`qlmanage -t -s 800 -o "${publicDir}" "${path.join(publicDir, "logo.svg")}"`);
  if (fs.existsSync(path.join(publicDir, "logo.svg.png"))) {
    fs.renameSync(path.join(publicDir, "logo.svg.png"), path.join(publicDir, "logo.png"));
  }

  // Create apple-touch-icon.png (180x180)
  execSync(
    `sips -z 180 180 "${path.join(publicDir, "favicon.png")}" --out "${path.join(publicDir, "apple-touch-icon.png")}"`,
  );

  // Create favicon-32.png and convert to favicon.ico using sips or copy
  execSync(
    `sips -z 32 32 "${path.join(publicDir, "favicon.png")}" --out "${path.join(publicDir, "favicon.ico")}"`,
  );

  console.log("Successfully generated all brand assets:");
  console.log("- public/favicon.svg");
  console.log("- public/favicon.png");
  console.log("- public/favicon.ico");
  console.log("- public/apple-touch-icon.png");
  console.log("- public/logo.svg");
  console.log("- public/logo.png");
  console.log("- public/og-image.svg");
  console.log("- public/og-image.png");
} catch (e) {
  console.error("Error generating asset images:", e);
}
