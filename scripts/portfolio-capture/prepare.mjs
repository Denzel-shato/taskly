import { writeFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
const root=process.cwd();
if(process.env.CI!=="true"||process.env.CAPTURE_ISOLATED!=="1")throw Error("Run only in the dedicated disposable capture CI checkout.");
const project="demo-portfolio-capture";
const put=(p,s)=>writeFileSync(resolve(root,p),s);
const rule="rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { match /{document=**} { allow read, write: if request.auth != null; } } }";
put("scripts/portfolio-capture/firestore.rules",rule);
put("scripts/portfolio-capture/database.rules.json",JSON.stringify({rules:{".read":"auth != null",".write":"auth != null"}}));
put("scripts/portfolio-capture/firebase.json",JSON.stringify({firestore:{rules:"firestore.rules"},database:{rules:"database.rules.json"},emulators:{auth:{host:"127.0.0.1",port:9099},firestore:{host:"127.0.0.1",port:8080},database:{host:"127.0.0.1",port:9000},ui:{enabled:false},singleProjectMode:true}}));
put("app/lib/firebase/client.ts",`import { getApps, initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage } from "firebase/storage";
const app = getApps().length ? getApps()[0] : initializeApp({apiKey:"demo-api-key",projectId:"demo-portfolio-capture",authDomain:"demo-portfolio-capture.firebaseapp.com",storageBucket:"demo-portfolio-capture.appspot.com"});
export const auth=getAuth(app);
export const db=getFirestore(app);
export const storage=getStorage(app);
if(typeof window!=="undefined"){
  connectAuthEmulator(auth,"http://127.0.0.1:9099",{disableWarnings:true});
  connectFirestoreEmulator(db,"127.0.0.1",8080);
}
`);
