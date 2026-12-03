import { createRequire } from "node:module";
import { resolve,join } from "node:path";
import { spawn,execFileSync } from "node:child_process";
import { mkdirSync,readdirSync,writeFileSync,unlinkSync } from "node:fs";
import { randomBytes } from "node:crypto";
if(process.env.CI!=="true"||process.env.CAPTURE_ISOLATED!=="1")throw Error("Dedicated capture CI only");
const project="demo-portfolio-capture";
if(process.env.FIRESTORE_EMULATOR_HOST!=="127.0.0.1:8080"||process.env.FIREBASE_AUTH_EMULATOR_HOST!=="127.0.0.1:9099")throw Error("Local emulators required");
const req=createRequire(join(resolve(process.env.CAPTURE_TOOLS),"package.json"));
const {initializeApp}=req("firebase-admin/app");
const {getAuth}=req("firebase-admin/auth");
const {getFirestore,Timestamp}=req("firebase-admin/firestore");
const {chromium}=req("playwright");
const app=initializeApp({projectId:project});
const db=getFirestore(app),auth=getAuth(app);
const password=randomBytes(24).toString("hex");
const now=new Date("2026-12-03T14:30:00Z");
const time=(days=0,hours=0)=>Timestamp.fromMillis(+now+days*86400000+hours*3600000);
const set=(path,data)=>db.doc(path).set(data);
const account=async(uid,email,displayName)=>{await auth.createUser({uid,email,displayName,emailVerified:true,password});return {uid,email,displayName}};
const output=resolve(process.env.CAPTURE_OUTPUT);
mkdirSync(output,{recursive:true});
if(readdirSync(output).length)throw Error("Use an empty output directory");
const manifest={sourceCommit:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),fixtureClock:now.toISOString(),capturedAt:new Date().toISOString(),data:"Actual app UI with synthetic data in isolated local Firebase emulators. Not production or security verification.",complete:false,files:[]};
const checkpoint=()=>writeFileSync(join(output,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
const origin="http://127.0.0.1:4173";
const allow=new Set([origin,"http://127.0.0.1:8080","http://127.0.0.1:9099","http://127.0.0.1:9000"]);
let browser,server,logs="";
async function start(args){
  server=spawn(process.execPath,args,{env:{PATH:process.env.PATH,HOME:process.env.HOME,TMPDIR:process.env.TMPDIR||"/tmp",NODE_ENV:"production",NEXT_TELEMETRY_DISABLED:"1"},stdio:["ignore","pipe","pipe"]});
  for(const stream of [server.stdout,server.stderr])stream.on("data",d=>{logs=(logs+d).slice(-10000)});
  for(let i=0;i<120;i++){
    if(server.exitCode!==null)throw Error("App exited: "+logs);
    try{if((await fetch(origin)).ok)return;}catch{}
    await new Promise(r=>setTimeout(r,500));
  }
  throw Error("App not ready: "+logs);
}
async function open(width,height){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,timezoneId:"UTC",locale:"en-US",reducedMotion:"reduce",serviceWorkers:"block",colorScheme:"dark"});
  const failures=[];
  await ctx.route("**/*",async route=>{
    const u=new URL(route.request().url());
    if(allow.has(u.origin))return route.continue();
    failures.push("External request blocked: "+u.origin+u.pathname);
    return route.abort();
  });
  await ctx.routeWebSocket("**/*",ws=>{
    const u=new URL(ws.url());
    if(u.hostname==="127.0.0.1"&&["9000","8080"].includes(u.port))ws.connectToServer();
    else {failures.push("External websocket blocked: "+u.origin);ws.close();}
  });
  const page=await ctx.newPage();
  page.on("pageerror",e=>failures.push(e.message));
  await page.clock.setFixedTime(now);
  return {ctx,page,failures,width,height};
}
async function visible(page,text){return page.getByText(text,{exact:true}).filter({visible:true}).first().waitFor({state:"visible",timeout:30000})}
async function login(s,url,email,after){
  await s.page.goto(origin+url,{waitUntil:"domcontentloaded"});
  await s.page.locator('input[type="email"]').fill(email);
  await s.page.locator('input[type="password"]').fill(password);
  await s.page.locator('button[type="submit"]').click();
  await s.page.waitForURL(after,{timeout:30000});
}
async function capture(s,id,ready,scrollTarget){
  await visible(s.page,ready);
  await s.page.evaluate(()=>document.fonts.ready);
  await s.page.waitForTimeout(1200);
  if(s.failures.length)throw Error(JSON.stringify(s.failures));
  if(await s.page.locator("body").evaluate(e=>e.scrollWidth>innerWidth+1))throw Error("Horizontal overflow "+id);
  if(scrollTarget){const loc=s.page.getByText(scrollTarget,{exact:true}).filter({visible:true}).first();await loc.scrollIntoViewIfNeeded();}
  const file=id+"-"+(s.width===390?"mobile":"desktop")+".png";
  await s.page.screenshot({path:join(output,file),animations:"disabled",caret:"hide"});
  if(s.failures.length){unlinkSync(join(output,file));throw Error(JSON.stringify(s.failures));}
  manifest.files.push({file,viewport:[s.width,s.height],scale:2});
  checkpoint();console.log("Captured",file);
}
try {
  const agency=await account("demo-agency","agency@example.com","Morgan Ellis");
  const client=await account("demo-client","client@example.com","Avery Morgan");
  await set("users/"+agency.uid,{uid:agency.uid,email:agency.email,fullName:agency.displayName,accountType:"agency",companyName:"Northline Studio",teamSize:"2-5"});
  await set("users/"+client.uid,{uid:client.uid,email:client.email,fullName:client.displayName,accountType:"client",companyName:"Fieldwork Goods"});
  const companies=["Fieldwork Goods","Juniper Studio","Cedar & Coast","Morrow Labs","Harbor Press","Pine Works"];
  const names=["Avery Morgan","Jordan Lee","Sam Rivera","Casey Park","Riley Chen","Taylor Ellis"];
  for(let i=0;i<companies.length;i++){
    await set("agencyClients/demo-rel-"+i,{agencyId:agency.uid,clientUserId:i===0?client.uid:null,clientEmail:i===0?client.email:"client"+i+"@example.com",clientName:names[i],company:companies[i],phone:"",notes:"",revenue:0,activeProjects:1,status:i===0?"active":"pending",createdAt:time(-i*24-2),updatedAt:time(-i),activatedAt:i===0?time(-2):null});
    await set("projects/demo-project-"+i,{agencyId:agency.uid,clientId:"demo-rel-"+i,name:["Commerce portal redesign","Brand website refresh","Client onboarding portal","Reporting dashboard","Editorial website","Inventory integration"][i],description:i===0?"Redesign the customer portal with a clearer product catalogue, account area and checkout flow.": "Design and development for a focused release.",status:i<4?"in_progress":i===4?"completed":"upcoming",priority:i===0?"high":"medium",progress:[68,42,85,30,100,0][i],assignedTeam:[{userId:agency.uid,name:agency.displayName}],archived:false,dueDate:time(9+i*5),createdAt:time(-18-i*20),updatedAt:time(-1),completedAt:i===4?time(-4):null});
  }
  await set("projects/demo-project-extra",{agencyId:agency.uid,clientId:"demo-rel-0",name:"Customer onboarding flow",description:"Refine the first-run experience.",status:"upcoming",priority:"medium",progress:15,assignedTeam:[{userId:agency.uid,name:agency.displayName}],archived:false,dueDate:time(21),createdAt:time(-7),updatedAt:time(-1),completedAt:null});
  const items=[{uid:"line-1",description:"Product discovery and UX design",quantity:1,unitPrice:1200},{uid:"line-2",description:"Portal development milestone",quantity:1,unitPrice:2800},{uid:"line-3",description:"QA and handover documentation",quantity:1,unitPrice:600}];
  await set("invoices/demo-invoice",{agencyId:agency.uid,clientId:"demo-rel-0",projectId:"demo-project-0",number:"INV-1042",lineItems:items,amount:4600,currency:"USD",status:"sent",notes:"Payment due within 14 days of issue.",issuedDate:time(-2),dueDate:time(12),paidDate:null,createdAt:time(-3),updatedAt:time(-2)});
  for(let i=0;i<7;i++){
    const amount=1800+i*400;
    await set("invoices/demo-history-"+i,{agencyId:agency.uid,clientId:"demo-rel-"+(i%6),projectId:"demo-project-"+(i%6),number:"INV-"+(1035+i),lineItems:[{uid:"line",description:"Design and development milestone",quantity:1,unitPrice:amount}],amount,currency:"USD",status:i===1?"sent":"paid",issuedDate:time(-i*25-1),dueDate:time(-i*25+13),paidDate:i===1?null:time(-i*25),createdAt:time(-i*25-2),updatedAt:time(-i*25)});
  }
  await set("notes/demo-note",{agencyId:agency.uid,clientId:"demo-rel-0",projectId:"demo-project-0",authorId:agency.uid,authorName:agency.displayName,content:"The revised navigation and account screens are approved. Next up: checkout edge cases and mobile QA.",attachmentCount:0,createdAt:time(-1),updatedAt:time(-1)});
  for(let i=0;i<6;i++)await set("messages/demo-msg-"+i,{agencyId:agency.uid,clientId:"demo-rel-"+i,senderId:i===0?agency.uid:client.uid,senderType:i===0?"agency":"client",senderName:i===0?agency.displayName:names[i],content:["The revised portal screens are ready for review.","Thanks, the direction looks great.","Could we review the next milestone on Friday?","The reporting requirements are confirmed.","I have approved the latest draft.","Please share the next steps."][i],attachments:[],createdAt:time(0,-i-1)});
  await start(["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port","4173"]);
  browser=await chromium.launch({headless:true});
  for(const [width,height] of [[1440,900],[390,844]]){
    const s=await open(width,height);
    await login(s,"/auth/login",agency.email,/\/dashboard(?:\/)?$/);
    await capture(s,"TK-00-agency-overview","Total Clients");
    await s.page.goto(origin+"/dashboard/projects/demo-project-0");
    await capture(s,"TK-01-project","Commerce portal redesign");
    await s.page.goto(origin+"/dashboard/invoices/demo-invoice");
    await capture(s,"TK-02-invoice","INV-1042");
    await s.ctx.close();
    const c=await open(width,height);
    await login(c,"/auth/login",client.email,/\/dashboard(?:\/)?$/);
    await capture(c,"TK-03-client-portal","Commerce portal redesign");
    await c.ctx.close();
  }
  manifest.complete=true;checkpoint();console.log("Capture complete:",manifest.files.length);
} catch(e){console.error(logs);throw e;}
finally{if(browser)await browser.close();if(server)server.kill("SIGTERM");}
