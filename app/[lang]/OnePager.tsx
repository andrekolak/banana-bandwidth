'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

// ===== seeded RNG utilities (sfc32 + xmur3) =====
function xmur3(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}
function sfc32(a: number, b: number, c: number, d: number) {
  return function () {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; 
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}
function makeRNG(seed = '22') {
  const seedFn = xmur3(String(seed));
  const a = seedFn(); const b = seedFn(); const c = seedFn(); const d = seedFn();
  return sfc32(a, b, c, d);
}

// ===== π data and glitcher =====
const PI = (
  "3141592653589793238462643383279502884197169399375105820974944592307816406" +
  "2862089986280348253421170679821480865132823066470938446095505822317253594" +
  "0812848111745028410270193852110555964462294895493038196442881097566593344" +
  "6128475648233786783165271201909145648566923460348610454326648213393607260" +
  "2491412737245870066063155881748815209209628292540917153643678925903600113" +
  "3053054882046652138414695194151094330572703657595919530921861179316117905" +
  "1185480744623799627495673518857527248912279381830119491298336733624406566" +
  "4308602139494639522473719070217986094370277053921717629317675238467481846" +
  "7669405132000568127145263560827785771342757789609173637178721468440901224" +
  "9534301465495853710507922796892589235420199561121290219608640344181598198" +
  "6297747713099605187072113499999983729780499510597317328160963185950244594" +
  "5534690830264252230825334468503526193118817101000313783875288658753320838" +
  "1420617177669147303598253490428755468731159562863882353787593751957781857" +
  "780532171226806613001927876611959092164201989"
);
const GLYPHS = ["π","∞","∅","Δ","?","⚡","💀"] as const;

function nextPiGlitch({ rng, entropy = 0.3, length = 220 }: { rng: () => number; entropy?: number; length?: number; }) {
  const takeLen = Math.min(length, PI.length);
  if (rng() < entropy) {
    const arr = PI.slice(0, takeLen).split("");
    const swaps = Math.max(1, Math.floor(arr.length / 100));
    for (let i = 0; i < swaps; i++) {
      const j = Math.floor(rng() * arr.length);
      arr[j] = GLYPHS[Math.floor(rng() * GLYPHS.length)] as any;
    }
    return arr.join("");
  } else {
    const source = PI.split("");
    const out: string[] = [];
    for (let i = 0; i < takeLen; i++) {
      const idx = Math.floor(rng() * source.length);
      out.push(source[idx]);
      source.splice(idx, 1);
    }
    return out.join("");
  }
}

function cx(...parts: (string | undefined | false | null)[]) {
  return parts.filter(Boolean).join(" ");
}

function KhangaiSVG({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 500" className={className} aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#0b1220" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="ridgeA" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="ridgeB" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#84cc16" />
        </linearGradient>
        <linearGradient id="ridgeC" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
      </defs>
      <rect width="1200" height="500" fill="url(#sky)" />
      <path d="M0 320 C 150 260, 250 260, 400 320 C 520 360, 700 330, 820 300 C 930 275, 1050 300, 1200 340 L 1200 500 L 0 500 Z" fill="url(#ridgeA)" opacity=".35" />
      <path d="M0 360 C 140 300, 300 310, 450 355 C 600 400, 750 360, 900 340 C 1000 330, 1100 350, 1200 380 L 1200 500 L 0 500 Z" fill="url(#ridgeB)" opacity=".45" />
      <path d="M0 400 C 160 360, 320 380, 480 410 C 650 445, 820 420, 1000 410 C 1100 405, 1150 430, 1200 450 L 1200 500 L 0 500 Z" fill="url(#ridgeC)" opacity=".55" />
    </svg>
  )
}

function VibeToggle({ vibe, setVibe }: { vibe: 'team'|'seem', setVibe: (v: 'team'|'seem') => void }) {
  const checked = vibe === 'team';
  return (
    <button
      onClick={() => setVibe(checked ? 'seem' : 'team')}
      className={cx('relative inline-flex h-8 w-16 shrink-0 cursor-pointer items-center rounded-full border border-white/10 transition', checked ? 'bg-emerald-500/30' : 'bg-cyan-500/30')}
      aria-label="Toggle TEAM HAPPY / SEEM HAPPY"
    >
      <span className={cx('pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition', checked ? 'translate-x-8' : 'translate-x-1')} />
    </button>
  );
}

function LangToggle({ lang, accent }: { lang: 'en'|'mn', accent: string }) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const next = lang === 'en' ? pathname.replace(/^\/en/, '/mn') : pathname.replace(/^\/mn/, '/en');
  const label = lang === 'en' ? 'EN ↔ MN' : 'MN ↔ EN';
  return (
    <button onClick={() => router.push(next)} className={cx('vibe-toggle relative inline-flex items-center rounded-full border border-white/10 px-3 py-1 text-sm transition bg-white/5', `bg-gradient-to-br ${accent}`)} aria-label="Switch language EN/MN" title={label}>
      <span className="font-semibold mix-blend-luminosity">{label}</span>
    </button>
  );
}

const FLEX_LINES = [
  { lang: 'MN', text: 'Би Улаанбаатараас гаралтай дижитал уран бүтээлч, стример. Хангайн уулсаас урам авдаг—багийг өргөж, хөгжмийг асгана.' },
  { lang: 'SW', text: 'Mimi ni msanii wa dijitali/mtangazaji kutoka Ulaanbaatar; mwezeshaji wa timu—BANANA BANDWIDTH.' },
  { lang: 'JP', text: '非公式スキル診断：グリッチ美学＋配信運用＋EN↔MN 翻訳。' },
  { lang: 'DE', text: 'Das Schwarze Loch singt—und wir tanzen.' },
  { lang: 'PT', text: 'O buraco negro está cantando. Vem com a banda.' },
] as const;

