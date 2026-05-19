import { useState, useEffect, useRef, useCallback } from "react";

// ─── Song Library ──────────────────────────────────────────────────────────────
const DEFAULT_SONGS = [
  { id: 1, title: "You Are the Living Word", artist: "LoveWorld", keys: ["living word","light of the world","hope of all men"], lyrics: `You are the living Word\nLight of the world illumined\nYou are the living Word\nHope of all men and nations\n\nJesus, You're the Living Word\nBreathed by God in human form\nLight of every darkened soul\nLife of life forevermore` },
  { id: 2, title: "We Are Lights", artist: "LoveWorld", keys: ["we are lights","shining bright","darkness flee"], lyrics: `We are lights, we are lights\nShining brightly for the Lord\nWe are lights, we are lights\nDarkness flees at the Word\n\nJesus placed His light in us\nNow we shine from shore to shore\nSpreading truth and righteousness\nForevermore, forevermore` },
  { id: 3, title: "I'm a Soldier", artist: "LoveWorld", keys: ["i'm a soldier","soldier in the army","army of the lord"], lyrics: `I'm a soldier in the army of the Lord\nI'm a soldier in the army\nI have to fight although I have to cry\nI have to hold up the bloodstained banner\nI have to hold it up until I die\n\nI'm a soldier, fighting for the Lord\nI'm a soldier, wielding the sword` },
  { id: 4, title: "You Are the Same", artist: "LoveWorld", keys: ["you are the same","yesterday today forever","unchanging god"], lyrics: `You are the same, You never change\nYesterday, today and forever You remain\nThe God of wonders, the God of miracles\nYou are the same\n\nThrough every season, through every trial\nYou've been faithful all the while\nYour love endures, Your word is sure\nYou are the same` },
  { id: 5, title: "Glorious", artist: "LoveWorld", keys: ["glorious","your name is glorious","sing your glory"], lyrics: `Glorious, glorious\nYour name is glorious\nGlorious, glorious\nWe lift Your name on high\n\nYou are the God of all creation\nWorthy of all praise and adoration\nGlorious, Glorious, Lord, You are glorious` },
  { id: 6, title: "Spirit of God", artist: "LoveWorld", keys: ["spirit of god","holy spirit come","breathe on me"], lyrics: `Spirit of God, fall fresh on me\nSpirit of God, breathe life in me\nMove in my heart, move in my soul\nSpirit of God, make me whole\n\nHoly Spirit, You're welcome here\nCome and fill this atmosphere` },
  { id: 7, title: "Thank You Lord", artist: "LoveWorld", keys: ["thank you lord","grateful heart","bless your name"], lyrics: `Thank You Lord for all You've done for me\nThank You Lord for setting my spirit free\nThank You for Your grace and mercy\nThank You Lord, thank You Lord` },
];

const VERSIONS = ["KJV","NKJV","NIV","ESV","NLT","AMPC","TPT","MSG","CJB","NASB","CSB"];

const THEMES = {
  obsidian: { name:"Obsidian",    bg:"#080C10", title:"#E8D5A3", body:"#C8BFA8", accent:"#C9A84C", label:"rgba(201,168,76,.55)" },
  royal:    { name:"Royal Navy",  bg:"#0D1B2E", title:"#FFFFFF", body:"#D4C8B8", accent:"#C9A84C", label:"rgba(201,168,76,.55)" },
  ivory:    { name:"Ivory Light", bg:"#F8F4EC", title:"#1B2A4A", body:"#333333", accent:"#B8860B", label:"rgba(184,134,11,.6)" },
  crimson:  { name:"Crimson",     bg:"#1A0808", title:"#FFD700", body:"#F0E0C8", accent:"#FF6B35", label:"rgba(255,107,53,.6)" },
  emerald:  { name:"Emerald",     bg:"#071A0F", title:"#A8E6CF", body:"#D4EAD8", accent:"#4CAF7D", label:"rgba(76,175,125,.6)" },
};

const FONT_SIZES = {
  sm:{ title:28, body:17 },
  md:{ title:38, body:22 },
  lg:{ title:50, body:28 },
  xl:{ title:64, body:36 },
};

