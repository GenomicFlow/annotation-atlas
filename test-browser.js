"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const A=require("./atlas-core");
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM || "/usr/bin/chromium",headless:true});try{
 const page=await browser.newPage({viewport:{width:1366,height:900},acceptDownloads:true});
 const errors=[],requests=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push(r.url()));
 await page.goto(pathToFileURL(path.resolve(__dirname,"index.html")).href);
 await page.locator("#results").waitFor({state:"visible"});
 assert.match(await page.locator("#metrics").innerText(),/80.4%/);
 assert.equal(await page.locator("#chartsvg").count(),1);
 await page.locator("#cursor").fill("400");assert.match(await page.locator("#selected").innerText(),/Disjoint supplied types/);
 await page.locator("#filter").selectOption("a-only");assert.match(await page.locator("#rowCount").innerText(),/2 exact runs/);
 for(const id of ["svg","csv","summary","json"]){const d=page.waitForEvent("download");await page.locator("#"+id).click();const dl=await d;assert.match(dl.suggestedFilename(),/^annotation-atlas-/);assert.equal(await dl.failure(),null);}
 const [x,y]=A.demo();await page.locator("#fileA").setInputFiles({name:"A.gbk",mimeType:"text/plain",buffer:Buffer.from(x)});await page.locator("#confirm").check();await page.locator("#run").click();assert.match(await page.locator("#message").innerText(),/Load two supported/);assert.match(await page.locator("#labelB").innerText(),/Choose/);await page.locator("#fileB").setInputFiles({name:"B.gbk",mimeType:"text/plain",buffer:Buffer.from(y)});
 await page.locator("#run").click();assert.match(await page.locator("#message").innerText(),/Confirm identical coordinate frame/);
 await page.locator("#confirm").check();await page.locator("#run").click();assert.match(await page.locator("#metrics").innerText(),/80.4%/);
 await page.locator("#demo").click();await page.screenshot({path:process.env.SCREENSHOT||"/tmp/annotation-atlas-desktop.png",fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:process.env.MOBILE_SCREENSHOT||"/tmp/annotation-atlas-mobile.png",fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
 assert.deepEqual(errors,[]);assert.ok(requests.every(x=>x.startsWith("file:")||x.startsWith("blob:")));
 console.log("PASS browser: demo, selection, filter, all four exports, local files, frame gate, mobile width, no page errors or external requests.");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
