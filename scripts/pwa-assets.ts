// Ikoner för "Lägg till på hemskärmen".
// Kör `npm run pwa-assets` efter att logotypen eller standardfärgerna ändrats.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { logoSvg } from '../src/theme/logo.ts';

// Standardpaletten (salvia) i styles/theme.css. Ikoner kan inte följa användarens palett.
const COLORS = {
  linen: '#aebfa6',
  logo: { cover: '#4f6b4a', spine: '#3d5439', band: '#b8462f' },
};

/** Logotypen som inre <svg>, placerad i en kvadrat med sidan size och mitten i (cx, cy). */
function placedLogo(cx: number, cy: number, size: number) {
  return logoSvg(COLORS.logo).replace('<svg ', `<svg x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" `);
}

// Diskret linnestruktur, samma idé som --mk-weave i theme.css
const weave = (w: number, h: number) => `
  <filter id="v"><feTurbulence type="fractalNoise" baseFrequency=".85 .012" numOctaves="2" seed="2"/><feColorMatrix type="saturate" values="0"/></filter>
  <filter id="h"><feTurbulence type="fractalNoise" baseFrequency=".012 .85" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/></filter>
  <rect width="${w}" height="${h}" filter="url(#v)" opacity=".07"/>
  <rect width="${w}" height="${h}" filter="url(#h)" opacity=".06"/>`;

/** Fyrkantig ikon på linnebakgrund. logoScale är logotypens andel av sidan. */
function filledIcon(size: number, logoScale: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" fill="${COLORS.linen}"/>
  ${weave(size, size)}
  ${placedLogo(size / 2, size / 2, size * logoScale)}
</svg>`;
}

function transparentIcon(size: number) {
  return logoSvg(COLORS.logo).replace('<svg ', `<svg width="${size}" height="${size}" `);
}

async function main() {
  const png = (svg: string, file: string) => sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  const out = new URL('../public/', import.meta.url).pathname;
  await mkdir(`${out}icons`, { recursive: true });

  await Promise.all([
    png(transparentIcon(192), `${out}icons/icon-192.png`),
    png(transparentIcon(512), `${out}icons/icon-512.png`),
    // Maskable: Android beskär till cirkel e.d., logotypen måste ligga inom de mittersta 80 %.
    png(filledIcon(512, 0.62), `${out}icons/icon-maskable-512.png`),
    // iOS rundar hörnen själv och vill ha en ogenomskinlig ikon.
    png(filledIcon(180, 0.78), `${out}apple-touch-icon.png`),
  ]);

  console.log('4 ikoner skrivna till public/');
}

await main();
