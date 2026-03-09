const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { chromium } = require('playwright');

const COOKIES_PATH = path.join(__dirname, 'cookies.json');
const STATUS_PATH = path.join(process.env.HOME, 'dev', 'my-products', 'STATUS.md');

// ============================================================
// ユーティリティ
// ============================================================

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}

// ============================================================
// STATUS.md からWORKSを読み込む
// ============================================================

function loadWorks() {
  if (!fs.existsSync(STATUS_PATH)) {
    throw new Error('STATUS.mdが見つかりません: ' + STATUS_PATH);
  }

  const content = fs.readFileSync(STATUS_PATH, 'utf-8');
  const lines = content.split('\n');
  const works = [];

  for (const line of lines) {
    // WORKSテーブルの行: | 番号 | タイトル | URL | 概要 |
    const match = line.match(/^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(https?:\/\/\S+?)\s*\|\s*(.+?)\s*\|$/);
    if (match) {
      works.push({
        num: parseInt(match[1], 10),
        title: match[2].trim(),
        url: match[3].trim(),
        desc: match[4].trim(),
      });
    }
  }

  return works;
}

// ============================================================
// noteへの投稿
// ============================================================

async function postToNote(works) {
  if (!fs.existsSync(COOKIES_PATH)) {
    throw new Error('cookies.jsonが見つかりません。先に npm run login を実行してください');
  }

  const cookies = JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf-8'));

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  await context.addCookies(cookies);

  const page = await context.newPage();
  await page.goto('https://note.com/notes/new', { waitUntil: 'networkidle' });

  // ログイン確認
  if (page.url().includes('/login')) {
    throw new Error('ログインが切れています。npm run login で再ログインしてください');
  }

  console.log('note編集画面を開きました');

  // タイトル入力
  const titleInput = page.locator('textarea[placeholder*="タイトル"], [aria-label*="タイトル"]');
  await titleInput.waitFor({ timeout: 15000 });
  await titleInput.fill('（仮）');
  console.log('タイトルを入力しました');

  // 本文エリアを取得してフォーカス
  const bodyArea = page.locator('[data-placeholder*="本文"], [aria-label*="本文"], .ProseMirror, [contenteditable="true"]').first();
  await bodyArea.waitFor({ timeout: 15000 });
  await bodyArea.click();

  console.log(`\n作品入力開始（${works.length} 件）...\n`);

  for (let i = 0; i < works.length; i++) {
    const w = works[i];

    // 番号．タイトル（全角ピリオドでナンバリングリスト化を回避）
    await page.keyboard.type(`${w.num}．${w.title}`, { delay: 5 });
    await page.keyboard.press('Enter');

    // URL（入力後2秒待機 → OGP展開のため）
    await page.keyboard.type(w.url, { delay: 5 });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);

    // 概要
    await page.keyboard.type(w.desc, { delay: 5 });
    await page.keyboard.press('Enter');

    // 空行
    await page.keyboard.press('Enter');

    console.log(`${w.num}. ${w.title} (${i + 1}/${works.length})`);
  }

  console.log('\n全作品の入力が完了しました');

  // 下書き保存
  const saveBtn = page.locator('button:has-text("下書き保存"), button[aria-label*="下書き"]').first();
  if (await saveBtn.isVisible().catch(() => false)) {
    await saveBtn.click();
    await page.waitForTimeout(3000);
    console.log('\n完了！下書きが保存されました');
  } else {
    console.log('\n下書き保存ボタンが見つかりません。手動で保存してください。');
    console.log('ブラウザを閉じるには Enter を押してください...');
    await ask('');
  }

  await browser.close();
}

// ============================================================
// メイン
// ============================================================

async function main() {
  console.log('\n--- autonote: STATUS.md → note下書き ---\n');

  // STATUS.mdからWORKS読み込み
  const works = loadWorks();
  if (works.length === 0) {
    throw new Error('WORKSテーブルから作品が見つかりませんでした');
  }

  console.log(`${works.length} 件の作品を検出:\n`);
  for (const w of works) {
    console.log(`  ${w.num}. ${w.title}`);
  }

  const answer = await ask(`\nこの ${works.length} 件をnoteに投稿しますか？(y/n): `);
  if (answer !== 'y') {
    console.log('中断しました');
    process.exit(0);
  }

  await postToNote(works);
}

main().catch((err) => {
  console.error('エラー:', err.message);
  process.exit(1);
});
