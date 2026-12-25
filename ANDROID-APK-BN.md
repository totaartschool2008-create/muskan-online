# Android APK build guide (বাংলা)

এই ZIP-এ Capacitor wrapper configuration যোগ করা হয়েছে; **এটি নিজে থেকে APK নয়**। APK বানাতে কম্পিউটার, Node.js, Android Studio এবং Android SDK লাগবে।

1. Cloudflare Pages-এ HTTPS website deploy করে পরীক্ষা করুন।
2. এই folder-এ `npm install` চালান।
3. `npx cap add android` চালান (Android folder তৈরি হবে)।
4. `npx cap sync android` চালান।
5. `npx cap open android` চালিয়ে Android Studio খুলুন।
6. Android Studio-তে Build → Generate Signed Bundle / APK → APK বেছে নিন।
7. নিজের signing key নিরাপদে backup রাখুন। APK প্রকাশের আগে real device-এ login, navigation ও offline behaviour পরীক্ষা করুন।

**নোট:** Capacitor wrapper তৈরি হয়েছে; এখানে APK binary, signing key বা Google Play publication তৈরি করা হয়নি। APK sideload করলে Android security warning দেখাতে পারে। প্রথমে PWA install দিয়ে পরীক্ষা করা সহজ।
