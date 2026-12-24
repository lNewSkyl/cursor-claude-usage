#!/bin/sh
set -e
cd "$(dirname "$0")/.."
ROOT=$(pwd)
node scripts/font.js
rm -rf dist
stage=dist/stage
mkdir -p "$stage/extension/media" dist/vscode
cp extension.js package.json README.md CHANGELOG.md "$stage/extension/"
# With an extension of its own: a file without one has no content type in the package.
cp LICENSE "$stage/extension/LICENSE.txt"
cp media/icon.png media/claude-usage.ttf "$stage/extension/media/"
node -e "const f='$stage/extension/package.json',p=require('./'+f);delete p.devDependencies;delete p.scripts;require('fs').writeFileSync(f,JSON.stringify(p,null,2)+'\n')"
node scripts/manifest.js "$stage/extension/package.json" "$stage"
file=$(node -p "const p=require('./package.json'); p.publisher+'.'+p.name+'-'+p.version+'.vsix'")
(cd "$stage" && zip -qrX -D "$ROOT/dist/$file" extension.vsixmanifest '[Content_Types].xml' extension)
echo "Built dist/$file"
# The copy for the Visual Studio Marketplace, under a name that is free there.
node scripts/vscode.js "$stage/extension"
node scripts/manifest.js "$stage/extension/package.json" "$stage"
(cd "$stage" && zip -qrX -D "$ROOT/dist/vscode/claude-usage-limits.vsix" extension.vsixmanifest '[Content_Types].xml' extension)
rm -rf "$stage"
echo "Built dist/vscode/claude-usage-limits.vsix"
