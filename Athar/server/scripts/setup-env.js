import {copyFileSync,existsSync} from 'node:fs';
// Creates server/.env from .env.example ONLY if it does not exist yet.
// It never generates, rewrites or overwrites an admin key.
const target=new URL('../.env',import.meta.url);
if(existsSync(target)){console.log('.env already exists; left untouched.');process.exit(0);}
copyFileSync(new URL('../.env.example',import.meta.url),target);
console.log('.env created from .env.example. Open it and put YOUR admin key in ADMIN_KEY.');
