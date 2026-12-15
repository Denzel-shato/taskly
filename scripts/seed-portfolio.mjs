import { Timestamp, doc, setDoc } from "firebase/firestore";
import { seedFictionalWorkspace, agency, client } from "./seed-preview.mjs";

export async function seedPortfolioWorkspace() {
  const env = await seedFictionalWorkspace({ reset: true });
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    const date = value => Timestamp.fromDate(new Date(value + "T12:00:00Z"));
    const now = date("2026-12-15");
    const users = await (await import("firebase/firestore")).getDocs((await import("firebase/firestore")).collection(db, "users"));
    const agencyUid = users.docs.find(d => d.data().email === agency.email).id;
    const clientUid = users.docs.find(d => d.data().email === client.email).id;
    const primary = "demo_relationship_01";
    const joined = date("2026-07-06");
    const write = (collection, id, value, merge=false) => setDoc(doc(db, collection, id), value, {merge});
    const roster = [
      ["Amara Bennett","Northline Coffee","Hospitality","2026-12-12","active"],
      ["Theo Mercer","Aster & Oak","Retail","2026-12-08","active"],
      ["Nina Patel","Studio Vale","Architecture","2026-11-24","active"],
      ["Elliot Shaw","Juniper House","Hospitality","2026-11-10","pending"],
      ["Maya Chen","Evergreen Supply","Wholesale","2026-10-22","active"],
      ["Isabel Reed","Cedar & Coast","Homeware","2026-10-03","active"],
      ["Owen Ellis","Hinterland Press","Publishing","2026-09-15","active"],
      ["Leila Morgan","Solstice Wellness","Wellness","2026-08-20","active"],
      ["Jonah Brooks","Fable Works","Consumer goods","2026-08-06","active"],
      ["Zara James","Sable Studio","Design","2026-07-14","pending"],
      ["Hugo Clarke","Meridian Goods","Retail","2026-07-02","active"],
    ];
    const projects = ["Brand identity system","Commerce storefront","Campaign landing page","Editorial design","Product photography","Customer onboarding","Wholesale portal","Marketing automation","Digital catalogue","Website refresh","Launch campaign"];
    const secondary = ["Content templates","Brand guidelines","Design handoff","Email templates","Product launch assets","Reporting dashboard","Quarterly creative support","Packaging artwork","Asset library","Retail collateral","Style guide"];
    const team = [{userId:agencyUid,name:agency.fullName,avatarUrl:null}];
    const writeJobs = [];
    writeJobs.push(write("agencyClients",primary,{address:"12 Quayside, Bristol BS1 4XX",website:"https://harbourline.example",industry:"Food & beverage",timezone:"Europe/London",tags:["Retainer","Packaging"],notes:"Independent food brand preparing a spring retail launch.",createdAt:joined,activeProjects:4,revenue:5950},true));
    writeJobs.push(write("projects","packaging",{description:"Refresh Harbourline’s packaging system across six SKUs, prepare print-ready artwork, and coordinate physical proofs with the production partner.",createdAt:date("2026-11-18"),updatedAt:now},true));
    for (const [i,[id,name,status,progress,due,description]] of [
      ["retail-launch","Spring retail launch","in_progress",42,"2027-02-12","Design retail display materials and coordinate launch assets."],
      ["brand-guidelines","Brand guidelines","in_progress",84,"2026-12-22","Finalize the visual system and practical usage guidelines for the in-house team."],
      ["seasonal-campaign","Seasonal campaign","completed",100,"2026-11-30","Deliver launch graphics and campaign templates."],
      ["trade-portal","Trade partner portal","upcoming",0,"2027-03-05","Create the wholesale partner experience and product information architecture."]
    ].entries()) {
      writeJobs.push(write("projects",id,{agencyId:agencyUid,clientId:primary,name,description,status,priority:i===1?"high":"medium",progress,assignedTeam:team,archived:false,dueDate:date(due),completedAt:status==="completed"?date(due):null,createdAt:date("2026-11-20"),updatedAt:now}));
    }
    let invoiceSeq=1010;
    for (const [i,[name,company,industry,created,status]] of roster.entries()) {
      const id="demo_client_"+(i+2), email="contact"+(i+2)+"@"+company.toLowerCase().replace(/[^a-z]/g,"")+".example";
      const isActive=status==="active";
      writeJobs.push(write("agencyClients",id,{agencyId:agencyUid,clientUserId:null,clientEmail:email,clientName:name,company,phone:"",notes:"Fictional portfolio demonstration.",revenue:isActive?(i+1)*850:0,activeProjects:isActive?2:0,status,createdAt:date(created),updatedAt:now,activatedAt:isActive?date(created):null,address:"",website:"",timezone:"Europe/London",industry,tags:[i%2?"Project":"Retainer"]}));
      if(!isActive) continue;
      for (let j=0;j<2;j++) {
        const pid="portfolio_project_"+i+"_"+j;
        const progress=j===0?25+(i*11)%67:100;
        const month=7+(i%5);
        const paidDate=date("2026-"+String(i%3===0?12:month).padStart(2,"0")+"-12");
        const due=date(j===0?"2027-01-"+String(10+i).padStart(2,"0"):"2026-"+String(month).padStart(2,"0")+"-25");
        writeJobs.push(write("projects",pid,{agencyId:agencyUid,clientId:id,name:j===0?projects[i]:secondary[i],description:"Design and delivery for "+company+", including review, revisions and handover.",status:j===0?"in_progress":"completed",priority:i%3===0?"high":"medium",progress,assignedTeam:team,archived:false,dueDate:due,completedAt:j===1?due:null,createdAt:date(created),updatedAt:now}));
        for(let k=0;k<2;k++) {
          const number="INV-"+invoiceSeq++, amount=1200+(i+1)*225+j*750+k*125.5;
          const invoiceStatus=k===0?"paid":j===0?"sent":"draft";
          writeJobs.push(write("invoices","portfolio_invoice_"+number,{agencyId:agencyUid,clientId:id,projectId:pid,number,status:invoiceStatus,amount,currency:"USD",lineItems:[{uid:"li-1",description:j===0?projects[i]:secondary[i],quantity:1,unitPrice:amount}],notes:"Payment is due within 14 days.",issuedDate:invoiceStatus==="draft"?null:date(created),dueDate:due,paidDate:invoiceStatus==="paid"?paidDate:null,createdAt:date(created),updatedAt:now}));
        }
      }
      writeJobs.push(write("messages","portfolio_thread_"+i,{agencyId:agencyUid,clientId:id,senderId:agencyUid,senderType:"agency",senderName:agency.fullName,senderAvatarUrl:null,content:["The first draft is ready for review.","I’ve shared the updated scope and next steps.","Thanks for the feedback — we’ll incorporate it this week.","Your project handover is ready."][i%4],attachments:[],createdAt:date("2026-12-"+String(4+i).padStart(2,"0"))}));
    }
    const thread=[
      ["agency","Hi Rudo — the revised packaging direction is ready for review.","2026-12-04"],
      ["client","Thanks Tariro. We love the cleaner layout. Can we increase the contrast on the ingredient panel?","2026-12-06"],
      ["agency","Absolutely. I’ve updated the hierarchy and sent the new proofs to the printer.","2026-12-08"],
      ["client","The team has approved the direction. Please proceed with the final artwork.","2026-12-10"],
      ["agency","Great. The final artwork checklist is attached. We’re on track for the next production run.","2026-12-14"],
      ["agency","The next review is scheduled for Thursday. Let me know if anything changes on your side.","2026-12-15"]
    ];
    for (const [i,[role,content,day]] of thread.entries()) {
      const names=i===4?["Artwork-review-checklist.txt","Packaging-handover-notes.txt"]:i===2?["Print-proof-feedback.txt"]:i===0?["Creative-direction-brief.txt"]:[];
      const attachments=names.map(name=>{const body="Fictional Taskly portfolio sample: "+name+"\nNo real customer or payment information.";return {name,url:"data:text/plain;charset=utf-8,"+encodeURIComponent(body),sizeBytes:Buffer.byteLength(body),contentType:"text/plain"}});
      writeJobs.push(write("messages","portfolio_primary_"+i,{agencyId:agencyUid,clientId:primary,senderId:role==="agency"?agencyUid:clientUid,senderType:role,senderName:role==="agency"?agency.fullName:client.fullName,senderAvatarUrl:null,content,attachments,createdAt:date(day)}));
    }
    for(const [i,content] of ["Finalise the ingredient panel hierarchy before sending the production files.","Client approved the revised colour palette; keep the original typography.","Confirm the printer’s preferred bleed and proof turnaround."].entries()){
      writeJobs.push(write("notes","portfolio_note_"+i,{agencyId:agencyUid,clientId:primary,projectId:"packaging",authorId:agencyUid,authorName:agency.fullName,authorAvatarUrl:null,content,attachmentCount:0,createdAt:date("2026-12-"+String(12+i)),updatedAt:now}));
    }
    await Promise.all(writeJobs);
  });
  return env;
}
