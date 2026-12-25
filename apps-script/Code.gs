/**
 * MUSKAN ONLINE - Google Apps Script starter API
 * IMPORTANT: This is a development scaffold, not production-grade commerce/authentication.
 * Create a Google Sheet, paste this file in Apps Script, set SPREADSHEET_ID,
 * run setupSheets() once, then deploy as Web App (execute as owner).
 */
const SPREADSHEET_ID = "PASTE_YOUR_GOOGLE_SHEET_ID_HERE";
const SHEETS = {
  Products: ["product_id","name","category","brand","price","mrp","stock","status","image_url","description","created_at"],
  Customers: ["user_id","name","email","mobile","account_type","created_at","status"],
  Orders: ["order_id","user_id","items_json","subtotal","status","shipping_address","created_at"],
  Reviews: ["review_id","user_id","rating","comment","status","created_at"],
  Notices: ["notice_id","message","active","start_at","end_at"],
  SiteSlides: ["slide_id","image_url","alt_text","active","sort_order"],
  SupportTickets: ["ticket_id","user_id","subject","message","status","created_at"],
  WalletLedger: ["ledger_id","user_id","entry_type","amount","reference","status","created_at"],
  Referrals: ["referral_id","referrer_user_id","referred_user_id","status","created_at"]
};

function setupSheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(SHEETS).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) sh.appendRow(SHEETS[name]);
  });
  return {ok:true, message:"Muskan Online sheet tabs are ready."};
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "health";
  if (action === "health") return json_({ok:true,service:"Muskan Online API",version:"0.1.0"});
  if (action === "products") return json_({ok:true,products:readRows_("Products").filter(x=>String(x.status).toLowerCase()!=="inactive")});
  if (action === "notices") return json_({ok:true,notices:readRows_("Notices").filter(x=>String(x.active).toLowerCase()==="true")});
  if (action === "slides") return json_({ok:true,slides:readRows_("SiteSlides").filter(x=>String(x.active).toLowerCase()==="true").sort((a,b)=>Number(a.sort_order)-Number(b.sort_order))});
  return json_({ok:false,error:"Unknown action"});
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents || "{}"); }
  catch (err) { return json_({ok:false,error:"Invalid JSON"}); }
  // Public write actions are intentionally disabled until authentication,
  // rate limiting, validation and anti-spam controls are implemented.
  return json_({ok:false,error:"Write actions are disabled in starter mode. Secure authentication and validation must be added first."});
}

function readRows_(sheetName) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(sheetName);
  if (!sh || sh.getLastRow() < 2) return [];
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  return values.map(row => headers.reduce((obj,key,i)=>(obj[key]=row[i],obj),{}));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
