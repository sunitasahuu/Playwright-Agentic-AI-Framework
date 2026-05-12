import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const markdownPath = path.resolve('artifacts/docs/playwright-agentic-framework-guide.md');
const htmlPath = path.resolve('artifacts/docs/playwright-agentic-framework-guide.html');
const pdfPath = path.resolve('artifacts/docs/playwright-agentic-framework-guide.pdf');
const systemChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const markdown = fs.readFileSync(markdownPath, 'utf8');
const html = renderHtml(markdown);

fs.writeFileSync(htmlPath, html);

const executablePath = fs.existsSync(systemChromePath) ? systemChromePath : undefined;
const browser = await chromium.launch({
  headless: true,
  ...(executablePath ? { executablePath } : {})
});

const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.pdf({
  path: pdfPath,
  format: 'A4',
  printBackground: true,
  margin: {
    top: '18mm',
    right: '15mm',
    bottom: '18mm',
    left: '15mm'
  }
});

await browser.close();

console.log(`Generated ${pdfPath}`);

function renderHtml(source) {
  const body = markdownToHtml(source);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Playwright Agentic AI Framework Guide</title>
  <style>
    :root {
      color-scheme: light;
      --ink: #17202a;
      --muted: #566573;
      --rule: #d5d8dc;
      --panel: #f7f9fa;
      --code: #f1f4f8;
      --accent: #1f6feb;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 11.2pt;
      line-height: 1.48;
      background: #fff;
    }

    h1 {
      margin: 0 0 18px;
      padding-bottom: 12px;
      border-bottom: 2px solid var(--accent);
      color: #0b1f33;
      font-size: 28pt;
      line-height: 1.1;
    }

    h2 {
      break-after: avoid;
      margin: 26px 0 10px;
      color: #102a43;
      font-size: 17pt;
      line-height: 1.2;
    }

    h3 {
      break-after: avoid;
      margin: 18px 0 8px;
      font-size: 13pt;
    }

    p {
      margin: 8px 0;
    }

    ul {
      margin: 8px 0 12px 22px;
      padding: 0;
    }

    li {
      margin: 3px 0;
    }

    hr {
      border: 0;
      border-top: 1px solid var(--rule);
      margin: 18px 0;
    }

    code {
      border-radius: 4px;
      background: var(--code);
      padding: 1px 4px;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
      font-size: 9.6pt;
    }

    pre {
      break-inside: avoid;
      margin: 10px 0 14px;
      border: 1px solid #d8dee9;
      border-radius: 7px;
      background: var(--panel);
      padding: 12px;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
      font-size: 8.9pt;
      line-height: 1.38;
    }

    pre code {
      background: transparent;
      padding: 0;
      font-size: inherit;
    }

    strong {
      color: #0b1f33;
    }

    @page {
      size: A4;
    }
  </style>
</head>
<body>
${body}
</body>
</html>`;
}

function markdownToHtml(source) {
  const lines = source.split('\n');
  const html = [];
  let inCode = false;
  let codeLines = [];
  let inList = false;

  for (const line of lines) {
    if (line.startsWith('```')) {
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (line.startsWith('# ')) {
      closeList();
      html.push(`<h1>${inline(line.slice(2))}</h1>`);
      continue;
    }

    if (line.startsWith('## ')) {
      closeList();
      html.push(`<h2>${inline(line.slice(3))}</h2>`);
      continue;
    }

    if (line.startsWith('### ')) {
      closeList();
      html.push(`<h3>${inline(line.slice(4))}</h3>`);
      continue;
    }

    if (line.trim() === '---') {
      closeList();
      html.push('<hr />');
      continue;
    }

    if (line.startsWith('- ')) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${inline(line.slice(2))}</li>`);
      continue;
    }

    if (line.trim() === '') {
      closeList();
      continue;
    }

    closeList();
    html.push(`<p>${inline(line)}</p>`);
  }

  closeList();
  return html.join('\n');

  function closeList() {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  }
}

function inline(value) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
