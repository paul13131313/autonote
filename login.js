const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const COOKIES_PATH = path.join(__dirname, 'cookies.json');

async function main() {
  console.log('noteにログインしてください（ブラウザが開きます）');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('https://note.com/login');

  console.log('ブラウザでログインを完了してください...');

  // URLにdashboardが含まれるまで待機（最大5分）
  await page.waitForURL('**/dashboard**', { timeout: 300000 });

  const cookies = await context.cookies();
  fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookies, null, 2));

  console.log('ログイン情報を保存しました');

  await browser.close();
}

main().catch((err) => {
  console.error('エラー:', err.message);
  process.exit(1);
});
