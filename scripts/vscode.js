// vscode.js <staged extension folder>   turns the staged extension into its copy for the Visual Studio Marketplace
const fs = require('fs');
const path = require('path');

const dir = process.argv[2];
const edit = (file, change) => {
  const full = path.join(dir, file);
  fs.writeFileSync(full, change(fs.readFileSync(full, 'utf8')));
};
// Fails the build when a text it rewrites has changed.
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error(`vscode.js: not found: ${from}`);
  return text.replace(from, () => to);
};

// Names are unique in the whole Marketplace, and claude-usage belongs to another publisher.
edit('package.json', (text) => {
  const p = JSON.parse(text);
  p.name = 'claude-usage-limits';
  p.displayName = 'Claude Usage Limits';
  return JSON.stringify(p, null, 2) + '\n';
});
edit('README.md', (text) => {
  let s = swap(text, '# Claude Usage\n', '# Claude Usage Limits\n');
  s = swap(s, 'in the status bar of Cursor, VS Code and other editors based on VS Code', 'in the VS Code status bar');
  // Its page in this store has a longer name than on Open VSX.
  s = swap(s, 'https://open-vsx.org/extension/ide-kit/workbench-look', 'https://github.com/lNewSkyl/ide-kit#workbench-look');
  s = swap(s, 'Anthropic, Anysphere, Inc. or Microsoft Corporation.', 'Anthropic or Microsoft Corporation.');
  s = swap(s, ' Cursor is a trademark of Anysphere, Inc.;', '');
  s = swap(s, '[MIT](LICENSE)', '[MIT](https://github.com/lNewSkyl/cursor-claude-usage/blob/main/LICENSE)');
  if (/\bCursor\b/.test(s)) throw new Error('vscode.js: the README still names Cursor');
  return s;
});
