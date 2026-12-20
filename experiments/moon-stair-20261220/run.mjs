import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
const mode = process.argv[2],
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: 'chrome' }),
    headless: true,
  });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e));
  await page.setContent(
    '<meta charset="utf-8"><canvas width="1920" height="1080"></canvas>',
  );
  await page.addScriptTag({
    path: fileURLToPath(new URL('./draw.js', import.meta.url)),
  });
  await page.evaluate(
    async (url) => {
      moon.src = url;
      await moon.decode();
      await document.fonts.ready;
    },
    'data:image/png;base64,' +
      readFileSync(new URL('./moon.png', import.meta.url)).toString('base64'),
  );
  const frame = async (t, alt = 0) =>
    Buffer.from(
      await page.evaluate((param) => draw(param), [t, alt]),
      'base64',
    );
  let caps = await page.evaluate(() => captions);
  writeFileSync('cues.json', JSON.stringify(caps, null, 2));
  if (mode === 'stills') {
    for (let t of [
      1.1, 5.5, 9, 13, 16, 19.7, 22.89, 26, 28.74, 31.6, 34.17, 38.22, 39.25,
      42.7, 45.54, 49.08, 55.5,
    ])
      writeFileSync(`key-${t}.jpg`, await frame(t));
    writeFileSync('alt.jpg', await frame(28.74, 1));
  } else {
    let preview = mode === 'preview',
      start = preview ? 42 : 0,
      dur = preview ? 10 : 58,
      output = preview ? 'preview.mp4' : '听见一座楼梯.mp4';
    const ff = spawn(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-framerate',
        '30',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-ss',
        String(start),
        '-t',
        String(dur),
        '-i',
        'score.wav',
        '-c:v',
        'libx264',
        '-threads',
        '6',
        '-crf',
        '16',
        '-preset',
        'veryfast',
        '-pix_fmt',
        'yuv420p',
        '-vf',
        'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-c:a',
        'aac',
        '-b:a',
        '256k',
        '-movflags',
        '+faststart',
        output,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    );
    let done = once(ff, 'close');
    for (let n = 0; n < dur * 30; n++) {
      if (!ff.stdin.write(await frame(start + n / 30)))
        await once(ff.stdin, 'drain');
    }
    ff.stdin.end();
    if ((await done)[0] !== 0) throw Error(output);
    console.log('done', output, dur);
  }
} finally {
  await browser.close();
  console.log('renderer closed', !browser.isConnected());
}
