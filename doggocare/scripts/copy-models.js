const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'models');
const dest = path.join(root, 'public', 'models');

function copyRecursive(srcDir, destDir) {
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

try {
  if (!fs.existsSync(src)) {
    console.log('No top-level models/ folder found at', src);
    process.exit(0);
  }
  copyRecursive(src, dest);
  console.log('Copied models from', src, 'to', dest);
} catch (err) {
  console.error('Failed to copy models:', err);
  process.exit(1);
}
