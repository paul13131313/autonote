const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const HOME = process.env.HOME;

const TARGETS = [
  { name: '当選BIG MONEY', url: 'https://future-asset-sim.vercel.app', repo: 'future-asset-sim' },
  { name: 'necoo', url: 'https://necoo.vercel.app', repo: 'necoo' },
  { name: 'DM to PPTX', url: 'https://paul13131313.github.io/dm-to-pptx/', repo: 'dm-to-pptx' },
  { name: 'foodphoto', url: 'https://paul13131313.github.io/foodphoto/', repo: 'foodphoto' },
  { name: 'shred', url: 'https://paul13131313.github.io/guitar/', repo: 'guitar' },
  { name: 'yoin', url: 'https://paul13131313.github.io/loopmusic/', repo: 'loopmusic' },
  { name: 'photomap', url: 'https://paul13131313.github.io/photomap/', repo: 'photomap' },
  { name: 'MYPAY', url: 'https://paul13131313.github.io/mypay/', repo: 'mypay' },
  { name: 'Web Theremin', url: 'https://paul13131313.github.io/web-theremin/', repo: 'web-theremin' },
  { name: 'Touch', url: 'https://paul13131313.github.io/touch/', repo: 'touch' },
  { name: 'おならゲップ独奏会', url: 'https://paul13131313.github.io/goodsounds/', repo: 'goodsounds' },
  { name: 'ザ・好物', url: 'https://kobutsu.vercel.app/', repo: 'kobutsu' },
  { name: 'Condate', url: 'https://paul13131313.github.io/condate/', repo: 'condate' },
  { name: '南米旅行サイト', url: 'https://paul13131313.github.io/south-america-2026/', repo: 'south-america-2026' },
  { name: 'AUTO MV', url: 'https://paul13131313.github.io/auto-mv/', repo: 'auto-mv' },
  { name: 'LIQUID WALL', url: 'https://paul13131313.github.io/liquid-wall/', repo: 'liquid-wall' },
  { name: 'MY RANKING', url: 'https://paul13131313.github.io/ranking-battle/', repo: 'ranking-battle' },
  { name: '好きなものに囲まれたい', url: 'https://paul13131313.github.io/surrounded-by-favorites/', repo: 'surrounded-by-favorites' },
  { name: '台湾味覚散歩', url: 'https://paul13131313.github.io/taiwan-food-guide/', repo: 'taiwan-food-guide' },
];

async function main() {
  console.log(`\n--- generate-ogp: ${TARGETS.length} 件のOGP画像を生成 ---\n`);

  const browser = await chromium.launch({ headless: true });

  for (const target of TARGETS) {
    try {
      const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
      await page.goto(target.url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(3000);

      const repoDir = path.join(HOME, 'dev', target.repo);
      const publicDir = path.join(repoDir, 'public');
      const ogpPath = path.join(publicDir, 'ogp.png');

      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }

      await page.screenshot({ path: ogpPath });
      await page.close();

      // git add → commit → push
      try {
        execSync('git add public/ogp.png', { cwd: repoDir, stdio: 'pipe' });
        execSync('git commit -m "Add OGP image"', { cwd: repoDir, stdio: 'pipe' });
        execSync('git push', { cwd: repoDir, stdio: 'pipe' });
        console.log(`✅ ${target.name} → pushed`);
      } catch (gitErr) {
        // コミットするものがない場合など
        console.log(`✅ ${target.name} → 保存済み（git: ${gitErr.message.split('\n')[0]}）`);
      }
    } catch (err) {
      console.log(`❌ ${target.name} → エラー: ${err.message}`);
    }
  }

  await browser.close();
  console.log('\n完了！');
}

main().catch((err) => {
  console.error('エラー:', err.message);
  process.exit(1);
});
