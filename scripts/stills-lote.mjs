// PUBLICO=<pasta> usa uma pasta pública menor que projetos/ (evita copiar todos os vídeos a cada execução).
// Stills em lote com um único bundle: node scripts/stills-lote.mjs <Composicao> <pasta-saida> <quadro> [quadro...] (rode na raiz do repo)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const raiz = process.cwd();
const [comp, saida, ...quadros] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.join(raiz, 'src/index.ts'), publicDir: process.env.PUBLICO ?? path.join(raiz, 'projetos')});
const composition = await selectComposition({serveUrl, id: comp});
for (const q of quadros) {
  const f = Number(q);
  await renderStill({serveUrl, composition, frame: f, output: path.join(saida, `${comp}_q${String(f).padStart(4, '0')}.png`)});
  console.log('ok', comp, f);
}
