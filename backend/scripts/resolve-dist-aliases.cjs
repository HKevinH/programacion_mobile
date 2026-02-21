const fs = require('fs');
const path = require('path');

const distRoot = path.resolve(__dirname, '..', 'dist');
const aliasPattern = /(['"])(@?(?:application|domain|infrastructure|interfaces|shared)\/[^'"]+)\1/g;

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (entry.isFile() && fullPath.endsWith('.js')) {
      rewriteFile(fullPath);
    }
  }
}

function rewriteFile(filePath) {
  const original = fs.readFileSync(filePath, 'utf8');
  const updated = original.replace(aliasPattern, (_, quote, rawSpecifier) => {
    const normalized = rawSpecifier.startsWith('@')
      ? rawSpecifier.slice(1)
      : rawSpecifier;

    const targetAbsPath = path.join(distRoot, normalized);
    let relativePath = path.relative(path.dirname(filePath), targetAbsPath);
    relativePath = relativePath.replace(/\\/g, '/');
    if (!relativePath.startsWith('.')) {
      relativePath = `./${relativePath}`;
    }
    return `${quote}${relativePath}${quote}`;
  });

  if (updated !== original) {
    fs.writeFileSync(filePath, updated, 'utf8');
  }
}

if (fs.existsSync(distRoot)) {
  walk(distRoot);
}
