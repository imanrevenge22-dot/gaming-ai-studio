"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowUpLeft, Bike, CarFront, ChevronLeft, Compass, Gamepad2,
  Menu, Search, ShieldCheck, Sparkles, X
} from "lucide-react";

const categories = [
  { icon: CarFront, title: "خودروها", detail: "ماشین‌های دنیای وایس سیتی", count: "120+" },
  { icon: Bike, title: "موتورها", detail: "از موتورهای شهری تا اسپرت", count: "45+" },
  { icon: Compass, title: "نقشه بازی", detail: "مکان‌ها و نقاط مهم", count: "نقشه تعاملی" },
];

const searchItems = [
  { title: "خودروها", detail: "جست‌وجو در دیتابیس ماشین‌ها", keywords: "ماشین car خودرو وسیله", href: "/legacy/vehicles.html?kind=car" },
  { title: "موتورها", detail: "دیتابیس موتورها و موتورهای اسپرت", keywords: "موتور موتور سیکلت bike moto motorcycle", href: "/legacy/vehicles.html?kind=moto" },
  { title: "نقشه تعاملی", detail: "مکان‌ها و نمایش وسایل روی نقشه", keywords: "map مکان نقشه لوکیشن", href: "/legacy/map.html" },
  { title: "گالری کاربران", detail: "تصاویر تأییدشده جامعه EmiX", keywords: "گالری عکس کاربران community", href: "/legacy/community.html" },
  { title: "ورود و ثبت‌نام", detail: "ورود به حساب و گاراژ شخصی", keywords: "login signup account حساب", href: "/legacy/auth.html" },
];