// Calls our secure Vercel proxy instead of Anthropic directly
async function callClaude(system, user) {
  const res = await fetch("/api/claude", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  const d = await res.json();
  if (d.error) throw new Error(d.error);
  return d.content?.[0]?.text || "";
}

// ─── CSS ───────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --navy: #0D1B2E; --gold: #C9A84C; --gold2: #E8C97A; --cream: #F4F0E8;
    --glass: rgba(255,255,255,0.04); --glass2: rgba(255,255,255,0.08);
    --border: rgba(201,168,76,0.18); --border2: rgba(255,255,255,0.08);
    --text1: #E8E0D0; --text2: #A09080; --text3: #605050;
    --sidebar: 64px; --panel: 380px;
  }
  html, body, #root { height: 100%; overflow: hidden; }
  body { font-family: 'DM Sans', sans-serif; background: #060D17; color: var(--text1); }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(201,168,76,.25); border-radius: 2px; }
  input, textarea, select {
    background: rgba(255,255,255,0.06); border: 1px solid var(--border2);
    color: var(--text1); padding: 10px 14px; border-radius: 8px;
    font-family: 'DM Sans', sans-serif; font-size: .9rem; outline: none;
    transition: border .2s, background .2s; width: 100%;
  }
  input:focus, textarea:focus, select:focus { border-color: var(--gold); background: rgba(255,255,255,.09); }
  select option { background: #1a2a3a; }
  button { cursor: pointer; border: none; outline: none; font-family: 'DM Sans', sans-serif; transition: all .18s; }
  .btn-gold { background: linear-gradient(135deg,#C9A84C,#E8C97A); color: #0D1B2E; font-weight: 600; padding: 9px 20px; border-radius: 8px; font-size: .82rem; letter-spacing: .04em; }
  .btn-gold:hover { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(201,168,76,.35); }
  .btn-ghost { background: transparent; border: 1px solid var(--border); color: var(--gold); padding: 8px 16px; border-radius: 8px; font-size: .8rem; }
  .btn-ghost:hover { background: rgba(201,168,76,.08); }
  .btn-danger { background: rgba(220,60,60,.12); border: 1px solid rgba(220,60,60,.3); color: #e88; padding: 7px 14px; border-radius: 7px; font-size: .78rem; }
  .btn-danger:hover { background: rgba(220,60,60,.2); }
  .btn-red { background: linear-gradient(135deg,#e55,#c33) !important; color: white !important; }
  .card { background: var(--glass); border: 1px solid var(--border2); border-radius: 12px; padding: 18px; }
  .tag { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 20px; font-size: .72rem; font-weight: 600; letter-spacing: .05em; }
  .tag-gold { background: rgba(201,168,76,.15); color: var(--gold); border: 1px solid rgba(201,168,76,.3); }
  .tag-green { background: rgba(76,175,80,.15); color: #7ec88a; border: 1px solid rgba(76,175,80,.3); }
  .tag-red { background: rgba(220,60,60,.15); color: #e88; border: 1px solid rgba(220,60,60,.3); }
  .tag-blue { background: rgba(100,160,255,.12); color: #8ab4f8; border: 1px solid rgba(100,160,255,.25); }
  .pulse { animation: pulse 1.5s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
  @keyframes slideIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  .slide-in { animation: slideIn .3s ease; }
  .nav-icon { width: var(--sidebar); height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; cursor: pointer; border-radius: 10px; margin: 2px 6px; transition: all .2s; color: var(--text3); }
  .nav-icon:hover { background: var(--glass2); color: var(--text2); }
  .nav-icon.active { background: rgba(201,168,76,.12); color: var(--gold); }
  .nav-icon span { font-size: 1.3rem; }
  .nav-icon p { font-size: .56rem; letter-spacing: .08em; text-transform: uppercase; font-weight: 600; }
  .section-title { font-family: 'Playfair Display', serif; font-size: 1.05rem; color: var(--gold); margin-bottom: 4px; }
  .divider { height: 1px; background: linear-gradient(90deg,transparent,var(--border),transparent); margin: 16px 0; }
  .preview-screen { background: linear-gradient(135deg,#04080F 0%,#0A1520 100%); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; aspect-ratio: 16/9; position: relative; display: flex; align-items: center; justify-content: center; }
  .history-item { padding: 10px 14px; border-radius: 8px; cursor: pointer; border: 1px solid transparent; transition: all .15s; }
  .history-item:hover { background: var(--glass2); border-color: var(--border); }
  .quick-btn { padding: 6px 13px; border-radius: 6px; font-size: .78rem; background: var(--glass); border: 1px solid var(--border2); color: var(--text2); transition: all .15s; }
  .quick-btn:hover { background: var(--glass2); color: var(--gold); border-color: var(--border); }
  .plan-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border2); background: var(--glass); cursor: pointer; transition: all .15s; }
  .plan-item:hover { border-color: var(--border); background: var(--glass2); }
  .plan-item.active-plan { border-color: var(--gold); background: rgba(201,168,76,.08); }
  .song-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 8px; border: 1px solid transparent; transition: all .15s; cursor: pointer; }
  .song-row:hover { background: var(--glass2); border-color: var(--border); }
  .theme-swatch { width: 100%; padding: 10px 14px; border-radius: 8px; border: 2px solid transparent; cursor: pointer; transition: all .2s; display: flex; align-items: center; gap: 10px; }
  .theme-swatch.active { border-color: var(--gold); }
  .mode-pill { padding: 7px 16px; border-radius: 20px; font-size: .8rem; font-weight: 500; cursor: pointer; transition: all .2s; border: 1px solid transparent; }
  .mode-pill.active { background: linear-gradient(135deg,#C9A84C,#E8C97A); color: #0D1B2E; font-weight: 700; }
  .mode-pill:not(.active) { background: var(--glass); color: var(--text2); border-color: var(--border2); }
  .mode-pill:not(.active):hover { color: var(--gold); border-color: var(--border); }
  .error-banner { background: rgba(220,60,60,.12); border: 1px solid rgba(220,60,60,.3); color: #e88; padding: 10px 14px; border-radius: 8px; font-size: .82rem; margin-bottom: 12px; }
`;

export default function LoveWorldPro() {
  const [screen, setScreen]           = useState("live");
  const [mode, setMode]               = useState("preacher");
  const [version, setVersion]         = useState("NIV");
  const [theme, setTheme]             = useState("royal");
  const [fontSize, setFontSize]       = useState("lg");
  const [projection, setProjection]   = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading]     = useState(false);
  const [transcript, setTranscript]   = useState("");
  const [history, setHistory]         = useState([]);
  const [favorites, setFavorites]     = useState([]);
  const [songs, setSongs]             = useState(DEFAULT_SONGS);
  const [plan, setPlan]               = useState([]);
  const [planIdx, setPlanIdx]         = useState(0);
  const [blackout, setBlackout]       = useState(false);
  const [log, setLog]                 = useState([]);
  const [songSearch, setSongSearch]   = useState("");
  const [newSong, setNewSong]         = useState({title:"",artist:"LoveWorld",keys:"",lyrics:""});
  const [addingSong, setAddingSong]   = useState(false);
  const [newPlanItem, setNewPlanItem] = useState({type:"scripture",ref:""});
  const [announce, setAnnounce]       = useState("");
  const [projWin, setProjWin]         = useState(null);
  const [srchQuery, setSrchQuery]     = useState("");
  const [apiReady, setApiReady]       = useState(null); // null=unknown, true=ok, false=error
  const recRef  = useRef(null);
  const debRef  = useRef(null);
  const lastRef = useRef("");
  const t  = THEMES[theme];
  const fs = FONT_SIZES[fontSize];

  const log_ = (msg, type="info") =>
    setLog(p => [{ msg, type, ts: new Date().toLocaleTimeString() }, ...p.slice(0, 29)]);

  // ── Check API on mount ──────────────────────────────────────────────────────
  useEffect(() => {
    fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:10, messages:[{role:"user",content:"hi"}] }),
    })
    .then(r => r.json())
    .then(d => setApiReady(!d.error))
    .catch(() => setApiReady(false));
  }, []);

  // ── Project an item ─────────────────────────────────────────────────────────
  const project = useCallback((item) => {
    setProjection(item);
    setBlackout(false);
    if (item) setHistory(p => [item, ...p.filter(x => x.title !== item.title).slice(0, 29)]);
    if (projWin && !projWin.closed) {
      const el = projWin.document.getElementById("proj-root");
      if (el) el.innerHTML = buildProjInner(item, THEMES[theme], FONT_SIZES[fontSize], false);
    }
  }, [projWin, theme, fontSize]);

  useEffect(() => {
    if (projWin && !projWin.closed) {
      const el = projWin.document.getElementById("proj-root");
      if (el) el.innerHTML = buildProjInner(projection, t, fs, blackout);
    }
  }, [theme, fontSize, blackout, projection]);

  // ── Claude detection ────────────────────────────────────────────────────────
  const detectScripture = useCallback(async (text) => {
    if (!text || text === lastRef.current) return;
    lastRef.current = text; setIsLoading(true);
    log_("Scanning for scripture…", "processing");
    try {
      const sys = `Church projection assistant. Detect Bible scripture references from preacher speech.
Return JSON only:
- If scripture detected: {"type":"scripture","reference":"Book Ch:V","text":"Full verse in ${version}"}
- For AMPC: include full bracket expansions. For TPT: use passionate rendering. For KJV: use thee/thou. For CJB: use Hebrew names.
- If nothing: {"type":"none"}
Be generous — detect paraphrased references (e.g. "running and not being weary" → Isaiah 40:31).`;
      const raw = await callClaude(sys, `Preacher speech: "${text}"`);
      const d = JSON.parse(raw.replace(/```json|```/g,"").trim());
      if (d.type === "scripture") {
        project({ type:"scripture", title:d.reference, body:d.text, version });
        log_(`📖 ${d.reference}`, "success");
      } else log_("No scripture detected", "info");
    } catch(e) { log_(`Detection error: ${e.message}`, "error"); }
    setIsLoading(false);
  }, [version, project]);

  const detectSong = useCallback(async (text) => {
    if (!text || text === lastRef.current) return;
    lastRef.current = text; setIsLoading(true);
    log_("Scanning for song…", "processing");
    const low = text.toLowerCase();
    const local = songs.find(s => s.keys.some(k => low.includes(k)));
    if (local) {
      project({ type:"song", title:local.title, body:local.lyrics, artist:local.artist });
      log_(`🎵 ${local.title}`, "success"); setIsLoading(false); return;
    }
    try {
      const sys = `Identify LoveWorld worship songs from choir singing. Songs: ${songs.map(s=>s.title).join(", ")}
Return JSON: {"type":"song","title":"Song Title"} or {"type":"none"}`;
      const raw = await callClaude(sys, `Choir: "${text}"`);
      const d = JSON.parse(raw.replace(/```json|```/g,"").trim());
      if (d.type === "song") {
        const m = songs.find(s => s.title.toLowerCase() === d.title?.toLowerCase());
        if (m) { project({ type:"song", title:m.title, body:m.lyrics, artist:m.artist }); log_(`🎵 ${m.title}`, "success"); }
      } else log_("No song matched", "info");
    } catch(e) { log_(`Song error: ${e.message}`, "error"); }
    setIsLoading(false);
  }, [songs, project]);

  const doSearch = useCallback(async (q) => {
    if (!q?.trim()) return;
    setIsLoading(true); log_(`Searching: "${q}"`, "processing");
    try {
      const sys = `Church projection assistant.
If scripture: {"type":"scripture","reference":"Book Ch:V","text":"Full verse in ${version}"}
If LoveWorld/gospel song: {"type":"song","title":"Title","lyrics":"Full lyrics"}
Return ONLY valid JSON.`;
      const raw = await callClaude(sys, q);
      const d = JSON.parse(raw.replace(/```json|```/g,"").trim());
      if (d.type === "scripture") {
        project({ type:"scripture", title:d.reference, body:d.text, version });
        log_(`📖 ${d.reference}`, "success");
      } else if (d.type === "song") {
        project({ type:"song", title:d.title, body:d.lyrics });
        log_(`🎵 ${d.title}`, "success");
      }
    } catch(e) { log_(`Search error: ${e.message}`, "error"); }
    setIsLoading(false);
  }, [version, project]);

  // ── Speech recognition ──────────────────────────────────────────────────────
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.continuous = true; r.interimResults = true; r.lang = "en-US";
    r.onresult = (e) => {
      let final = "", interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const txt = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += txt; else interim += txt;
      }
      setTranscript(final + interim);
      if (final.trim().length > 8) {
        clearTimeout(debRef.current);
        debRef.current = setTimeout(() => {
          if (mode === "preacher") detectScripture(final.trim());
          else if (mode === "choir") detectSong(final.trim());
        }, 1200);
      }
    };
    r.onerror = e => log_(`Mic error: ${e.error}`, "error");
    r.onend = () => { if (isListening) r.start(); };
    recRef.current = r;
    return () => { r.stop(); clearTimeout(debRef.current); };
  }, [mode, detectScripture, detectSong, isListening]);

  const toggleMic = () => {
    if (!recRef.current) { log_("Use Google Chrome for microphone support.", "error"); return; }
    if (isListening) { recRef.current.stop(); setIsListening(false); log_("Microphone stopped", "info"); }
    else { setTranscript(""); lastRef.current = ""; recRef.current.start(); setIsListening(true); log_(`Listening — ${mode} mode`, "success"); }
  };

  // ── Projection window ───────────────────────────────────────────────────────
  function buildProjInner(item, th, fz, blk) {
    if (blk || !item) return `<div style="color:rgba(255,255,255,.08);font-size:.9rem;letter-spacing:.3em;font-family:serif">BLACKOUT</div>`;
    return `
      <div style="text-align:center;max-width:82%;padding:40px;animation:fi .5s ease">
        <div style="font-family:serif;font-size:.85rem;color:${th.label};letter-spacing:.3em;text-transform:uppercase;margin-bottom:14px">
          ${item.type==="scripture"?"✝  SCRIPTURE":"♪  "+((item.artist)||"LOVEWORLD")}
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif;font-size:${fz.title}px;font-weight:700;color:${th.title};margin-bottom:20px;line-height:1.2;text-shadow:0 0 40px rgba(201,168,76,.18)">
          ${item.title||""}
        </div>
        <div style="font-family:Georgia,serif;font-size:${fz.body}px;color:${th.body};line-height:1.85;white-space:pre-line;font-weight:300">
          ${item.body||""}
        </div>
        ${item.version?`<div style="margin-top:18px;font-size:.8rem;color:${th.label};letter-spacing:.2em">${item.version}</div>`:""}
      </div>
      <style>@keyframes fi{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}</style>`;
  }

  function buildProjPage(item, th, fz, blk) {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>LoveWorld Projector</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{background:${th.bg};display:flex;align-items:center;justify-content:center;min-height:100vh;overflow:hidden}
#proj-root{display:flex;align-items:center;justify-content:center;width:100vw;min-height:100vh;position:relative}
.bg-cross{position:absolute;font-size:40vw;color:rgba(201,168,76,.025);user-select:none;pointer-events:none;font-family:Georgia,serif;line-height:1}
</style></head>
<body><div class="bg-cross">✝</div><div id="proj-root">${buildProjInner(item,th,fz,blk)}</div></body></html>`;
  }

  const openProjector = () => {
    const w = window.open("","LWProjector","width=1280,height=720,toolbar=no,menubar=no,scrollbars=no");
    if (w) { w.document.write(buildProjPage(projection,t,fs,blackout)); w.document.close(); setProjWin(w); log_("Projector window opened ✓","success"); }
  };

  const openStage = () => {
    const next = plan[planIdx+1];
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Stage Display</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;600&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{background:#060D17;color:#E8E0D0;font-family:'DM Sans',sans-serif;height:100vh;display:grid;grid-template-rows:1fr 90px;padding:20px;gap:12px}
.current{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:rgba(255,255,255,.03);border:1px solid rgba(201,168,76,.2);border-radius:12px;padding:24px;gap:10px}
.lbl{font-size:.75rem;color:rgba(201,168,76,.6);letter-spacing:.25em;text-transform:uppercase}
.ref{font-family:'Playfair Display',serif;font-size:2.2rem;color:#C9A84C}
.txt{font-size:1.2rem;color:#C8BFA8;line-height:1.65;white-space:pre-line;max-height:200px;overflow:hidden}
.next-box{padding:14px 18px;background:rgba(201,168,76,.06);border:1px solid rgba(201,168,76,.15);border-radius:8px;font-size:.9rem;color:#806050;display:flex;align-items:center;gap:8px}
</style></head><body>
<div class="current">
  <div class="lbl">${projection?.type==="scripture"?"✝  NOW SHOWING":"♪  NOW SINGING"}</div>
  <div class="ref">${projection?.title||"—"}</div>
  <div class="txt">${(projection?.body||"").slice(0,220)}${(projection?.body||"").length>220?"…":""}</div>
</div>
<div class="next-box">⬇&nbsp; NEXT: <strong>${next?.ref||next?.title||"End of service plan"}</strong></div>
</body></html>`;
    const w = window.open("","LWStage","width=900,height=580,toolbar=no,menubar=no");
    if (w) { w.document.write(html); w.document.close(); log_("Stage display opened ✓","success"); }
  };

  const toggleFav = (item) =>
    setFavorites(p => p.find(x=>x.title===item.title) ? p.filter(x=>x.title!==item.title) : [...p,item]);
  const isFav = (item) => favorites.some(x => x?.title === item?.title);

  const addPlan = () => {
    if (!newPlanItem.ref.trim()) return;
    const icons = {scripture:"📖",song:"🎵",announce:"📣",prayer:"🙏",offering:"💛"};
    setPlan(p => [...p, { ...newPlanItem, icon:icons[newPlanItem.type]||"•", title:newPlanItem.ref }]);
    setNewPlanItem(p => ({...p, ref:""}));
    log_(`Plan: added "${newPlanItem.ref}"`, "success");
  };

  const QUICK_REFS = ["John 3:16","Psalm 23","Romans 8:28","Phil 4:13","Isaiah 41:10","Jer 29:11","Prov 3:5-6","Matt 28:19","Heb 4:12","Rom 10:17","2 Cor 5:17","Eph 2:8-9","John 14:6","Rev 21:4","Heb 11:1","Josh 1:9","Psalm 91:1","Isa 53:5"];

  return (
    <>
      <style>{css}</style>
      <div style={{display:"flex",height:"100vh",background:"#060D17",overflow:"hidden"}}>

        {/* ── Sidebar ── */}
        <div style={{width:"var(--sidebar)",background:"rgba(0,0,0,.5)",borderRight:"1px solid var(--border2)",display:"flex",flexDirection:"column",alignItems:"center",paddingTop:12,paddingBottom:12,gap:2,flexShrink:0}}>
          <div style={{marginBottom:14,fontSize:"1.5rem",opacity:.6,cursor:"default"}}>✝</div>
          {[["live","🔴","Live"],["plan","📋","Plan"],["library","🎵","Songs"],["search","🔍","Search"],["settings","⚙","Config"]].map(([id,icon,label])=>(
            <div key={id} className={`nav-icon ${screen===id?"active":""}`} onClick={()=>setScreen(id)}>
              <span>{icon}</span><p>{label}</p>
            </div>
          ))}
          <div style={{flex:1}}/>
          {/* API status dot */}
          <div title={apiReady===true?"AI Connected":apiReady===false?"API Error — check settings":"Checking API…"} style={{width:8,height:8,borderRadius:"50%",background:apiReady===true?"#7ec88a":apiReady===false?"#e55":"#C9A84C",marginBottom:8,transition:"background .5s"}}/>
          <div style={{width:34,height:34,borderRadius:"50%",background:isListening?"rgba(229,85,85,.2)":"var(--glass2)",border:`1px solid ${isListening?"rgba(229,85,85,.6)":"var(--border2)"}`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .2s",marginBottom:4}} onClick={toggleMic} title={isListening?"Stop mic":"Start mic"}>
            <span style={{fontSize:".9rem"}}>{isListening?"⏹":"🎙"}</span>
          </div>
        </div>

        {/* ── Main area ── */}
        <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,overflow:"hidden"}}>

          {/* Top bar */}
          <div style={{height:52,borderBottom:"1px solid var(--border2)",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 20px",flexShrink:0,background:"rgba(0,0,0,.3)"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1rem",color:"var(--gold)"}}>LoveWorld Projector</div>
              <span style={{fontSize:".7rem",color:"var(--text3)"}}>AI</span>
              <span className={`tag ${isListening?"tag-red":"tag-blue"}`}>{isListening?`● ${mode.toUpperCase()}`:"IDLE"}</span>
              {isLoading && <span className="tag tag-gold pulse">⟳ AI</span>}
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <select value={version} onChange={e=>setVersion(e.target.value)} style={{width:"auto",padding:"5px 10px",fontSize:".8rem"}}>
                {VERSIONS.map(v=><option key={v}>{v}</option>)}
              </select>
              <button className="btn-ghost" onClick={()=>setBlackout(b=>!b)} style={blackout?{background:"rgba(220,60,60,.15)",borderColor:"rgba(220,60,60,.4)",color:"#e88"}:{}}>
                {blackout?"◼ BLACKOUT":"◻ Blackout"}
              </button>
              <button className="btn-ghost" onClick={openStage}>👤 Stage</button>
              <button className="btn-gold" onClick={openProjector}>📺 Project</button>
            </div>
          </div>

          {/* Scrollable content */}
          <div style={{flex:1,overflowY:"auto",padding:20,display:"flex",flexDirection:"column",gap:16}}>

            {/* ── LIVE ── */}
            {screen==="live" && <>
              {apiReady===false && (
                <div className="error-banner">⚠️ AI not connected. Check that <strong>ANTHROPIC_API_KEY</strong> is set in your Vercel environment variables, then redeploy.</div>
              )}
              <div className="card" style={{background:"rgba(0,0,0,.3)"}}>
                <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                  <span style={{fontSize:".75rem",color:"var(--text3)",marginRight:4,fontWeight:600,letterSpacing:".1em"}}>MODE</span>
                  {[["preacher","🎙 Preacher"],["choir","🎵 Choir"],["announce","📣 Announce"]].map(([m,l])=>(
                    <div key={m} className={`mode-pill ${mode===m?"active":""}`} onClick={()=>setMode(m)}>{l}</div>
                  ))}
                  <div style={{flex:1}}/>
                  <button className={`btn-gold ${isListening?"btn-red":""}`} onClick={toggleMic}>
                    {isListening?"⏹ Stop Listening":"🎙 Start Listening"}
                  </button>
                </div>
              </div>
              {mode==="announce" ? (
                <div className="card slide-in">
                  <div className="section-title" style={{marginBottom:12}}>Announcement</div>
                  <textarea rows={3} placeholder="Type your announcement…" value={announce} onChange={e=>setAnnounce(e.target.value)} style={{resize:"vertical",marginBottom:10}}/>
                  <div style={{display:"flex",gap:8}}>
                    <button className="btn-gold" onClick={()=>project({type:"announce",title:"Announcement",body:announce})}>📺 Project Now</button>
                    <button className="btn-ghost" onClick={()=>setPlan(p=>[...p,{type:"announce",icon:"📣",ref:"Announcement",title:"Announcement"}])}>+ Add to Plan</button>
                  </div>
                </div>
              ) : (
                <div className="card">
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                    <div style={{fontSize:".72rem",color:"var(--text3)",letterSpacing:".15em",textTransform:"uppercase"}}>Live Transcript</div>
                    {isListening && <span className="tag tag-red pulse">● REC</span>}
                  </div>
                  <div style={{fontSize:".9rem",lineHeight:1.65,color:transcript?"var(--text2)":"var(--text3)",fontStyle:transcript?"normal":"italic",minHeight:44}}>
                    {transcript||(isListening?"Listening for speech…":"Press Start Listening to begin")}
                  </div>
                </div>
              )}
              <div>
                <div style={{fontSize:".72rem",color:"var(--text3)",letterSpacing:".12em",textTransform:"uppercase",marginBottom:10}}>Quick Launch</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
                  {QUICK_REFS.map(r=>(
                    <button key={r} className="quick-btn" onClick={()=>doSearch(r)}>{r}</button>
                  ))}
                </div>
              </div>
              <div className="card" style={{maxHeight:180,overflowY:"auto"}}>
                <div style={{fontSize:".72rem",color:"var(--text3)",letterSpacing:".15em",textTransform:"uppercase",marginBottom:10}}>Activity Log</div>
                {log.length===0 ? <div style={{color:"var(--text3)",fontSize:".85rem",fontStyle:"italic"}}>No activity yet</div>
                : log.map((l,i)=>(
                  <div key={i} style={{display:"flex",gap:10,fontSize:".8rem",padding:"3px 0",borderBottom:"1px solid rgba(255,255,255,.04)",color:l.type==="success"?"#7ec88a":l.type==="error"?"#e88":l.type==="processing"?"var(--gold)":"var(--text3)"}}>
                    <span style={{color:"var(--text3)",minWidth:55,flexShrink:0}}>{l.ts}</span><span>{l.msg}</span>
                  </div>
                ))}
              </div>
            </>}

            {/* ── PLAN ── */}
            {screen==="plan" && <>
              <div className="card" style={{background:"rgba(0,0,0,.3)"}}>
                <div className="section-title" style={{marginBottom:12}}>Build Service Order</div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <select value={newPlanItem.type} onChange={e=>setNewPlanItem(p=>({...p,type:e.target.value}))} style={{width:"auto"}}>
                    <option value="scripture">📖 Scripture</option>
                    <option value="song">🎵 Song</option>
                    <option value="announce">📣 Announcement</option>
                    <option value="prayer">🙏 Prayer</option>
                    <option value="offering">💛 Offering</option>
                  </select>
                  <input style={{flex:1,minWidth:120}} placeholder="Reference, song title or description…" value={newPlanItem.ref} onChange={e=>setNewPlanItem(p=>({...p,ref:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addPlan()}/>
                  <button className="btn-gold" onClick={addPlan}>+ Add</button>
                </div>
              </div>
              <div style={{fontSize:".72rem",color:"var(--text3)",letterSpacing:".1em",textTransform:"uppercase"}}>Service Order — {plan.length} item{plan.length!==1?"s":""}</div>
              {plan.length===0 && <div className="card" style={{textAlign:"center",padding:32,color:"var(--text3)",fontStyle:"italic"}}>No items yet. Add scriptures, songs and announcements above.</div>}
              {plan.map((item,i)=>(
                <div key={i} className={`plan-item ${planIdx===i?"active-plan":""}`}>
                  <div style={{fontSize:"1.1rem",width:26,textAlign:"center",flexShrink:0}}>{item.icon}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:".9rem",color:"var(--text1)",fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.title||item.ref}</div>
                    <div style={{fontSize:".72rem",color:"var(--text3)",textTransform:"capitalize",marginTop:2}}>{item.type}</div>
                  </div>
                  <div style={{display:"flex",gap:6,flexShrink:0}}>
                    <button className="quick-btn" onClick={()=>{ setPlanIdx(i); if(item.type==="scripture"||item.type==="song") doSearch(item.ref); else if(item.type==="announce") project({type:"announce",title:"Announcement",body:item.ref}); }}>▶</button>
                    <button className="btn-danger" style={{padding:"5px 10px"}} onClick={()=>setPlan(p=>p.filter((_,idx)=>idx!==i))}>✕</button>
                  </div>
                </div>
              ))}
              {plan.length > 0 && (
                <div style={{display:"flex",gap:8,justifyContent:"flex-end",paddingTop:4}}>
                  <button className="btn-ghost" disabled={planIdx===0} onClick={()=>{ const ni=planIdx-1; setPlanIdx(ni); doSearch(plan[ni]?.ref||""); }}>← Prev</button>
                  <span style={{fontSize:".85rem",color:"var(--text2)",padding:"8px 14px",background:"var(--glass)",borderRadius:8}}>{planIdx+1} / {plan.length}</span>
                  <button className="btn-ghost" disabled={planIdx>=plan.length-1} onClick={()=>{ const ni=planIdx+1; setPlanIdx(ni); doSearch(plan[ni]?.ref||""); }}>Next →</button>
                </div>
              )}
            </>}

            {/* ── LIBRARY ── */}
            {screen==="library" && <>
              <div style={{display:"flex",gap:8}}>
                <input placeholder="Search songs…" value={songSearch} onChange={e=>setSongSearch(e.target.value)} style={{flex:1}}/>
                <button className="btn-gold" onClick={()=>setAddingSong(true)}>+ Add Song</button>
              </div>
              {addingSong && (
                <div className="card slide-in">
                  <div className="section-title" style={{marginBottom:12}}>Add New Song</div>
                  <div style={{display:"flex",flexDirection:"column",gap:10}}>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                      <input placeholder="Song Title *" value={newSong.title} onChange={e=>setNewSong(p=>({...p,title:e.target.value}))}/>
                      <input placeholder="Artist (e.g. LoveWorld)" value={newSong.artist} onChange={e=>setNewSong(p=>({...p,artist:e.target.value}))}/>
                    </div>
                    <input placeholder="Keywords, comma separated — helps AI match the song (e.g. you are lord, worthy)" value={newSong.keys} onChange={e=>setNewSong(p=>({...p,keys:e.target.value}))}/>
                    <textarea rows={7} placeholder="Paste full song lyrics here *" value={newSong.lyrics} onChange={e=>setNewSong(p=>({...p,lyrics:e.target.value}))} style={{resize:"vertical"}}/>
                    <div style={{display:"flex",gap:8}}>
                      <button className="btn-gold" onClick={()=>{
                        if(!newSong.title||!newSong.lyrics) return;
                        setSongs(p=>[...p,{id:Date.now(),title:newSong.title,artist:newSong.artist||"LoveWorld",keys:newSong.keys.split(",").map(k=>k.trim()).filter(Boolean),lyrics:newSong.lyrics}]);
                        setNewSong({title:"",artist:"LoveWorld",keys:"",lyrics:""});
                        setAddingSong(false); log_(`Song added: ${newSong.title}`,"success");
                      }}>Save Song</button>
                      <button className="btn-ghost" onClick={()=>setAddingSong(false)}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                {songs.filter(s=>!songSearch||s.title.toLowerCase().includes(songSearch.toLowerCase())||s.artist.toLowerCase().includes(songSearch.toLowerCase())).map(song=>(
                  <div key={song.id} className="song-row">
                    <div style={{display:"flex",alignItems:"center",gap:12,flex:1,minWidth:0}}>
                      <div style={{width:36,height:36,borderRadius:8,background:"rgba(201,168,76,.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",flexShrink:0}}>♪</div>
                      <div style={{minWidth:0}}>
                        <div style={{fontSize:".9rem",fontWeight:500,color:"var(--text1)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{song.title}</div>
                        <div style={{fontSize:".72rem",color:"var(--text3)",marginTop:2}}>{song.artist} · {song.keys.slice(0,2).join(", ")}</div>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:6,flexShrink:0}}>
                      <button className="quick-btn" onClick={()=>toggleFav({type:"song",title:song.title,body:song.lyrics,artist:song.artist})}>{isFav({title:song.title})?"★":"☆"}</button>
                      <button className="quick-btn" onClick={()=>setPlan(p=>[...p,{type:"song",icon:"🎵",ref:song.title,title:song.title}])}>+ Plan</button>
                      <button className="btn-ghost" style={{fontSize:".78rem",padding:"6px 14px"}} onClick={()=>project({type:"song",title:song.title,body:song.lyrics,artist:song.artist})}>▶ Project</button>
                    </div>
                  </div>
                ))}
              </div>
              {favorites.length > 0 && <>
                <div className="divider"/>
                <div style={{fontSize:".72rem",color:"var(--text3)",letterSpacing:".12em",textTransform:"uppercase",marginBottom:8}}>★ Favorites</div>
                {favorites.map((item,i)=>(
                  <div key={i} className="song-row">
                    <div style={{flex:1,fontSize:".9rem",color:"var(--text1)"}}>{item.title}</div>
                    <div style={{display:"flex",gap:6}}>
                      <button className="quick-btn" onClick={()=>toggleFav(item)}>✕</button>
                      <button className="btn-ghost" style={{fontSize:".78rem",padding:"6px 14px"}} onClick={()=>project(item)}>▶ Project</button>
                    </div>
                  </div>
                ))}
              </>}
            </>}

            {/* ── SEARCH ── */}
            {screen==="search" && <>
              <div className="card" style={{background:"rgba(0,0,0,.3)"}}>
                <div className="section-title" style={{marginBottom:6}}>Manual Scripture or Song Search</div>
                <div style={{fontSize:".82rem",color:"var(--text3)",marginBottom:14,fontStyle:"italic"}}>Type any reference, verse text, or song title. Claude fetches it in {version}.</div>
                <div style={{display:"flex",gap:8}}>
                  <input value={srchQuery} onChange={e=>setSrchQuery(e.target.value)} placeholder='e.g. "John 3:16" · "Isaiah 40:31" · "You Are the Living Word"' onKeyDown={e=>e.key==="Enter"&&doSearch(srchQuery)}/>
                  <button className="btn-gold" style={{whiteSpace:"nowrap",minWidth:80}} onClick={()=>doSearch(srchQuery)}>{isLoading?"⟳…":"Search"}</button>
                </div>
              </div>
              <div>
                <div style={{fontSize:".72rem",color:"var(--text3)",letterSpacing:".12em",textTransform:"uppercase",marginBottom:10}}>Popular Scriptures</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
                  {QUICK_REFS.map(r=>(
                    <button key={r} className="quick-btn" onClick={()=>{ setSrchQuery(r); doSearch(r); }}>{r}</button>
                  ))}
                </div>
              </div>
              {history.length>0 && <>
                <div className="divider"/>
                <div style={{fontSize:".72rem",color:"var(--text3)",letterSpacing:".12em",textTransform:"uppercase",marginBottom:8}}>History</div>
                {history.slice(0,15).map((item,i)=>(
                  <div key={i} className="history-item" onClick={()=>project(item)}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                      <div>
                        <div style={{fontSize:".88rem",fontWeight:500,color:"var(--text1)"}}>{item.title}</div>
                        <div style={{fontSize:".73rem",color:"var(--text3)",marginTop:2}}>{item.type==="scripture"?item.version||version:"Song"}</div>
                      </div>
                      <div style={{display:"flex",gap:6}}>
                        <button className="quick-btn" onClick={e=>{e.stopPropagation();toggleFav(item);}}>{isFav(item)?"★":"☆"}</button>
                        <button className="quick-btn" onClick={e=>{e.stopPropagation();setPlan(p=>[...p,{type:item.type,icon:item.type==="scripture"?"📖":"🎵",ref:item.title,title:item.title}]);}}>+ Plan</button>
                      </div>
                    </div>
                  </div>
                ))}
              </>}
            </>}

            {/* ── SETTINGS ── */}
            {screen==="settings" && <>
              <div className="card">
                <div className="section-title" style={{marginBottom:6}}>🔑 API Connection</div>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                  <div style={{width:10,height:10,borderRadius:"50%",background:apiReady===true?"#7ec88a":apiReady===false?"#e55":"#C9A84C",flexShrink:0}}/>
                  <span style={{fontSize:".85rem",color:apiReady===true?"#7ec88a":apiReady===false?"#e88":"var(--gold)"}}>
                    {apiReady===true?"Connected — AI is working ✓":apiReady===false?"Not connected — set ANTHROPIC_API_KEY in Vercel":"Checking connection…"}
                  </span>
                </div>
                <div style={{fontSize:".8rem",color:"var(--text3)",lineHeight:1.7}}>
                  The API key is stored securely in Vercel's environment variables — never exposed to the browser.<br/>
                  To update: go to your Vercel project → Settings → Environment Variables → <code style={{color:"var(--gold)"}}>ANTHROPIC_API_KEY</code>
                </div>
              </div>
              <div className="card">
                <div className="section-title" style={{marginBottom:14}}>🎨 Projection Theme</div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {Object.entries(THEMES).map(([key,th])=>(
                    <div key={key} className={`theme-swatch ${theme===key?"active":""}`} style={{background:th.bg,border:`2px solid ${theme===key?th.accent:"rgba(255,255,255,.06)"}`}} onClick={()=>setTheme(key)}>
                      <div style={{width:30,height:30,borderRadius:6,background:th.bg,border:`2px solid ${th.accent}`,flexShrink:0}}/>
                      <div style={{flex:1}}>
                        <div style={{fontFamily:"'Playfair Display',serif",fontSize:".9rem",color:th.title}}>{th.name}</div>
                        <div style={{fontSize:".7rem",color:th.label,marginTop:2}}>✝ Scripture &nbsp;·&nbsp; ♪ Song</div>
                      </div>
                      {theme===key && <div style={{color:th.accent,fontWeight:700}}>✓</div>}
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="section-title" style={{marginBottom:12}}>🔡 Projection Font Size</div>
                <div style={{display:"flex",gap:8}}>
                  {[["sm","Small"],["md","Medium"],["lg","Large"],["xl","X-Large"]].map(([k,l])=>(
                    <button key={k} className={fontSize===k?"btn-gold":"btn-ghost"} style={{flex:1}} onClick={()=>setFontSize(k)}>{l}</button>
                  ))}
                </div>
                <div style={{marginTop:12,padding:"14px",background:"rgba(0,0,0,.4)",borderRadius:8,fontFamily:"'Playfair Display',serif",fontSize:FONT_SIZES[fontSize].title*.4+8,color:"var(--gold)",textAlign:"center",border:"1px solid var(--border2)"}}>
                  Preview Text Size
                </div>
              </div>
              <div className="card">
                <div className="section-title" style={{marginBottom:10}}>ℹ️ App Info</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,fontSize:".85rem"}}>
                  {[["Version","2.0 Pro"],["AI Engine","Claude Sonnet"],["Bible Versions","11 translations"],["Song Library",`${songs.length} songs`],["Service Plan",`${plan.length} items`],["Favorites",`${favorites.length} saved`]].map(([k,v])=>(
                    <div key={k} style={{background:"rgba(0,0,0,.3)",borderRadius:8,padding:"10px 12px"}}>
                      <div style={{fontSize:".7rem",color:"var(--text3)",marginBottom:3,letterSpacing:".08em"}}>{k.toUpperCase()}</div>
                      <div style={{color:"var(--text1)",fontWeight:500}}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>}

          </div>
        </div>

        {/* ── Right Preview Panel ── */}
        <div style={{width:"var(--panel)",borderLeft:"1px solid var(--border2)",display:"flex",flexDirection:"column",background:"rgba(0,0,0,.2)",flexShrink:0}}>
          <div style={{padding:"12px 16px",borderBottom:"1px solid var(--border2)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:".7rem",color:"var(--text3)",letterSpacing:".15em",textTransform:"uppercase"}}>Preview</div>
            <div style={{display:"flex",gap:6}}>
              {projection && <button className="btn-danger" style={{fontSize:".68rem",padding:"3px 8px"}} onClick={()=>project(null)}>✕ Clear</button>}
            </div>
          </div>
          <div style={{padding:12}}>
            <div className="preview-screen" style={{background:blackout?"#000":t.bg}}>
              <div style={{position:"absolute",fontSize:"6rem",color:"rgba(201,168,76,.035)",userSelect:"none",pointerEvents:"none",fontFamily:"Georgia,serif"}}>✝</div>
              {blackout ? (
                <div style={{fontSize:".75rem",color:"rgba(255,255,255,.12)",fontFamily:"'Playfair Display',serif",letterSpacing:".2em",zIndex:1}}>BLACKOUT</div>
              ) : projection ? (
                <div className="slide-in" style={{textAlign:"center",maxWidth:"88%",zIndex:1,padding:"6px 0"}}>
                  <div style={{fontSize:".5rem",color:t.label,letterSpacing:".22em",textTransform:"uppercase",marginBottom:5}}>{projection.type==="scripture"?"✝ SCRIPTURE":"♪ "+(projection.artist||"LOVEWORLD")}</div>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:fs.title*.3+"px",fontWeight:700,color:t.title,marginBottom:7,lineHeight:1.2}}>{projection.title}</div>
                  <div style={{fontFamily:"Georgia,serif",fontSize:fs.body*.28+"px",color:t.body,lineHeight:1.6,whiteSpace:"pre-line",fontWeight:300}}>{projection.body?.slice(0,160)}{(projection.body?.length||0)>160?"…":""}</div>
                </div>
              ) : (
                <div style={{textAlign:"center",zIndex:1}}>
                  <div style={{fontSize:"1.8rem",opacity:.12,marginBottom:6}}>✝</div>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:".72rem",color:"rgba(255,255,255,.14)",letterSpacing:".12em"}}>WAITING</div>
                </div>
              )}
            </div>
          </div>
          <div style={{padding:"6px 16px",display:"flex",gap:8,fontSize:".7rem",flexWrap:"wrap",borderBottom:"1px solid var(--border2)"}}>
            <span style={{display:"flex",alignItems:"center",gap:4,color:isListening?"#7ec88a":"var(--text3)"}}>
              <span style={{width:5,height:5,borderRadius:"50%",background:isListening?"#7ec88a":"#303030",display:"inline-block",animation:isListening?"pulse 1s infinite":"none"}}/>
              {isListening?"LIVE":"IDLE"}
            </span>
            <span style={{color:"var(--text3)"}}>{version}</span>
            <span style={{color:"var(--text3)",textTransform:"capitalize"}}>{t.name}</span>
            <span style={{color:"var(--text3)",textTransform:"uppercase",fontSize:".65rem"}}>{fontSize}</span>
          </div>
          <div style={{flex:1,overflowY:"auto",padding:"8px 10px"}}>
            <div style={{fontSize:".66rem",color:"var(--text3)",letterSpacing:".15em",textTransform:"uppercase",marginBottom:8,padding:"0 4px"}}>Recent</div>
            {history.length===0 && <div style={{fontSize:".78rem",color:"var(--text3)",fontStyle:"italic",padding:"0 4px"}}>Nothing projected yet</div>}
            {history.slice(0,14).map((item,i)=>(
              <div key={i} style={{padding:"7px 8px",borderRadius:7,cursor:"pointer",transition:"all .15s",marginBottom:2,display:"flex",alignItems:"center",gap:6}}
                onMouseEnter={e=>e.currentTarget.style.background="var(--glass2)"}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                onClick={()=>project(item)}>
                <span style={{fontSize:".8rem",opacity:.6,flexShrink:0}}>{item.type==="scripture"?"📖":"🎵"}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:".78rem",color:"var(--text2)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.title}</div>
                </div>
                <button style={{background:"none",border:"none",color:isFav(item)?"var(--gold)":"var(--text3)",fontSize:".72rem",cursor:"pointer",padding:"0 2px",flexShrink:0}}
                  onClick={e=>{e.stopPropagation();toggleFav(item);}}>{isFav(item)?"★":"☆"}</button>
              </div>
            ))}
          </div>
          <div style={{padding:12,borderTop:"1px solid var(--border2)",display:"flex",gap:7}}>
            <button className="btn-ghost" style={{flex:1,fontSize:".75rem"}} onClick={openStage}>👤 Stage</button>
            <button className="btn-gold" style={{flex:1,fontSize:".78rem"}} onClick={openProjector}>📺 Open</button>
          </div>
        </div>

      </div>
    </>
  );
}