type Dict = {
  header: { brand: string; name: string };
  tagline: { team: string; seem: string };
  location: string;
  contact: string;
};

export default function OnePager({ dict, lang }: { dict: Dict, lang: 'en'|'mn' }){
  const [vibe, setVibe] = useState<'team'|'seem'>('team')
  const [seed, setSeed] = useState('22')
  const [entropy, setEntropy] = useState(0.3)
  const [length, setLength] = useState(220)

  const rng = useMemo(() => makeRNG(seed), [seed])
  const [piStream, setPiStream] = useState(() => nextPiGlitch({ rng, entropy, length }))

  // Pull live config from /api/seed (GET) on mount + every 15s
  useEffect(() => {
    async function pull() {
      try {
        const res = await fetch('/api/seed', { cache: 'no-store' })
        if (!res.ok) return
        const cfg = await res.json()
        if (cfg.seed) setSeed(String(cfg.seed))
        if (typeof cfg.entropy === 'number') setEntropy(Math.max(0, Math.min(1, cfg.entropy)))
        if (typeof cfg.length === 'number') setLength(Math.max(32, Math.min(2000, Math.floor(cfg.length))))
      } catch {}
    }
    pull()
    const id = setInterval(pull, 15000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const id = setInterval(() => setPiStream(nextPiGlitch({ rng, entropy, length })), 850)
    return () => clearInterval(id)
  }, [rng, entropy, length])

  const accent = vibe === 'team' ? 'from-emerald-400 to-lime-300' : 'from-cyan-300 to-sky-400'

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-slate-100">
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className={cx('h-8 w-8 rounded-xl bg-gradient-to-br', accent)} />
          <div className="leading-tight">
            <div className="text-xs uppercase tracking-wider text-slate-400">{dict.header.brand}</div>
            <div className="text-lg font-semibold">{dict.header.name} · <span className="opacity-90">Swagman22</span></div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LangToggle lang={lang} accent={accent} />
          <span className="hidden text-sm md:inline">{vibe === 'team' ? 'TEAM HAPPY' : 'SEEM HAPPY'}</span>
          <button
            onClick={() => setVibe(vibe === 'team' ? 'seem' : 'team')}
            className={cx('relative inline-flex h-8 w-16 shrink-0 cursor-pointer items-center rounded-full border border-white/10 transition', vibe === 'team' ? 'bg-emerald-500/30' : 'bg-cyan-500/30')}
            aria-label="Toggle TEAM HAPPY / SEEM HAPPY"
          >
            <span className={cx('pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition', vibe === 'team' ? 'translate-x-8' : 'translate-x-1')} />
          </button>
        </div>
      </header>

      <section className="relative z-0">
        <div className="absolute inset-x-0 -top-16 -z-10 opacity-0 animate-[fadein_.8s_ease_forwards]">
          <KhangaiSVG className="h-[420px] w-full" />
        </div>

        <div className="relative mx-auto mt-16 grid w-full max-w-6xl grid-cols-1 gap-8 px-6 pb-16 pt-10 md:grid-cols-2">
          <div>
            <h1 className="mb-3 text-3xl font-bold md:text-4xl">
              <span className="glitch" data-text={vibe === 'team' ? 'TEAM HAPPY ⟷ SEEM HAPPY' : 'SEEM HAPPY ⟷ TEAM HAPPY'}>
                {vibe === 'team' ? 'TEAM HAPPY ⟷ SEEM HAPPY' : 'SEEM HAPPY ⟷ TEAM HAPPY'}
              </span>
            </h1>
            <p className="mb-6 max-w-prose text-slate-300">{dict.tagline[vibe]}</p>

            <div className={cx('mb-6 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm shadow')}>
              <span className="opacity-80">{dict.location}</span>
            </div>

            <ul className="space-y-2 text-sm text-slate-300">
              {['MN','SW','JP','DE','PT'].map((lang, i) => (
                <li key={i} className="border-l-2 border-white/10 pl-3">[{lang}] {/* sample lines preserved */}</li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>#GlitchTheGrind</span><span>#LinkedInIrony</span><span>#DigitalArt</span>
              <span>#Streamer</span><span>#Mongolia</span><span>#ENMN</span><span>#SteamHappy</span><span>#BANANABANDWIDTH</span>
            </div>

            <div className="mt-6 text-sm text-slate-300">
              {dict.contact}: <a className="underline decoration-dotted underline-offset-2 hover:text-slate-100" href="mailto:secretariat@cnctr.fr">secretariat@cnctr.fr</a>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 shadow-xl backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm uppercase tracking-wider text-slate-400">π‑GLITCH STREAM</div>
              <div className={cx('h-2 w-20 rounded-full bg-gradient-to-r', accent)} />
            </div>
            <pre className="scrollbar-thin max-h-72 w-full overflow-auto rounded-xl bg-black/60 p-3 text-[11px] leading-relaxed text-emerald-200/90 selection:bg-emerald-500/30 selection:text-white">{piStream}</pre>
            <div className="mt-3 text-xs text-slate-400">seed={seed} • entropy={entropy} • length={length} • performative utility: <span className="text-slate-300">art that runs</span></div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-10">
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-white/[0.02] p-4">
          <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
            <div className="text-sm text-slate-300">
              <strong className="mr-2">BANANA BANDWIDTH</strong> — make the void sing.
            </div>
            <div className="text-xs text-slate-400">© {new Date().getFullYear()} T. Batbayar · Swagman22</div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fadein { to { opacity: 1; transform: translateY(0);} from { opacity:0; transform: translateY(-10px);} }
      `}</style>
    </div>
  )
}
