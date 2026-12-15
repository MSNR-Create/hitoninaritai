// Stamp the build number onto every relative module import in src/ so a new release never
// reuses a stale cached module (CDN, HTTP cache or a partial upload). Usage: node tools/stamp-version.mjs 437
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const v=process.argv[2];if(!/^\d+$/.test(v??''))throw Error('usage: node tools/stamp-version.mjs <build>');
for(const f of readdirSync('src').filter(f=>f.endsWith('.js'))){const p='src/'+f,s=readFileSync(p,'utf8');
 const t=s.replace(/(from\s*'\.\/[\w-]+\.js)(?:\?v=\d+)?'/g,`$1?v=${v}'`).replace(/(import\(\s*'\.\/[\w-]+\.js)(?:\?v=\d+)?'\)/g,`$1?v=${v}')`);
 const u=t.replace(/export const BUILD='\d+';/,`export const BUILD='${v}';`);
 if(u!==s)writeFileSync(p,u);}
