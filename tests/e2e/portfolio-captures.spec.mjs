import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { agency, client, PASSWORD } from "../../scripts/seed-preview.mjs";
import { seedPortfolioWorkspace } from "../../scripts/seed-portfolio.mjs";
const output="artifacts/portfolio-captures";
mkdirSync(output,{recursive:true});
test.describe.configure({mode:"serial",timeout:180000});
let env;
test.beforeAll(async()=>{env=await seedPortfolioWorkspace()});
test.afterAll(async()=>{await env?.cleanup()});
const views=[
  ["TK-00-agency-overview","/dashboard","Recent clients"],
  ["TK-01-project","/dashboard/projects/packaging","Packaging refresh"],
  ["TK-02-invoice","/dashboard/invoices/demo_invoice_1004","INV-1004"],
  ["TK-04-clients","/dashboard/clients","Clients"],
  ["TK-05-invoices","/dashboard/invoices","Invoices"],
  ["TK-06-client-file","/dashboard/clients/demo_relationship_01","Rudo Chikore"],
];
const clientViews=[
  ["TK-03-client-portal","/dashboard","Projects"],
  ["TK-07-client-projects","/dashboard/projects","Projects"],
  ["TK-08-client-messages","/dashboard/messages","Field & Margin Studio"],
];
for(const [role,email,routes] of [["agency",agency.email,views],["client",client.email,clientViews]]){
  for(const [device,width,height,theme] of [["desktop",1440,900,"light"],["mobile",390,844,"light"],["dark",1440,900,"dark"]]){
    test(role+" "+device,async({browser})=>{
      const context=await browser.newContext({baseURL:"http://127.0.0.1:3000",viewport:{width,height},deviceScaleFactor:2,colorScheme:theme,reducedMotion:"reduce",locale:"en-US",timezoneId:"Africa/Harare"});
      const page=await context.newPage();
      await page.goto("/auth/login");
      await page.getByPlaceholder("you@company.com").fill(email);
      await page.getByPlaceholder("Enter your password").fill(PASSWORD);
      await page.getByRole("button",{name:/sign in/i}).click();
      await expect(page).toHaveURL(/\/dashboard$/,{timeout:20000});
      for(const [name,path,label] of routes){
        await page.goto(path);
        await expect(page.locator("main#taskly-main")).toBeVisible({timeout:20000});
        await expect(page.locator("main#taskly-main").getByText(label,{exact:true}).filter({visible:true}).first()).toBeVisible({timeout:20000});
        await expect(page.locator("main#taskly-main [aria-busy=true]")).toHaveCount(0,{timeout:20000});
        await page.evaluate(()=>document.fonts.ready);
        await page.waitForTimeout(900);
        await page.screenshot({path:output+"/"+name+"-"+device+".png",animations:"disabled"});
      }
      await context.close();
    });
  }
}
