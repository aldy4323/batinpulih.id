import fs from "fs";
import path from "path";

const staticDir = ".vercel/output/static";
const assetsDir = path.join(staticDir, "assets");
const configPath = ".vercel/output/config.json";

if (fs.existsSync(assetsDir)) {
  const files = fs.readdirSync(assetsDir);
  const mainJs = files.find((f) => f.startsWith("index-") && f.endsWith(".js"));
  const mainCss = files.find((f) => f.startsWith("styles-") && f.endsWith(".css"));

  const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Teman Pulih — Ruang Aman Pemulihan Emosional untuk Perempuan</title>
    <meta name="description" content="Jurnal emosi terstruktur, SOS pertolongan pertama panik 24/7, dan 7-Day Healing Path. Aman, privat, dan terenkripsi." />
    <link rel="icon" href="/favicon.ico" type="image/x-icon" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" />
    ${mainCss ? `<link rel="stylesheet" href="/assets/${mainCss}" />` : ""}
  </head>
  <body>
    <div id="root"></div>
    ${mainJs ? `<script type="module" src="/assets/${mainJs}"></script>` : ""}
  </body>
</html>`;

  fs.writeFileSync(path.join(staticDir, "index.html"), html);
  console.log("✔ Static index.html generated successfully in .vercel/output/static/index.html");
} else {
  console.warn("⚠ .vercel/output/static/assets directory not found");
}

if (fs.existsSync(configPath)) {
  const rawConfig = fs.readFileSync(configPath, "utf8");
  const config = JSON.parse(rawConfig);
  if (Array.isArray(config.routes)) {
    config.routes = config.routes.map((route) => {
      if (route.dest === "/__server") {
        return { ...route, dest: "/index.html" };
      }
      return route;
    });
  }
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  console.log("✔ Vercel output config.json patched for universal SPA routing: dest -> /index.html");
}
