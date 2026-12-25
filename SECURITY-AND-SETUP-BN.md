# Muskan Online — নিরাপদ Backend Setup (বাংলা)

## এই সংস্করণে কী যোগ হয়েছে
- Supabase Auth-ভিত্তিক email/password signup ও login page
- PostgreSQL schema: profiles, products, orders, order_items, wallet_ledger, audit_logs
- Row Level Security (RLS) policies
- Admin-only dashboard; seller-only panel; customer wallet passbook read-only
- Seller product submission: নতুন পণ্য Draft হিসেবে জমা হয়
- Capacitor Android wrapper configuration ও APK build guide

## ধাপ ১ — Supabase project
1. Supabase-এ নতুন project তৈরি করুন।
2. Project Settings → API থেকে Project URL ও anon/publishable key নিন।
3. `config.example.js` কপি করে `config.js` নাম দিন। URL ও anon key বসান।
4. Supabase SQL Editor-এ `backend/supabase-schema.sql`-এর সম্পূর্ণ SQL চালান।
5. Authentication → Providers-এ Email চালু রাখুন। Email confirmation চালু রাখার পরামর্শ দেওয়া হচ্ছে।

## ধাপ ২ — প্রথম Admin তৈরি
1. `login.html` থেকে নিজের email দিয়ে account তৈরি করুন।
2. Supabase Dashboard → Authentication → Users-এ নিজের user UUID কপি করুন।
3. SQL Editor-এ এই SQL চালান (UUID বদলে):
   `update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';`
4. Logout করে আবার Login করুন। `admin.html` খুলে যাচাই করুন।
5. কাউকে Admin role দেবেন না, যতক্ষণ না পরিচয় ও অনুমতি যাচাই করেছেন।

## ধাপ ৩ — Seller
- নতুন account স্বয়ংক্রিয়ভাবে Customer role পাবে।
- Admin কর্তৃক যাচাইয়ের পর SQL Editor-এ নির্দিষ্ট user UUID-এর role `seller` করা যাবে:
  `update public.profiles set role='seller' where id='SELLER_AUTH_USER_UUID';`
- Seller panel থেকে পণ্য জমা হবে Draft হিসেবে। Admin approval workflow এখনো ম্যানুয়াল; production-এ dedicated server-side admin action যুক্ত করতে হবে।

## Wallet / Payments — গুরুত্বপূর্ণ
- এই সংস্করণে কোনো live-money wallet top-up, withdrawal, UPI/card collection বা money transfer নেই।
- Wallet page কেবল trusted backend থেকে তৈরি ledger entry দেখানোর কাঠামো।
- `wallet_ledger`-এ browser/user থেকে INSERT/UPDATE/DELETE policy নেই। এতে client-side balance জাল করা ঠেকানোর প্রাথমিক ব্যবস্থা আছে।
- বাস্তব টাকা নেওয়ার আগে অনুমোদিত payment gateway, server-side webhook signature verification, idempotency, reconciliation, refund workflow, audit logging, fraud controls এবং আইনগত/কর-সংক্রান্ত যাচাই প্রয়োজন।
- Supabase `service_role` key কখনো `config.js`, HTML, JavaScript, GitHub repository বা APK-তে রাখবেন না। এটি শুধু নিরাপদ server environment-এ থাকতে পারে।

## Hosting
- Static site Cloudflare Pages-এ deploy করা যাবে।
- `config.js`-এ শুধু public anon key থাকবে; RLS সবসময় চালু রাখুন।
- `config.js`-এ বাস্তব URL/key বসানোর আগে `config.example.js`-এর placeholder বদলান।
- GitHub-এ `config.js` commit না করাই ভালো; deployment environment-এ public config inject করার ব্যবস্থা নিন।

## এখনও production-ready নয়
- Phone OTP login; password reset UX; social login
- Product image upload/storage bucket policies
- Admin product approval UI, seller KYC/onboarding, disputes/returns/shipping
- Order checkout transaction and stock locking
- Payment gateway and trusted wallet ledger writer
- Audit-log server writer, rate limiting, monitoring, backups
- Privacy/terms, consent, data deletion, tax/invoice compliance
- Final Android APK build/sign/test

এই starter-এ নিরাপত্তার কিছু মৌলিক ভিত্তি ও UI আছে, কিন্তু এটি সম্পূর্ণ audited commerce platform নয়। বাস্তব গ্রাহকের টাকা বা সংবেদনশীল তথ্য নেওয়ার আগে অভিজ্ঞ developer দিয়ে security review করান।
