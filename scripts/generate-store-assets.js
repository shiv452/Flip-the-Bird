import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const projectRoot = process.cwd();
const output = (...segments) => path.join(projectRoot, ...segments);
const svg = await readFile(output('public', 'icon.svg'));
const foregroundSvg = await readFile(output('public', 'icon-foreground.svg'));
const iconPng = (size) => sharp(svg).resize(size, size).png().toBuffer();
const foregroundPng = (size) => sharp(foregroundSvg).resize(size, size).png().toBuffer();

await mkdir(output('assets'), { recursive: true });
await sharp(svg).resize(1024, 1024).png().toFile(output('assets', 'icon.png'));
await sharp(svg).resize(512, 512).png().toFile(output('assets', 'play-store-icon-512.png'));
await sharp({ create: { width: 2732, height: 2732, channels: 4, background: '#101624' } })
  .composite([{ input: await iconPng(900), left: 916, top: 916 }])
  .png()
  .toFile(output('assets', 'splash.png'));

for (const size of [180, 192, 512]) {
  await sharp(svg).resize(size, size).png().toFile(output('public', `icon-${size}.png`));
}

const androidRoot = output('android', 'app', 'src', 'main', 'res');
try {
  await access(androidRoot);
  const launcherSizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  const foregroundSizes = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };
  for (const [density, size] of Object.entries(launcherSizes)) {
    const directory = output('android', 'app', 'src', 'main', 'res', `mipmap-${density}`);
    await mkdir(directory, { recursive: true });
    const icon = await iconPng(size);
    await writeFile(path.join(directory, 'ic_launcher.png'), icon);
    await writeFile(path.join(directory, 'ic_launcher_round.png'), icon);
    await writeFile(path.join(directory, 'ic_launcher_foreground.png'), await foregroundPng(foregroundSizes[density]));
  }
  await writeFile(
    output('android', 'app', 'src', 'main', 'res', 'values', 'ic_launcher_background.xml'),
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#101624</color>\n</resources>\n',
  );
} catch {
  console.log('Android project not generated yet; Android launcher icons will be added when assets are generated again.');
}

let iosIconDirectory = output('assets', 'AppIcon.appiconset');
try {
  await access(output('ios', 'App', 'App'));
  iosIconDirectory = output('ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
} catch {
  // Keep the App Store icon catalog ready in assets/ until the iOS project is generated.
}
const iosImages = [
  ['iphone', '20x20', '2x', 40], ['iphone', '20x20', '3x', 60],
  ['iphone', '29x29', '2x', 58], ['iphone', '29x29', '3x', 87],
  ['iphone', '40x40', '2x', 80], ['iphone', '40x40', '3x', 120],
  ['iphone', '60x60', '2x', 120], ['iphone', '60x60', '3x', 180],
  ['ipad', '20x20', '1x', 20], ['ipad', '20x20', '2x', 40],
  ['ipad', '29x29', '1x', 29], ['ipad', '29x29', '2x', 58],
  ['ipad', '40x40', '1x', 40], ['ipad', '40x40', '2x', 80],
  ['ipad', '76x76', '1x', 76], ['ipad', '76x76', '2x', 152],
  ['ipad', '83.5x83.5', '2x', 167],
  ['ios-marketing', '1024x1024', '1x', 1024],
];
await mkdir(iosIconDirectory, { recursive: true });
const iosManifest = [];
for (const [idiom, size, scale, pixels] of iosImages) {
  const filename = `AppIcon-${pixels}.png`;
  await sharp(svg).resize(pixels, pixels).png().toFile(path.join(iosIconDirectory, filename));
  iosManifest.push({ size, idiom, filename, scale });
}
await writeFile(
  path.join(iosIconDirectory, 'Contents.json'),
  `${JSON.stringify({ images: iosManifest, info: { version: 1, author: 'xcode' } }, null, 2)}\n`,
);

console.log('Generated store artwork, PWA icons, Android launch icons, and the iOS AppIcon catalog.');
