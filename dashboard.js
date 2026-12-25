(async () => {
 const $ = s => document.querySelector(s);
 const msg = (s, bad=false) => { const el=$("#message"); if(el){el.textContent=s;el.className=bad?"notice danger":"notice";} };
 const client = window.moAuth?.client;
 if (!window.moAuth?.ready || !client) { msg("Supabase setup হয়নি। config.js তৈরি করে URL ও anon key বসান।",true); return; }
 let sessionInfo;
 try { sessionInfo = await window.moAuth.getProfile(); } catch(e) { msg("Profile load হয়নি: "+e.message,true); return; }
 if (!sessionInfo) { msg("প্রথমে Login করুন। এই প্যানেল শুধু অনুমোদিত অ্যাকাউন্টের জন্য।",true); $("#panel")?.classList.add("hidden"); return; }
 const {user,profile}=sessionInfo;
 $("#who") && ($("#who").textContent = `${profile.full_name || user.email} · ${profile.role}`);
 const requiredRole = document.body.dataset.requiredRole;
 if (requiredRole && profile.role !== requiredRole && profile.role !== "admin") {
   msg("এই প্যানেল ব্যবহারের অনুমতি আপনার অ্যাকাউন্টে নেই।",true); $("#panel")?.classList.add("hidden"); return;
 }
 $("#signOut")?.addEventListener("click", async()=>{await window.moAuth.signOut();location.href="index.html";});
 if (document.body.dataset.page === "admin") await loadAdmin();
 if (document.body.dataset.page === "seller") await loadSeller();

 async function loadAdmin(){
   const [users, products, orders, ledger] = await Promise.all([
    client.from("profiles").select("id,full_name,role,created_at").order("created_at",{ascending:false}).limit(100),
    client.from("products").select("id,title,price,status,seller_id,created_at").order("created_at",{ascending:false}).limit(100),
    client.from("orders").select("id,status,total,created_at").order("created_at",{ascending:false}).limit(100),
    client.from("wallet_ledger").select("id,entry_type,amount,reference,created_at").order("created_at",{ascending:false}).limit(100)
   ]);
   for(const r of [users,products,orders,ledger]) if(r.error) throw r.error;
   $("#usersCount").textContent=users.data.length; $("#productsCount").textContent=products.data.length;
   $("#ordersCount").textContent=orders.data.length; $("#ledgerCount").textContent=ledger.data.length;
   $("#userRows").innerHTML=users.data.map(x=>`<tr><td>${esc(x.full_name||"—")}</td><td>${esc(x.role)}</td><td>${new Date(x.created_at).toLocaleDateString()}</td></tr>`).join("");
   $("#productRows").innerHTML=products.data.map(x=>`<tr><td>${esc(x.title)}</td><td>₹${Number(x.price).toFixed(2)}</td><td>${esc(x.status)}</td></tr>`).join("");
   $("#orderRows").innerHTML=orders.data.map(x=>`<tr><td>${x.id.slice(0,8)}</td><td>${esc(x.status)}</td><td>₹${Number(x.total).toFixed(2)}</td></tr>`).join("");
   $("#ledgerRows").innerHTML=ledger.data.map(x=>`<tr><td>${esc(x.entry_type)}</td><td>₹${Number(x.amount).toFixed(2)}</td><td>${esc(x.reference)}</td></tr>`).join("");
 }
 async function loadSeller(){
   const {data,error}=await client.from("products").select("id,title,price,stock,status,created_at").eq("seller_id",user.id).order("created_at",{ascending:false});
   if(error) throw error;
   $("#sellerRows").innerHTML=data.map(x=>`<tr><td>${esc(x.title)}</td><td>₹${Number(x.price).toFixed(2)}</td><td>${x.stock}</td><td>${esc(x.status)}</td></tr>`).join("");
   $("#productForm")?.addEventListener("submit",async e=>{
     e.preventDefault(); const f=new FormData(e.currentTarget);
     const row={seller_id:user.id,title:String(f.get("title")).trim(),description:String(f.get("description")).trim(),price:Number(f.get("price")),stock:Number(f.get("stock")),status:"draft"};
     if(!row.title || !Number.isFinite(row.price) || row.price<0 || !Number.isInteger(row.stock) || row.stock<0){msg("তথ্য সঠিকভাবে দিন।",true);return;}
     const {error}=await client.from("products").insert(row);
     if(error){msg("পণ্য যোগ হয়নি: "+error.message,true);return;}
     e.currentTarget.reset(); msg("পণ্য Draft হিসেবে জমা হয়েছে। Admin অনুমোদনের পর প্রকাশ করা যাবে।"); await loadSeller();
   });
 }
 function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
})().catch(e=>{const m=document.querySelector("#message");if(m){m.textContent="ত্রুটি: "+e.message;m.className="notice danger";}});
