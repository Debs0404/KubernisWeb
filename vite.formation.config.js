import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

function promoteFormationIndex() {
  return {
    name: 'promote-formation-index',
    writeBundle() {
      const outputRoot = resolve(__dirname, 'dist/formation');
      const nestedIndex = resolve(outputRoot, 'formation/index.html');
      const rootIndex = resolve(outputRoot, 'index.html');
      const nestedDir = resolve(outputRoot, 'formation');

      if (!existsSync(nestedIndex)) return;

      if (!existsSync(outputRoot)) {
        mkdirSync(outputRoot, { recursive: true });
      }

      writeFileSync(rootIndex, readFileSync(nestedIndex));
      rmSync(nestedDir, { recursive: true, force: true });
    }
  };
}

export default defineConfig({
  plugins: [promoteFormationIndex()],
  base: './',
  experimental: {
    renderBuiltUrl() {
      return { relative: true };
    }
  },
  build: {
    outDir: resolve(__dirname, 'dist/formation'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'formation/index.html'),
        'cours-maths/index': resolve(__dirname, 'cours-maths/index.html'),
        'cours-particuliers-maths-palaiseau/index': resolve(__dirname, 'cours-particuliers-maths-palaiseau/index.html'),
        'cours-maths-preparation-bac-palaiseau/index': resolve(__dirname, 'cours-maths-preparation-bac-palaiseau/index.html'),
        'cours-maths-groupe-palaiseau/index': resolve(__dirname, 'cours-maths-groupe-palaiseau/index.html')
      }
    }
  }
});
