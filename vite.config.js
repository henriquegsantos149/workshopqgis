import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { icons } from 'lucide';

// Troca cada <i data-lucide="nome"> pelo SVG já no build.
// Assim a página não baixa a biblioteca inteira de ícones no navegador.
function inlineIcons() {
  const pascal = name => name.split('-').map(p => p[0].toUpperCase() + p.slice(1)).join('');
  return {
    name: 'inline-icons',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace(/<i data-lucide="([^"]+)"([^>]*)><\/i>/g, (_, name, rest) => {
        const icon = icons[pascal(name)];
        if (!icon) throw new Error(`Ícone não encontrado no lucide: ${name}`);
        const extra = (rest.match(/class="([^"]*)"/) || [])[1];
        const attrs = rest.replace(/\s*class="[^"]*"/, '').replace(/\s*aria-hidden="true"/, '');
        const body = icon.map(([tag, a]) =>
          `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
        return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${attrs} class="lucide lucide-${name}${extra ? ` ${extra}` : ''}">${body}</svg>`;
      })
    }
  };
}

// Coloca o CSS e o attribution.js dentro do HTML: a primeira tela aparece
// sem esperar nenhum outro arquivo. A captura de UTM continua sendo a
// primeira coisa a rodar, antes do GTM e do pixel.
function inlineCritical() {
  return {
    name: 'inline-critical',
    enforce: 'post',
    apply: 'build',
    generateBundle(_, bundle) {
      const attribution = readFileSync(new URL('./public/attribution.js', import.meta.url), 'utf8');
      const inlined = new Set();
      for (const file of Object.values(bundle)) {
        if (!file.fileName.endsWith('.html')) continue;
        file.source = String(file.source)
          .replace(/<script src="\/attribution\.js"><\/script>/, () => `<script>\n${attribution}</script>`)
          .replace(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/g, (_, name) => {
            inlined.add(name);
            return `<style>${bundle[name].source}</style>`;
          });
      }
      for (const name of inlined) delete bundle[name];
    }
  };
}

export default defineConfig({
  plugins: [inlineIcons(), inlineCritical()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        matricula: fileURLToPath(new URL('./matricula/index.html', import.meta.url))
      }
    }
  },
  server: {
    port: 3000,
    open: true
  }
});
