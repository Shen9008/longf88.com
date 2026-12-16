'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');

function readPartial(name) {
  return fs.readFileSync(path.join(ROOT, 'partials', name), 'utf8').trim();
}

/** Depth from site root: slots.html → 0, news/index.html → 1, news/foo/index.html → 2 */
function fileDepth(relPath) {
  const parts = relPath.replace(/\\/g, '/').split('/');
  parts.pop(); // drop filename
  return parts.length;
}

function rewriteFragmentPaths(html, depth) {
  if (depth === 0) return html;
  const prefix = '../'.repeat(depth);
  return html.replace(/\ssrc="images\//g, ` src="${prefix}images/`);
}

function injectChromeIntoHtml(html, depth) {
  const header = rewriteFragmentPaths(readPartial('header.fragment'), depth);
  const footer = rewriteFragmentPaths(readPartial('footer.fragment'), depth);
  const disclaimer = rewriteFragmentPaths(readPartial('site-disclaimer.fragment'), depth);
  let changed = false;

  if (html.includes('id="partial-header"')) {
    const headerBlock = `<div id="partial-header">\n${header}\n</div>`;
    if (html.includes('class="header"')) {
      const next = html.replace(/<div id="partial-header">[\s\S]*?<\/div>(?=\s*(?:<div class="site-disclaimer"|<main))/m, headerBlock);
      if (next !== html) {
        html = next;
        changed = true;
      }
    } else {
      html = html.replace(/<div id="partial-header"><\/div>/, headerBlock);
      changed = true;
    }
  }

  if (html.includes('id="partial-footer"')) {
    const footerBlock = `<div id="partial-footer">\n${footer}\n</div>`;
    if (html.includes('class="footer"')) {
      const next = html.replace(/<div id="partial-footer">[\s\S]*?<\/div>\s*(?=<\/body>)/m, `${footerBlock}\n`);
      if (next !== html) {
        html = next;
        changed = true;
      }
    } else {
      html = html.replace(/<div id="partial-footer"><\/div>/, footerBlock);
      changed = true;
    }
  }

  if (!html.includes('class="site-disclaimer"') && html.includes('id="main-content"')) {
    html = html.replace(/(\s*<main id="main-content">)/, `\n${disclaimer}$1`);
    changed = true;
  }

  return { html, changed };
}

function injectSeoChrome(opts = {}) {
  const root = opts.root || ROOT;
  const globSync = require('glob').globSync;
  const files = globSync('**/*.html', {
    cwd: root,
    ignore: ['node_modules/**'],
    absolute: true,
  });

  let count = 0;
  for (const filePath of files) {
    const rel = path.relative(root, filePath).replace(/\\/g, '/');
    const depth = fileDepth(rel);
    let html = fs.readFileSync(filePath, 'utf8');
    const result = injectChromeIntoHtml(html, depth);
    if (result.changed) {
      fs.writeFileSync(filePath, result.html, 'utf8');
      count += 1;
    }
  }
  return { count, total: files.length };
}

module.exports = { injectSeoChrome, injectChromeIntoHtml, rewriteFragmentPaths, fileDepth };
