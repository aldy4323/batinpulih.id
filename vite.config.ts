import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import fs from "node:fs";
import path from "node:path";

function copyDirSync(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  nitro: {
    preset: "vercel",
    externals: {
      traceInclude: [
        "node_modules/tslib/**",
        "node_modules/tslib/**/*",
        "**/node_modules/tslib/**",
      ],
    },
    hooks: {
      compiled() {
        const rootDir = process.cwd();
        const srcTslib = path.join(rootDir, "node_modules", "tslib");
        const targets = [
          path.join(rootDir, ".vercel", "output", "functions", "__server.func", "node_modules", "tslib"),
          path.join(rootDir, ".output", "server", "node_modules", "tslib"),
        ];
        for (const targetTslib of targets) {
          const targetParent = path.dirname(targetTslib);
          if (fs.existsSync(targetParent)) {
            copyDirSync(srcTslib, targetTslib);
          }
        }
      },
    },
  },
  vite: {
    ssr: {
      noExternal: ["tslib"],
    },
    build: {
      target: ["es2020", "safari14"],
    },
  },
});
