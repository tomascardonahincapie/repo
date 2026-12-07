const fs = require('fs');
const path = require('path');

const dist = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const archivo = html.match(/<script src="\/(.+?\.js)" defer><\/script>/)[1];
const codigo = fs.readFileSync(path.join(dist, archivo), 'utf8').replace(/<\/script/gi, '<\\/script');
const unico = html
  .replace(/<script src=".+?" defer><\/script>/, '')
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace('</body>', () => '<script>' + codigo + '</script></body>');

fs.writeFileSync(path.join(__dirname, '..', 'app-movil.html'), unico);
console.log('app-movil.html', Math.round(unico.length / 1024) + ' KB');
