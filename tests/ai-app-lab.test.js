const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const LAB_PATH = path.join(__dirname, "..", "ai-app-lab.html");
const STYLE_PATH = path.join(__dirname, "..", "assets", "style.css");
const html = fs.readFileSync(LAB_PATH, "utf8");
const css = fs.readFileSync(STYLE_PATH, "utf8");

test("ページ名と紹介文は冒頭だけに表示し、一覧の領域名は見出しを参照する", () => {
  const intro = "AIアプリを、ここに少しずつ並べていきます。";
  const hero = html.match(/<section class="hero">([\s\S]*?)<\/section>/)[1];
  assert.match(hero, /<h1>AIアプリ研究所<\/h1>/);
  assert.ok(hero.includes(intro));
  assert.equal(html.split(intro).length - 1, 1);
  assert.doesNotMatch(html, /<h2[^>]*>AIアプリ研究所<\/h2>/);
  const list = html.match(/<section class="ai-lab" aria-labelledby="([^"]+)">([\s\S]*?)<\/section>/);
  assert.ok(list);
  assert.ok(list[2].includes(`<h2 id="${list[1]}">アプリ一覧</h2>`));
  assert.equal(html.split(`id="${list[1]}"`).length - 1, 1);
});

test("初回起動待ちの案内をカード一覧の直前に1か所だけ表示する", () => {
  const firstSentence = "一部のアプリは、初回表示に時間がかかることがあります。";
  const secondSentence = "起動中の画面が出たら、そのまま少しお待ちください。";
  const noteIndex = html.indexOf('<p class="app-launch-note">');
  const gridIndex = html.indexOf('<div class="app-grid">');

  assert.equal(html.split(firstSentence).length - 1, 1);
  assert.equal(html.split(secondSentence).length - 1, 1);
  assert.ok(noteIndex >= 0, "初回起動待ちの案内がありません");
  assert.ok(noteIndex < gridIndex, "案内がカード一覧の直前にありません");
  assert.match(
    html.slice(noteIndex, gridIndex),
    /一部のアプリは、初回表示に時間がかかることがあります。\s*<br \/>\s*起動中の画面が出たら、そのまま少しお待ちください。/,
  );
});

test("初回起動待ちの案内をPC・スマートフォン向けに読みやすく表示する", () => {
  assert.match(css, /\.app-launch-note\s*\{[^}]*font-size:\s*15px;/s);
  assert.match(css, /\.app-launch-note\s*\{[^}]*padding:\s*12px 14px;/s);
  assert.match(
    css,
    /@media \(max-width:\s*780px\)\s*\{[\s\S]*?\.app-launch-note\s*\{[^}]*font-size:\s*14px;/,
  );
});

test("歴史の深層（試作版）を指定の紹介文とリンクで表示する", () => {
  assert.match(html, /<h3>歴史の深層（試作版）<\/h3>/);
  assert.match(
    html,
    /幕末日本・第一次世界大戦・ローマ共和政を舞台に、\s*史料を読み、因果関係をつなぎ、歴史の別の可能性を考える\s*知的シミュレーションゲーム。/,
  );
  assert.match(html, /href="https:\/\/history-depth\.onrender\.com\/"/);
});

test("歴史ifシミュレーターを指定の紹介文とリンクで表示する", () => {
  assert.match(html, /<h3>歴史ifシミュレーター<\/h3>/);
  assert.match(
    html,
    /もし歴史の分岐点が変わっていたら？ AIがもう一つの世界を描く。/,
  );
  assert.match(html, /href="https:\/\/history-if-simulator\.onrender\.com"/);
});

test("400字小説集、既存デザイン、他のアプリへのリンクを維持する", () => {
  assert.match(html, /href="\.\/assets\/style\.css"/);
  assert.match(html, /href="\.\/index\.html"/);
  assert.match(html, /<h3>400字小説作成アプリ<\/h3>/);

  const cardTitles = [...html.matchAll(/<h3>(.*?)<\/h3>/gs)].map((match) =>
    match[1].trim(),
  );
  assert.deepEqual(cardTitles, [
    "歴史の深層（試作版）",
    "長編小説プロンプトメーカー",
    "歴史ifシミュレーター",
    "400字小説作成アプリ",
    "将棋アドバイザー",
    "人生アドバイスAIエージェント",
    "愛嬌力トレーニングAI",
    "恵比寿 サッポロ飲み放題 Finder",
    "宴会ゲーム企画AI",
    "宴会企画プロデューサーAI",
    "愛妻プチ企画AI",
    "旅行プラン実行AIエージェント",
  ]);

  const existingLinks = [
    "https://history-depth.onrender.com/",
    "./novel-prompt-maker/",
    "https://history-if-simulator.onrender.com",
    "https://www.ichimoto-yoshio.com/",
    "./shogi-advisor/index.html",
    "https://ai-lab-life-advice-agent-flask.onrender.com",
    "https://aikyo-training-ai.onrender.com",
    "https://ebisu-sapporo-finder.onrender.com",
    "https://party-game-agent.onrender.com",
    "https://banquet-planner-ai.onrender.com",
    "https://aisai-plan-agent.onrender.com",
    "https://travel-plan-agent-e3n3.onrender.com",
  ];

  for (const link of existingLinks) {
    assert.ok(html.includes(`href="${link}"`), `${link} が維持されていません`);
  }
});
