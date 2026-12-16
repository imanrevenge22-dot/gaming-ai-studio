# راه‌اندازی EmiX.VI Community

1. در Supabase یک پروژه بساز.
2. محتوای schema.sql را در SQL Editor اجرا کن.
3. فایل config.js را از config.example.js کپی کن و Project URL و anon/publishable key را وارد کن. این کلید عمومی است؛ هرگز service_role key را در سایت قرار نده.
4. Edge Function با نام username-login را deploy کن و در secrets این مقادیر را تنظیم کن: SUPABASE_URL، SUPABASE_ANON_KEY، SUPABASE_SERVICE_ROLE_KEY، SITE_ORIGIN=https://imanrevenge22-dot.github.io
5. برای ارسال کد OTP، در Authentication > Email Templates قالب Confirm signup را روی {{ .Token }} تنظیم کن. در Authentication > Providers > Email تأیید ایمیل فعال باشد.
6. بعد از ساخت حساب مدیر، در SQL Editor دستور ارتقای role در انتهای schema.sql را با username خودت اجرا کن.
7. در Authentication > URL Configuration آدرس سایت GitHub Pages را به Site URL و Redirect URLs اضافه کن.

تا زمانی که پروژه Supabase و config.js واقعی تنظیم نشوند، فرم‌ها عمداً پیام «سرویس هنوز راه‌اندازی نشده» می‌دهند و اطلاعاتی را در مرورگر ذخیره نمی‌کنند.
