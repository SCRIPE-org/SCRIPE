const fs = require('fs');
const path = require('path');

const filePath = 'd:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/locales/pages/modules/zh.ts';

if (fs.existsSync(filePath)) {
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/UIS/g, 'SCRIPE');
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully replaced UIS with SCRIPE in modules/zh.ts');
} else {
  console.error('File not found: ' + filePath);
}
