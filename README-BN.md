# Muskan Online — Extended Starter (বাংলা)

এই ZIP-এ আগের storefront-এর সঙ্গে secure-backend starter, Admin/Seller panel, read-only wallet ledger structure এবং Android Capacitor wrapper যোগ করা হয়েছে।

## আগে পড়ুন
1. `SECURITY-AND-SETUP-BN.md` — Supabase database ও secure login সেটআপ।
2. `ANDROID-APK-BN.md` — Android APK তৈরির ধাপ।
3. `backend/supabase-schema.sql` — database tables ও RLS policies।

## নতুন ফাইল
- `login.html`, `account.html` — signup/login ও account page
- `admin.html` — admin-only dashboard
- `seller.html` — seller-only product submission panel
- `wallet.html` — read-only wallet passbook
- `auth.js`, `dashboard.js`, `dashboard.css` — authentication/dashboard logic
- `config.example.js` — public Supabase configuration template
- `backend/supabase-schema.sql` — database schema and access policies
- `package.json`, `capacitor.config.json` — Android wrapper setup

## আগের Storefront
`index.html`, `styles.css`, `app.js`, PWA manifest/service worker আগের মতো রয়েছে।

## গুরুত্বপূর্ণ
এই ZIP কোনো finished audited marketplace নয় এবং APK binary তৈরি করা হয়নি। Real-money wallet, payment gateway, withdrawals, production seller verification এবং automated order fulfilment এখনো চালু নয়। নিরাপদ server-side implementation ও review ছাড়া live টাকা বা সংবেদনশীল তথ্য ব্যবহার করবেন না। Supabase service_role key কখনো frontend বা APK-তে দেবেন না।
