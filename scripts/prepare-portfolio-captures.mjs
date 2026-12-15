import { readdirSync,readFileSync,writeFileSync,mkdirSync } from "node:fs";
import {createHash} from "node:crypto";
import sharp from "sharp";
const src="artifacts/portfolio-captures",out="portfolio-captures";
mkdirSync(out,{recursive:true});
const hash=b=>createHash("sha256").update(b).digest("hex");
const files=[],displays=[];
for(const name of readdirSync(src).filter(n=>n.endsWith(".png")).sort()){
 const original=readFileSync(src+"/"+name),file=name.replace(/\.png$/,".webp");
 const data=await sharp(original).webp({quality:90}).toBuffer();
 const {width,height}=await sharp(data).metadata();
 writeFileSync(out+"/"+file,data);
 files.push({file,project:"taskly",source:name,sourceSha256:hash(original),sha256:hash(data),width,height,bytes:data.length,crop:null});
 if(name.endsWith("-desktop.png")){
   const displayFile=file.replace(/\.webp$/,"-display-1440.webp");
   const resized=await sharp(original).resize({width:1440}).webp({quality:88}).toBuffer();
   const dim=await sharp(resized).metadata();
   writeFileSync(out+"/"+displayFile,resized);
   displays.push({original:file,file:displayFile,width:dim.width,height:dim.height,bytes:resized.length,sha256:hash(resized)});
 }
}
writeFileSync(out+"/manifest.json",JSON.stringify({files,displays},null,2)+"\n");
