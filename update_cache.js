const fs = require('fs');

try {
  let html = fs.readFileSync('index.html', 'utf8');
  // Avoid replacing if it already has v=1.1
  html = html.replace(/\.webp"/g, '.webp?v=1.2"');
  html = html.replace(/\.webp\?v=\d\.\d"/g, '.webp?v=1.2"');
  fs.writeFileSync('index.html', html);
  console.log('index.html updated');

  let css = fs.readFileSync('style.css', 'utf8');
  css = css.replace(/\.png\b([^\?])/g, '.png?v=1.2$1');
  css = css.replace(/\.jpg\b([^\?])/g, '.jpg?v=1.2$1');
  css = css.replace(/\.webp\b([^\?])/g, '.webp?v=1.2$1');
  
  // Also clear old v=1.1 if exists
  css = css.replace(/\.png\?v=\d\.\d/g, '.png?v=1.2');
  css = css.replace(/\.jpg\?v=\d\.\d/g, '.jpg?v=1.2');
  css = css.replace(/\.webp\?v=\d\.\d/g, '.webp?v=1.2');

  fs.writeFileSync('style.css', css);
  console.log('style.css updated');
} catch (e) {
  console.error(e);
}
