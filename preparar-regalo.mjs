// Ejecutar con «node preparar-regalo.mjs» después de editar la postal.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = dirname(fileURLToPath(import.meta.url));
const dist = join(base, 'navidad-contigo', 'dist');
const salida = join(base, 'Navidad para ti.html');
const leer = nombre => readFileSync(join(dist, nombre), 'utf8');
const tipos = {
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.js': 'text/javascript;charset=utf-8',
};

function incrustar(ruta) {
  const tipo = tipos[extname(ruta).toLowerCase()];
  if (!tipo) throw new Error(`Formato desconocido en ${ruta}`);
  const datos = readFileSync(join(dist, ruta)).toString('base64');
  return `data:${tipo};base64,${datos}`;
}

const licencias = readdirSync(join(dist, 'assets'))
  .filter(nombre => /OFL.*\.txt$/i.test(nombre))
  .sort()
  .map(nombre => `<!-- ${nombre}\n${leer(join('assets', nombre))}\n-->`)
  .join('\n');
if (!licencias) throw new Error('Faltan las licencias OFL de las fuentes.');

const css = ['estilos.css','sobre.css','sorpresas.css'].map(leer).join('\n').replace(
  /url\(\s*(['"]?)(assets\/[\w.-]+)\1\s*\)/gi,
  (_, comilla, ruta) => `url("${incrustar(ruta)}")`
);

// La URL de datos del script conserva el comportamiento de defer.
const html = leer('index.html')
  .replace(/(?:<link rel="stylesheet" href="[a-z]+\.css">\s*)+/i,
    () => `<style>\n${css}\n</style>\n${licencias}`)
  .replace(/\b(src|srcset|poster|href)=(["'])(assets\/[\w.-]+|magia\.js|postal\.js)\2/gi,
    (_, atributo, comilla, ruta) => `${atributo}="${incrustar(ruta)}"`);

if (!html.includes(licencias) || !html.includes('data:text/javascript;') ||
    /(?:url\(\s*|\b(?:src|srcset|poster|href)=)["']?assets\//i.test(html)) {
  throw new Error('Hay archivos sin incrustar. Revisa las rutas de index.html y estilos.css.');
}
writeFileSync(salida, html, 'utf8');
console.log(`${salida} (${Buffer.byteLength(html)} bytes)`);
