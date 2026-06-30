import fs from 'fs';
import path from 'path';

const srcLogo = path.join(process.cwd(), 'src', 'assets', 'logo.jpg');
const publicDir = path.join(process.cwd(), 'public');
const destLogo = path.join(publicDir, 'logo.jpg');

try {
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
    console.log('Created public directory');
  }
  if (fs.existsSync(srcLogo)) {
    fs.copyFileSync(srcLogo, destLogo);
    console.log('Successfully copied logo to public/logo.jpg');
  } else {
    console.error('Source logo file does not exist at:', srcLogo);
  }
} catch (error) {
  console.error('Error copying logo file:', error);
}
