// Screenshot resmi 1280x720 (4 adegan) + cek play & portrait via Playwright.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
const require = createRequire('/home/hatch/workspace/best-flight-game/tools/package.json');
const { chromium } = require('playwright-core');
const root = new URL('./game/', import.meta.url).pathname;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer(async(req,res)=>{ try{ const p=join(root, req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0]); const data=await readFile(p); res.writeHead(200,{'content-type':types[extname(p)]||'text/plain'}); res.end(data);}catch{res.writeHead(404);res.end();} });
await new Promise(r=>server.listen(0,r)); const port=server.address().port;
const browser=await chromium.launch({executablePath:`${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell`});
const page=await browser.newPage({viewport:{width:1280,height:720}});
const errors=[]; page.on('pageerror',e=>errors.push(String(e)));
const shots=[['?cover=1','1-cover.jpg'],['?scene=attack','2-attack-preview.jpg'],['?scene=map2','3-bridge-map.jpg'],['?scene=win','4-victory.jpg']];
for(const [q,name] of shots){ await page.goto(`http://localhost:${port}/${q}`,{waitUntil:'load'}); await page.waitForTimeout(900); await page.screenshot({path:new URL('./screenshots/'+name,import.meta.url).pathname,type:'jpeg',quality:88}); console.log(name,'done'); }
// play test: fresh game, click a blue move tile for first active (Kurir), then SELESAI GILIRAN
await page.goto(`http://localhost:${port}/`,{waitUntil:'load'}); await page.waitForTimeout(700);
await page.mouse.click(370,363); await page.waitForTimeout(300);
await page.mouse.click(1068,433); await page.waitForTimeout(3000);
await page.screenshot({path:new URL('./play-check.jpg',import.meta.url).pathname,type:'jpeg',quality:88});
await page.setViewportSize({width:414,height:896}); await page.waitForTimeout(600);
await page.screenshot({path:new URL('./portrait-check.jpg',import.meta.url).pathname,type:'jpeg',quality:85});
await browser.close(); server.close();
console.log('pageerrors:', errors.length?errors:'none');
