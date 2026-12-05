import { readFile, readdir, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from './vendor/marked.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const decodeHtml = value => value.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[\da-f]+);/gi, entity => {
  const named = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' };
  if (named[entity]) return named[entity];
  return String.fromCodePoint(parseInt(entity.slice(entity[2] === 'x' ? 3 : 2, -1), entity[2] === 'x' ? 16 : 10));
});

function parseMenu(text) {
  const groups = [];
  let group;
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim() || raw.trimStart().startsWith('#')) continue;
    if (/^\s/.test(raw)) {
      const match = raw.trim().match(/^(.+?)\s+\[([^\]]+)\]$/);
      if (!group || !match) throw new Error(`content/MENU 第 ${index + 1} 行：选项应缩进，并写成 名称 [页面.html]。`);
      group.items.push({ label: match[1], url: match[2] });
    } else {
      group = { label: raw.trim(), items: [] };
      groups.push(group);
    }
  }
  if (!groups.some(group => group.items.length)) throw new Error('content/MENU 中至少需要一个菜单选项。');
  return groups.filter(group => group.items.length);
}

function renderBody(body) {
  const headings = new Map();
  const markdown = new Marked({ gfm: true });
  markdown.use({ renderer: {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      const base = decodeHtml(html.replace(/<[^>]*>/g, '')).toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s+/g, '-') || 'section';
      const count = headings.get(base) || 0;
      headings.set(base, count + 1);
      const id = count ? `${base}-${count}` : base;
      return `<h${depth} id="${escapeHtml(id)}">${html}</h${depth}>\n`;
    }
  }});
  return markdown.parse(body);
}

function renderMenu(groups, current) {
  return '\n' + groups.map(group => `<div class="menu-group">\n` +
    `<div class="menu-category">${escapeHtml(group.label)}</div>\n` +
    group.items.map(item => {
      const active = item.url.split(/[?#]/)[0] === current;
      return `<div class="menu-item"><a href="${escapeHtml(item.url)}"${active ? ' class="current" aria-current="page"' : ''}>${escapeHtml(item.label)}</a></div>`;
    }).join('\n') + '\n</div>').join('\n') + '\n';
}

async function readAssets(directory, prefix = '') {
  const assets = new Map();
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      for (const [name, content] of await readAssets(path.join(directory, entry.name), relative)) assets.set(name, content);
    } else if (entry.isFile()) {
      assets.set(relative, await readFile(path.join(directory, entry.name)));
    } else {
      throw new Error(`assets/${relative}：仅支持普通文件与文件夹。`);
    }
  }
  return assets;
}

function checkLinks(files) {
  for (const [filename, content] of files) {
    if (!filename.endsWith('.html')) continue;
    for (const match of String(content).matchAll(/\b(?:href|src)\s*=\s*(["'])(.*?)\1/g)) {
      const href = decodeHtml(match[2]);
      if (/^(https?:|mailto:|tel:)/i.test(href) || href.startsWith('//')) continue;
      if (/^[a-z][a-z\d+.-]*:/i.test(href)) throw new Error(`${filename}：不支持的链接 ${href}`);
      const [pathname, hash] = href.split('#');
      const clean = decodeURIComponent(pathname.split('?')[0]);
      const target = clean ? path.posix.normalize(clean.replace(/^\/+/, '')) : filename;
      if (target.startsWith('../') || !files.has(target)) {
        throw new Error(`${filename}：找不到 ${href}。新增栏目请先创建对应的 content/*.md；附件放在 assets/。`);
      }
      if (hash && target.endsWith('.html')) {
        const ids = [...String(files.get(target)).matchAll(/\bid\s*=\s*(["'])(.*?)\1/g)].map(item => decodeHtml(item[2]));
        if (!ids.includes(decodeURIComponent(hash))) throw new Error(`${filename}：${href} 的章节锚点不存在。`);
      }
    }
  }
}

async function build() {
  const source = path.join(root, 'content');
  const groups = parseMenu(await readFile(path.join(source, 'MENU'), 'utf8'));
  const template = await readFile(path.join(root, 'templates/page.html'), 'utf8');
  const files = await readAssets(path.join(root, 'assets'));
  let pages = 0;
  const names = (await readdir(source)).filter(name => name.endsWith('.md')).sort();
  for (const filename of names) {
    if (!/^[a-z\d_-]+\.md$/i.test(filename)) throw new Error(`${filename}：页面文件名请使用英文字母、数字、下划线或连字符。`);
    const text = (await readFile(path.join(source, filename), 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    const first = text.match(/^#\s+(.+)\n/);
    if (!first) throw new Error(`content/${filename} 第一行需要写 # 页面标题，并另起一行填写正文。`);
    const output = filename.replace(/\.md$/, '.html');
    if (files.has(output)) throw new Error(`${output} 与 assets/ 中的文件重名。`);
    const values = {
      TITLE: escapeHtml(first[1].trim()), PAGE: escapeHtml(filename.slice(0, -3)),
      MENU: renderMenu(groups, output), CONTENT: renderBody(text.slice(first[0].length))
    };
    files.set(output, template.replace(/\{\{(TITLE|PAGE|MENU|CONTENT)\}\}/g, (_, key) => values[key]));
    pages++;
  }
  if (!files.has('index.html')) throw new Error('缺少主页 content/index.md。');
  files.set('.nojekyll', '');
  checkLinks(files);
  // 所有内容和链接验证通过后才更新输出，配置错误不会覆盖已有网页。
  const outputDirectory = path.join(root, 'docs');
  await rm(outputDirectory, { recursive: true, force: true });
  for (const [filename, content] of files) {
    const target = path.join(outputDirectory, filename);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  console.log(`已生成 ${pages} 个页面；共用 ${groups.reduce((sum, group) => sum + group.items.length, 0)} 个菜单选项。网页位于 docs/。`);
}

build().catch(error => {
  console.error(`生成失败：${error.message}`);
  process.exitCode = 1;
});