export default function HomePage() {
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const searchResults = normalizedQuery
    ? searchItems.filter(item => `${item.title} ${item.detail} ${item.keywords}`.toLocaleLowerCase().includes(normalizedQuery)).slice(0, 5)
    : [];

  return (
    <main className="min-h-screen overflow-hidden bg-ink text-white">
      <div className="pointer-events-none fixed inset-0 soft-grid opacity-50" />
      <div className="pointer-events-none fixed inset-0 hero-glow" />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090b10]/85 backdrop-blur-2xl">
        <div className="container flex h-[82px] items-center gap-5">
          <a href="#" className="flex shrink-0 items-center gap-2 text-2xl font-black tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent shadow-glow"><Gamepad2 size={22}/></span>
            <span>EmiX<span className="text-accent">.VI</span></span>
          </a>
          <div className="relative mx-auto hidden w-full max-w-[470px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3 md:flex">
            <Search size={18} className="text-white/40"/>
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === "Enter") window.location.href = searchResults[0]?.href || `/legacy/vehicles.html?q=${encodeURIComponent(query)}`; }} placeholder="جست‌وجوی خودرو، موتور، مکان..." className="w-full bg-transparent text-sm outline-none placeholder:text-white/35" aria-label="جست‌وجو در EmiX.VI"/>
            <kbd className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-white/35">↵</kbd>
            {normalizedQuery && <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#11151d] p-2 shadow-2xl">{searchResults.length ? searchResults.map(item => <a key={item.title} href={item.href} className="block rounded-xl px-4 py-3 transition hover:bg-white/[0.07]"><span className="block text-sm font-bold">{item.title}</span><span className="mt-1 block text-xs text-white/45">{item.detail}</span></a>) : <a href={`/legacy/vehicles.html?q=${encodeURIComponent(query)}`} className="block rounded-xl px-4 py-3 text-sm hover:bg-white/[0.07]">جست‌وجوی «{query}» در همه وسایل نقلیه</a>}</div>}
          </div>
          <nav className="hidden items-center gap-7 text-sm text-white/65 lg:flex">
            <a className="transition hover:text-white" href="#explore">کاوش</a>
            <a className="transition hover:text-white" href="#map">نقشه</a>
          </nav>
          <button onClick={() => setDrawer(true)} aria-label="باز کردن منو" className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] transition hover:border-accent/50 hover:bg-accent/10"><Menu size={21}/></button>
        </div>
      </header>

      <section className="container relative z-10 pb-16 pt-16 md:pb-24 md:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.65}}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-xs text-red-200">
              <Sparkles size={14}/> دنیای GTA VI، یک‌جا و همیشه در دسترس
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-[1.35] tracking-tight md:text-6xl">
              وایس سیتی رو
              <span className="block bg-gradient-to-l from-[#f3d9ae] via-white to-[#e86a70] bg-clip-text text-transparent">از نزدیک کشف کن.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/55 md:text-lg">
              پایگاه جامع خودروها، موتورها، مکان‌ها و اتفاقات دنیای GTA VI؛ با نقشه تعاملی و جامعه‌ای برای طرفدارها.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#explore" className="inline-flex items-center gap-3 rounded-xl bg-accent px-6 py-4 text-sm font-bold shadow-glow transition hover:-translate-y-0.5 hover:bg-[#f04d55]">شروع کاوش <ArrowLeft size={17}/></a>
              <a href="#map" className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-4 text-sm font-semibold transition hover:bg-white/10">مشاهده نقشه <Compass size={17}/></a>
            </div>
            <div className="mt-12 flex flex-wrap gap-8 border-t border-white/10 pt-7">
              <div><div className="text-2xl font-black">165<span className="text-accent">+</span></div><div className="mt-1 text-xs text-white/40">وسیله نقلیه</div></div>
              <div><div className="text-2xl font-black">01</div><div className="mt-1 text-xs text-white/40">نقشه تعاملی</div></div>
              <div><div className="text-2xl font-black">LIVE</div><div className="mt-1 text-xs text-white/40">جامعه کاربران</div></div>
            </div>
          </motion.div>

          <motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}} transition={{duration:.8}} className="relative">
            <div className="absolute -inset-8 rounded-[40px] bg-accent/10 blur-3xl"/>
            <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#171b22] shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-tr from-black via-black/10 to-transparent"/>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(226,177,116,.22),transparent_35%),linear-gradient(135deg,#252832,#11141a_60%,#301b20)]"/>
              <div className="relative flex aspect-[1.08] flex-col justify-between p-7 md:p-10">
                <div className="flex items-center justify-between"><span className="rounded-full border border-white/15 bg-black/20 px-3 py-1.5 text-[10px] tracking-[.2em] text-white/60">VICE CITY DATABASE</span><span className="text-xs text-white/40">01 / 04</span></div>
                <div>
                  <div className="mb-3 text-xs font-bold tracking-[.3em] text-gold">THE WORLD IS YOURS</div>
                  <div className="text-4xl font-black leading-tight md:text-6xl">WELCOME TO<br/><span className="text-accent">VICE CITY</span></div>
                  <p className="mt-4 max-w-xs text-sm leading-7 text-white/55">هر گوشه از شهر، یک داستان تازه برای کشف کردن دارد.</p>
                  <a href="#explore" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-white">ورود به دنیای EmiX <ArrowUpLeft size={17}/></a>
                </div>
                <div className="flex items-center justify-between border-t border-white/15 pt-4 text-[10px] tracking-widest text-white/35"><span>EMIX.VI DATABASE</span><span>EST. 2026</span></div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="explore" className="container relative z-10 py-14">
        <div className="mb-8 flex items-end justify-between"><div><div className="mb-2 text-xs font-bold tracking-[.25em] text-accent">EXPLORE THE CITY</div><h2 className="text-3xl font-black">از کجا شروع کنیم؟</h2></div><a href="#map" className="hidden items-center gap-2 text-sm text-white/50 transition hover:text-white sm:flex">همه بخش‌ها <ChevronLeft size={16}/></a></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((item, i) => <motion.a key={item.title} href={i===2?"#map":`/legacy/vehicles.html?kind=${i===1?"moto":"car"}`} whileHover={{y:-5}} className="group rounded-2xl border border-white/10 bg-white/[0.035] p-6 transition hover:border-accent/40 hover:bg-white/[0.06]">
            <div className="mb-8 flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white/[0.07] text-gold transition group-hover:bg-accent group-hover:text-white"><item.icon size={22}/></span><ArrowUpLeft size={18} className="text-white/25 transition group-hover:-translate-x-1 group-hover:text-accent"/></div>
            <h3 className="text-lg font-extrabold">{item.title}</h3><p className="mt-2 text-sm text-white/45">{item.detail}</p><div className="mt-6 border-t border-white/10 pt-4 text-xs text-gold/80">{item.count}</div>
          </motion.a>)}
        </div>
      </section>

      <section id="map" className="container relative z-10 py-14">
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#11151d]">
          <div className="grid lg:grid-cols-[.8fr_1.2fr]">
            <div className="p-8 md:p-12"><div className="mb-3 text-xs font-bold tracking-[.25em] text-accent">INTERACTIVE MAP</div><h2 className="text-3xl font-black">شهر رو<br/>روی نقشه پیدا کن.</h2><p className="mt-5 text-sm leading-8 text-white/50">مکان خودروها و موتورها رو پیدا کن، جزئیات هر نقطه رو ببین و شهر رو با جزئیات بیشتری بشناس.</p><a href="/legacy/map.html" className="mt-8 inline-flex items-center gap-3 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold transition hover:border-accent hover:bg-accent/10">باز کردن نقشه <ArrowLeft size={16}/></a></div>
            <div className="relative min-h-[280px] overflow-hidden bg-[#18212a]">
              <div className="absolute inset-0 opacity-70" style={{backgroundImage:"linear-gradient(rgba(215,180,119,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(215,180,119,.08) 1px,transparent 1px)",backgroundSize:"34px 34px",transform:"rotate(-12deg) scale(1.3)"}}/>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_45%,rgba(67,117,118,.35),transparent_60%)]"/>
              <div className="absolute left-[24%] top-[25%] h-3 w-3 rounded-full bg-accent shadow-[0_0_24px_8px_rgba(232,61,69,.4)]"/><div className="absolute left-[63%] top-[58%] h-3 w-3 rounded-full bg-gold shadow-[0_0_24px_8px_rgba(215,180,119,.35)]"/><div className="absolute left-[48%] top-[36%] h-2 w-2 rounded-full bg-white shadow-[0_0_18px_6px_rgba(255,255,255,.25)]"/>
              <div className="absolute bottom-5 left-5 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-[10px] tracking-widest text-white/55">VICE CITY / MAP PREVIEW</div>
            </div>
          </div>
        </div>
      </section>

      <section id="community" className="container relative z-10 py-14">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[26px] border border-accent/20 bg-gradient-to-l from-accent/15 via-white/[0.035] to-transparent p-8 md:flex-row md:items-center md:p-10">
          <div><div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[.2em] text-gold"><ShieldCheck size={14}/> EMIX COMMUNITY</div><h2 className="text-2xl font-black md:text-3xl">بخشی از جامعه EmiX باش.</h2><p className="mt-3 text-sm text-white/50">تصاویر و تجربه‌هات رو با بقیه طرفدارها به اشتراک بذار.</p></div>
          <a href="/legacy/community.html" className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-black text-black transition hover:bg-gold">ورود به گالری کاربران <ArrowLeft size={16}/></a>
        </div>
      </section>

      <footer className="relative z-10 mt-12 border-t border-white/10">
        <div className="container flex flex-col gap-4 py-8 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between"><span>© 2026 EmiX.VI — ساخته‌شده برای طرفداران GTA VI</span><span>VICE CITY IS CALLING.</span></div>
      </footer>

      <AnimatePresence>
        {drawer && <><motion.button aria-label="بستن منو" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setDrawer(false)} className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm"/><motion.aside initial={{x:"100%"}} animate={{x:0}} exit={{x:"100%"}} transition={{type:"spring",damping:28,stiffness:260}} className="fixed right-0 top-0 z-[60] flex h-full w-[min(390px,88vw)] flex-col border-l border-white/10 bg-[#0e1118] p-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-6"><div className="text-xl font-black">EmiX<span className="text-accent">.VI</span></div><button onClick={()=>setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 hover:bg-white/10"><X size={19}/></button></div>
          <div className="relative mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-3"><div className="flex items-center gap-2 text-white/40"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")window.location.href=searchResults[0]?.href||`/legacy/vehicles.html?q=${encodeURIComponent(query)}`;}} placeholder="جست‌وجو در EmiX..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35" aria-label="جست‌وجو در EmiX"/></div>{normalizedQuery && <div className="mt-2 border-t border-white/10 pt-2">{searchResults.length ? searchResults.map(item=><a key={item.title} href={item.href} onClick={()=>setDrawer(false)} className="block rounded-lg px-3 py-3 hover:bg-white/[0.06]"><span className="block text-sm font-bold">{item.title}</span><span className="mt-1 block text-xs text-white/45">{item.detail}</span></a>) : <a href={`/legacy/vehicles.html?q=${encodeURIComponent(query)}`} onClick={()=>setDrawer(false)} className="block rounded-lg px-3 py-3 text-sm hover:bg-white/[0.06]">جست‌وجوی «{query}» در همه وسایل نقلیه</a>}</div>}</div>
          <nav className="mt-7 flex flex-col gap-2 text-sm">{[["صفحه اصلی","#"],["خودروها","/legacy/vehicles.html?kind=car"],["موتورها","/legacy/vehicles.html?kind=moto"],["نقشه تعاملی","/legacy/map.html"],["گالری کاربران","/legacy/community.html"],["ورود / ثبت‌نام","/legacy/auth.html"]].map(([label,href])=><a key={label} href={href} onClick={()=>setDrawer(false)} className="flex items-center justify-between rounded-xl px-4 py-4 text-white/75 transition hover:bg-white/[0.06] hover:text-white">{label}<ChevronLeft size={16} className="text-white/25"/></a>)}</nav>
          <div className="mt-auto rounded-2xl border border-accent/20 bg-accent/10 p-4"><div className="text-sm font-bold">VICE CITY DATABASE</div><p className="mt-2 text-xs leading-6 text-white/45">همه چیز درباره دنیای GTA VI، در یک تجربه یکپارچه.</p></div>
        </motion.aside></>}
      </AnimatePresence>
    </main>
  );
}
