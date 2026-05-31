
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, AlertTriangle, Ban, Bell, CheckCircle2, ClipboardList, Crown,
  Database, Eye, FileText, Gavel, Home, Image as ImageIcon, Lock, LogOut,
  Music2, Pause, Play, Save, Search, Settings, Shield, SkipForward, Star,
  Ticket, UserCog, UserPlus, Users, XCircle, Zap
} from "lucide-react";
import "./style.css";

const punishments = [
  ["Ailevi Değerlere Küfür (ADK)", "3 Gün WL", "Ağır"],
  ["Aktif Rolde Desteğe Çıkmak", "4x Uyarı", "Orta"],
  ["Aile Kıyafet Kurallarına Uymamak / Claimsiz Gezmek", "3x Uyarı", "Orta"],
  ["Başka Ailenin Claimini Kullanmak", "1 Gün WL", "Ağır"],
  ["Badcop (BC)", "2 Gün WL + İhraç + CK", "Ağır"],
  ["Bug Abuse", "3 Gün WL", "Ağır"],
  ["Combatlog", "2 Gün WL + Envanter Silinecek", "Ağır"],
  ["Copbait (Normal)", "3x Uyarı", "Orta"],
  ["Copbait (Rol Baltalama)", "2 Gün WL", "Ağır"],
  ["Destekte Yetkiliye Saygısızlık/Küfür", "1 Gün WL", "Ağır"],
  ["Dini Değerlere Küfür (DDK)", "PERMA", "Perma"],
  ["Dupe / Eşya-Silah Çoğaltma", "PERMA", "Perma"],
  ["Fail RP", "4x Uyarı", "Orta"],
  ["Fear RP", "4x Uyarı", "Orta"],
  ["Force RP", "4x Uyarı", "Orta"],
  ["Hile / 3. Parti Yazılım", "PERMA", "Perma"],
  ["IC/OOC Mixing", "1 Gün WL", "Ağır"],
  ["İzinsiz ERP", "1 Gün WL", "Ağır"],
  ["Kadın Oyuncuya Taciz", "PERMA", "Perma"],
  ["Low RP", "2 Gün WL", "Ağır"],
  ["Meta Gaming", "2 Gün WL", "Ağır"],
  ["Milli Değerlere Küfür (MDK)", "PERMA", "Perma"],
  ["NLR / New Life Rule", "1 Gün WL", "Ağır"],
  ["Non-RP Driving", "4x Uyarı", "Orta"],
  ["Power Gaming", "1 Gün WL", "Ağır"],
  ["RDM", "1 Gün WL", "Ağır"],
  ["Refuse RP", "1 Gün WL", "Ağır"],
  ["Revenge Kill", "1 Gün WL", "Ağır"],
  ["Rol Baltalama", "1 Gün WL", "Ağır"],
  ["Sunucuya Küfür", "PERMA", "Perma"],
  ["Tehdit / Şantaj / Data Sorgusu / Sanal Mafyacılık", "PERMA", "Perma"],
  ["Triggerlamak", "1 Gün WL", "Ağır"],
  ["VDM", "1 Gün WL", "Ağır"],
  ["Yetkiliyi Kandırmak", "2 Gün WL", "Ağır"],
  ["Yetkiliye Ağır Hakaret", "4 Gün WL", "Ağır"],
  ["WL Cezası Varken Oyuna Girmek", "1 Gün WL", "Ağır"],
].map(([name, penalty, level], id) => ({ id: id + 1, name, penalty, level }));

const ranks = [
  { name: "Staff I", level: 10, staff: false, app: false, punish: false, ticket: true, founder: false },
  { name: "Staff II", level: 20, staff: false, app: false, punish: true, ticket: true, founder: false },
  { name: "Head Staff", level: 60, staff: false, app: true, punish: true, ticket: true, founder: false },
  { name: "General Admin", level: 100, staff: true, app: true, punish: true, ticket: true, founder: false },
  { name: "Founder", level: 999, staff: true, app: true, punish: true, ticket: true, founder: true },
];

const starterAdmins = [
  { username: "Arda Eker", password: "Arda1234", discordId: "1144954440667910155", role: "Founder" },
  { username: "Can Polat", password: "123456", discordId: "987654321098765432", role: "Founder" },
];

const supportTypes = ["Oyuncu Şikayet", "Ban İtiraz", "Yetkili Şikayet", "Teknik Destek", "Diğer"];
const slides = [
  { title: "YER6 Profili", image: "/images/slide1.jpg" },
  { title: "İstanbul Sokak Rolü", image: "/images/slide2.jpg" },
  { title: "Özel Ekipler", image: "/images/slide3.jpg" },
  { title: "YER6 Operasyon", image: "/images/slide4.jpg" },
];
const tracks = [
  { title: "LVCB5 - Random 01", src: "/music/lvcb5-1.mp3" },
  { title: "LVCB5 - Random 02", src: "/music/lvcb5-2.mp3" },
  { title: "LVCB5 - Random 03", src: "/music/lvcb5-3.mp3" },
];

function getRank(role) { return ranks.find((r) => r.name === role) || ranks[0]; }
function isValidSteam(url) { return /^https:\/\/steamcommunity\.com\/(id|profiles)\/[A-Za-z0-9_-]+\/?$/.test(String(url || "").trim()); }

function Logo({ small = false }) {
  return <div className={small ? "logo small" : "logo"}><Crown className="crown" /><span>Y6</span>{!small && <b>FOUNDER</b>}</div>;
}
function Button({ children, onClick, disabled = false, variant = "primary", className = "" }) {
  return <button disabled={disabled} onClick={onClick} className={`btn ${variant === "ghost" ? "ghost" : ""} ${className}`}>{children}</button>;
}
function Card({ children, className = "" }) { return <div className={`card ${className}`}>{children}</div>; }
function Field({ value, onChange, placeholder, type = "text", disabled = false }) { return <input disabled={disabled} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field" />; }
function TextArea({ value, onChange, placeholder, disabled = false }) { return <textarea disabled={disabled} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="textarea" />; }
function Badge({ children, tone = "default" }) { return <span className={`badge ${tone}`}>{children}</span>; }
function Section({ children }) { return <section className="section">{children}</section>; }
function Row({ children }) { return <div className="row">{children}</div>; }
function Info({ title, text }) { return <Card className="pad"><h2>{title}</h2><p className="muted">{text}</p></Card>; }
function Warn({ text }) { return <div className="warn">{text}</div>; }
function Stat({ icon: Icon, title, value }) { return <Card className="stat"><Icon /><div><p>{title}</p><b>{value}</b></div></Card>; }
function LogBox({ logs }) { return <Card className="pad"><h2>Loglar</h2><div className="list">{logs.map((l, i) => <div className="log" key={i}><AlertTriangle size={16} /><span>{l}</span></div>)}</div></Card>; }

function SlideImage({ slide, active }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="missing"><ImageIcon size={54} /><b>{slide.title}</b><small>Görsel bulunamadı</small></div>;
  return <img src={slide.image} alt={slide.title} className="slideImg" style={{ animation: active ? "zoom 4s linear forwards" : "none" }} onError={() => setFailed(true)} />;
}

function MusicPanel() {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * tracks.length));
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("Play tuşuna bas.");
  const audioRef = useRef(null);
  const track = tracks[idx];

  const play = () => {
    if (!audioRef.current) return;
    audioRef.current.volume = 0.35;
    audioRef.current.play().then(() => { setPlaying(true); setNotice("Çalıyor"); }).catch(() => { setPlaying(false); setNotice("MP3 yok veya tarayıcı engelledi."); });
  };
  const pause = () => { if (audioRef.current) { audioRef.current.pause(); setPlaying(false); setNotice("Duraklatıldı"); } };
  const next = () => { setIdx((v) => (v + 1) % tracks.length); setNotice("Şarkı değişti."); };

  useEffect(() => { if (playing && audioRef.current) audioRef.current.play().catch(() => setNotice("MP3 dosyası bulunamadı.")); }, [idx, playing]);

  return <Card className="music"><audio ref={audioRef} src={track.src} loop /><div className="musicTop"><Music2 /><div><small>ŞARKI PANELİ</small><b>{track.title}</b><p>{notice}</p></div></div><div className="musicBtns"><Button onClick={playing ? pause : play}>{playing ? <Pause size={16} /> : <Play size={16} />}</Button><Button variant="ghost" onClick={next}><SkipForward size={16} /></Button></div></Card>;
}

function Landing({ openLogin, openRules, playersCount }) {
  const [current, setCurrent] = useState(0);
  useEffect(() => { const t = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 4200); return () => clearInterval(t); }, []);

  return <div className="landing">
    <MusicPanel />
    <header className="topnav">
      <div className="brand"><Logo small /><div><b>YER6</b><span>ROLEPLAY</span></div></div>
      <nav><button className="active">ANA SAYFA</button><button onClick={openRules}>KURALLAR</button><button onClick={() => openLogin("player-register")}>KAYIT OL</button><button>DISCORD</button></nav>
      <Button onClick={() => openLogin("admin-login")}><Lock size={16} /> PANEL</Button>
    </header>

    <section className="hero">
      {slides.map((s, i) => <div key={s.title} className={`slide ${i === current ? "show" : ""}`}><SlideImage slide={s} active={i === current} /></div>)}
      <div className="shade" /><div className="scan" />
      <div className="heroContent">
        <p className="eyebrow">İSTANBUL • FOUNDER EDITION</p>
        <h1><span>YER6</span> ROLEPLAY</h1>
        <p>Türkiye'nin en gerçekçi İstanbul roleplay deneyimi. Kayıt ol, direkt giriş yap, destek aç ve ekibe başvur.</p>
        <div className="heroBtns"><Button onClick={() => openLogin("player-register")}><UserPlus size={18} /> HEMEN KAYIT OL</Button><Button variant="ghost" onClick={() => openLogin("admin-login")}><Lock size={18} /> FOUNDER PANEL</Button></div>
      </div>
    </section>

    <section className="serverWrap">
      <Card className="server">
        <div className="serverHead"><i /><div><h3>YER6 ROLEPLAY</h3><p>Çevrimiçi</p></div></div>
        {[["Kayıtlı Oyuncu", String(playersCount)], ["Sunucu Adı", "YER6 ROLEPLAY"], ["Harita", "İstanbul"], ["Kayıt", "Direkt Aktif"]].map(([a,b]) => <div className="line" key={a}><span>{a}</span><b>{b}</b></div>)}
        <Button className="full">DISCORD'A KATIL</Button>
      </Card>
    </section>

    <section className="features">
      {[[Users, "DİREKT KAYIT", "Oyuncular onay beklemeden kayıt olur ve giriş yapar."], [Shield, "FOUNDER PANEL", "Yetkili, ban, log, destek ve başvuru yönetimi."], [Gavel, "CEZA SİSTEMİ", "Detaylı ceza listesi ve işlem logları."], [Zap, "PREMIUM TEMA", "İstanbul ve YER6'e özel modern tasarım."]].map(([Icon,t,d]) => <Card className="feature" key={t}><Icon /><h3>{t}</h3><p>{d}</p></Card>)}
    </section>

    <section className="gallery">
      <h2>YER6'DAN <span>KARELER</span></h2>
      <div className="galleryGrid">{slides.map((s, i) => <Card key={s.title} className="galleryCard"><SlideImage slide={s} active={false} /><div><b>{s.title}</b><small>Fotoğraf karesi #{i + 1}</small></div></Card>)}</div>
    </section>

    <footer><Logo small /><b>YER6 ROLEPLAY</b><span>© 2026 YER6 ROLEPLAY</span><span>FOUNDER SYSTEM</span></footer>
  </div>;
}

export default function App() {
  const [page, setPage] = useState("landing");
  const [admins, setAdmins] = useState(starterAdmins);
  const [players, setPlayers] = useState([{ username: "Demo Oyuncu", password: "123456", discordId: "123456789012345678", steamUrl: "https://steamcommunity.com/profiles/76561198000000001", status: "Aktif", createdAt: "Sistem" }]);
  const [tickets, setTickets] = useState([{ id: "#1021", type: "Oyuncu Şikayet", title: "RDM Şikayeti", discordId: "123456789012345678", description: "RDM şikayeti", proof: "", assigned: "Boşta", state: "Açık" }]);
  const [applications, setApplications] = useState([]);
  const [bans, setBans] = useState([]);
  const [logs, setLogs] = useState(["[Sistem] Founder site açıldı."]);
  const [authMode, setAuthMode] = useState("admin-login");
  const [auth, setAuth] = useState({ username: "", password: "", discordId: "", steamUrl: "" });
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [active, setActive] = useState("Dashboard");
  const [ruleSearch, setRuleSearch] = useState("");
  const [playerSearch, setPlayerSearch] = useState("");
  const [selectedPunishment, setSelectedPunishment] = useState(null);
  const [punishmentForm, setPunishmentForm] = useState({ punishedDiscordId: "", staffDiscordId: "", note: "" });
  const [supportForm, setSupportForm] = useState({ type: "Oyuncu Şikayet", title: "", description: "", proof: "" });
  const [staffAppForm, setStaffAppForm] = useState({ name: "", age: "", experience: "", reason: "" });
  const [newStaff, setNewStaff] = useState({ username: "", password: "", discordId: "", role: "Staff I" });
  const [banForm, setBanForm] = useState({ discordId: "", steamUrl: "", reason: "AntiCheat Tespiti", duration: "PERMA", proof: "" });

  const rank = currentAdmin ? getRank(currentAdmin.role) : null;
  const canFounder = Boolean(rank?.founder);
  const canStaff = Boolean(rank?.staff);
  const canApp = Boolean(rank?.app);
  const canPunish = Boolean(rank?.punish);
  const canTicket = Boolean(rank?.ticket);
  const canBan = Boolean(rank && rank.level >= 60);

  const filteredPunishments = useMemo(() => punishments.filter((p) => `${p.name} ${p.penalty}`.toLowerCase().includes(ruleSearch.toLowerCase())), [ruleSearch]);
  const filteredPlayers = useMemo(() => players.filter((p) => `${p.username} ${p.discordId} ${p.steamUrl}`.toLowerCase().includes(playerSearch.toLowerCase())), [players, playerSearch]);

  const addLog = (text) => setLogs((prev) => [`[${new Date().toLocaleString("tr-TR")}] ${text}`, ...prev]);
  const resetAuth = () => setAuth({ username: "", password: "", discordId: "", steamUrl: "" });
  const openLogin = (mode) => { setAuthMode(mode); setPage("login"); };

  function loginAdmin() {
    const admin = admins.find((a) => a.discordId === auth.discordId.trim() && a.password === auth.password.trim());
    if (!admin) return addLog("Admin giriş başarısız.");
    setCurrentAdmin(admin);
    setPunishmentForm((p) => ({ ...p, staffDiscordId: admin.discordId }));
    resetAuth();
    setPage("admin");
    addLog(`${admin.username} admin girişi yaptı.`);
  }

  function registerPlayer() {
    const username = auth.username.trim();
    const password = auth.password.trim();
    const discordId = auth.discordId.trim();
    const steamUrl = auth.steamUrl.trim();
    if (!username || !password || !discordId || !steamUrl) return addLog("Oyuncu kayıt başarısız: tüm alanlar zorunlu.");
    if (!isValidSteam(steamUrl)) return addLog("Steam profil linki geçersiz.");
    if (bans.some((b) => b.discordId === discordId && b.status === "Aktif")) return addLog("Banlı kullanıcı kayıt olamaz.");
    if (players.some((p) => p.discordId === discordId || p.steamUrl === steamUrl)) return addLog("Bu Discord ID veya Steam zaten kayıtlı.");
    const newPlayer = { username, password, discordId, steamUrl, status: "Aktif", createdAt: new Date().toLocaleString("tr-TR") };
    setPlayers((prev) => [newPlayer, ...prev]);
    setCurrentPlayer(newPlayer);
    resetAuth();
    setPage("player");
    addLog(`Oyuncu direkt kayıt oldu ve giriş yaptı: ${username}`);
  }

  function loginPlayer() {
    const id = auth.discordId.trim();
    if (bans.some((b) => b.discordId === id && b.status === "Aktif")) return addLog("Banlı oyuncu siteye giriş yapamaz.");
    const p = players.find((x) => x.discordId === id && x.password === auth.password.trim());
    if (!p) return addLog("Oyuncu giriş başarısız.");
    setCurrentPlayer(p);
    resetAuth();
    setPage("player");
    addLog(`${p.username} oyuncu girişi yaptı.`);
  }

  function createTicket() {
    if (!currentPlayer?.discordId || !supportForm.title || !supportForm.description) return addLog("Destek açılamadı.");
    const t = { id: `#${1024 + tickets.length}`, type: supportForm.type, title: `${supportForm.type} - ${supportForm.title}`, discordId: currentPlayer.discordId, description: supportForm.description, proof: supportForm.proof, assigned: "Boşta", state: "Açık" };
    setTickets((prev) => [t, ...prev]);
    setSupportForm({ type: "Oyuncu Şikayet", title: "", description: "", proof: "" });
    addLog(`Destek açıldı: ${t.id}`);
  }

  function updateTicket(id, action) {
    if (!canTicket) return addLog("Bu rütbe destek işlemi yapamaz.");
    setTickets((prev) => prev.map((t) => t.id !== id ? t : action === "assign" ? { ...t, assigned: currentAdmin.username } : action === "review" ? { ...t, state: "İncelemede" } : action === "close" ? { ...t, state: "Kapalı" } : t));
    addLog(`Destek işlemi: ${id} - ${action}`);
  }

  function submitStaffApplication() {
    if (!staffAppForm.name || !staffAppForm.reason) return addLog("Yetkili başvurusu için isim ve açıklama zorunlu.");
    if (applications.some((a) => a.discordId === currentPlayer.discordId)) return addLog("Bu oyuncu zaten başvuru göndermiş.");
    setApplications((prev) => [{ ...staffAppForm, discordId: currentPlayer.discordId, steamUrl: currentPlayer.steamUrl, status: "Bekliyor", locked: false }, ...prev]);
    setStaffAppForm({ name: "", age: "", experience: "", reason: "" });
    addLog("Yetkili başvurusu gönderildi.");
  }

  function updateApplication(i, status) {
    if (!canApp) return addLog("Bu rütbe başvuru yönetemez.");
    const app = applications[i];
    if (!app || app.locked) return addLog("Bu başvuru sonuçlandırılmış.");
    setApplications((prev) => prev.map((a, idx) => idx === i ? { ...a, status, locked: true } : a));
    addLog(`Başvuru ${status}: ${app.name}`);
  }

  function submitPunishment() {
    if (!canPunish) return addLog("Bu rütbe ceza veremez.");
    if (!selectedPunishment || !punishmentForm.punishedDiscordId || !punishmentForm.staffDiscordId) return addLog("Ceza için Discord ID zorunlu.");
    addLog(`CEZA LOG | ${selectedPunishment.name} | ${selectedPunishment.penalty} | Ceza yiyen: ${punishmentForm.punishedDiscordId} | Yetkili: ${punishmentForm.staffDiscordId}`);
    setSelectedPunishment(null);
    setPunishmentForm({ punishedDiscordId: "", staffDiscordId: currentAdmin?.discordId || "", note: "" });
  }

  function addStaff() {
    if (!canStaff) return addLog("Bu rütbe yetkili ekleyemez.");
    if (!newStaff.username || !newStaff.password || !newStaff.discordId) return addLog("Yetkili için tüm alanlar zorunlu.");
    if (admins.some((a) => a.discordId === newStaff.discordId)) return addLog("Bu Discord ID zaten yetkili.");
    setAdmins((prev) => [{ ...newStaff }, ...prev]);
    setNewStaff({ username: "", password: "", discordId: "", role: "Staff I" });
    addLog("Yetkili eklendi.");
  }

  function removeStaff(id) {
    if (!canFounder) return addLog("Sadece Founder yetkili silebilir.");
    if (id === currentAdmin.discordId) return addLog("Kendi hesabını silemezsin.");
    setAdmins((prev) => prev.filter((a) => a.discordId !== id));
    addLog(`Yetkili silindi: ${id}`);
  }

  function submitBan() {
    if (!canBan) return addLog("Bu rütbe ban atamaz.");
    if (!banForm.discordId || !banForm.reason) return addLog("Ban için Discord ID ve sebep zorunlu.");
    if (bans.some((b) => b.discordId === banForm.discordId && b.status === "Aktif")) return addLog("Bu oyuncu zaten banlı.");
    const b = { ...banForm, id: `BAN-${1000 + bans.length}`, status: "Aktif", bannedBy: currentAdmin.username, createdAt: new Date().toLocaleString("tr-TR") };
    setBans((prev) => [b, ...prev]);
    addLog(`BAN LOG | ${b.discordId} | ${b.reason} | ${b.duration}`);
  }

  if (page === "landing") return <Landing openLogin={openLogin} openRules={() => setPage("rules")} playersCount={players.length} />;

  if (page === "rules") return <div className="page"><header className="pageHeader"><div><h1>YER6 Kurallar</h1><p>Resmi ceza listesi</p></div><Button variant="ghost" onClick={() => setPage("landing")}><Home size={16} /> Ana Sayfa</Button></header><Section><div className="searchBox"><Search size={18} /><input value={ruleSearch} onChange={(e) => setRuleSearch(e.target.value)} placeholder="Ceza ara..." /></div><Card>{filteredPunishments.map((p) => <div key={p.id} className="punishRow"><span>{p.id}</span><b>{p.name}</b><Badge tone={p.level === "Perma" || p.level === "Ağır" ? "bad" : "warn"}>{p.penalty}</Badge></div>)}</Card></Section></div>;

  if (page === "login") {
    const isAdmin = authMode === "admin-login";
    const isRegister = authMode === "player-register";
    return <div className="loginPage"><Button variant="ghost" className="backBtn" onClick={() => setPage("landing")}><Home size={16} /> Ana Sayfa</Button><div className="loginGrid"><Card className="pad"><Logo /><h1 className="loginBrand">YER6</h1><h2>Founder Yönetim Sistemi</h2><p className="muted">Oyuncu kayıtları direkt aktif olur. Admin girişi sadece yetki verilen Discord ID ile yapılır.</p><div className="founders"><div><small>Founder</small><b>Can Polat</b></div><div><small>Founder</small><b>Arda Eker</b></div></div></Card><Card className="pad"><h2 className="center">Giriş Paneli</h2><p className="muted center">Oyuncular kayıt olunca direkt panele girer.</p><div className="tabs"><Button onClick={() => setAuthMode("admin-login")} variant={authMode === "admin-login" ? "primary" : "ghost"}>Admin Giriş</Button><Button onClick={() => setAuthMode("player-login")} variant={authMode === "player-login" ? "primary" : "ghost"}>Oyuncu Giriş</Button><Button onClick={() => setAuthMode("player-register")} variant={authMode === "player-register" ? "primary" : "ghost"} className="wide">Oyuncu Kayıt</Button></div><div className="stack">{isRegister && <Field placeholder="Kullanıcı adı" value={auth.username} onChange={(v) => setAuth({ ...auth, username: v })} />}<Field placeholder="Discord ID" value={auth.discordId} onChange={(v) => setAuth({ ...auth, discordId: v })} /><Field placeholder="Şifre" type="password" value={auth.password} onChange={(v) => setAuth({ ...auth, password: v })} />{isRegister && <Field placeholder="Steam profil linki" value={auth.steamUrl} onChange={(v) => setAuth({ ...auth, steamUrl: v })} />}<Button onClick={isAdmin ? loginAdmin : isRegister ? registerPlayer : loginPlayer} className="full">{isAdmin ? "Admin Girişi Yap" : isRegister ? "Kayıt Ol ve Giriş Yap" : "Oyuncu Girişi Yap"}</Button></div></Card></div></div>;
  }

  if (page === "player" && currentPlayer) {
    const hasApplied = applications.some((a) => a.discordId === currentPlayer.discordId);
    return <div className="page"><div className="playerShell"><header className="pageHeader"><div><h1>Oyuncu Paneli</h1><p>Hoş geldin {currentPlayer.username}</p></div><Button variant="ghost" onClick={() => { setCurrentPlayer(null); setPage("landing"); }}><LogOut size={16} /> Çıkış</Button></header><div className="stats"><Stat icon={Ticket} title="Destekler" value={tickets.filter((t) => t.discordId === currentPlayer.discordId).length} /><Stat icon={FileText} title="Başvuru" value={hasApplied ? "Var" : "Yok"} /><Stat icon={Shield} title="Durum" value={currentPlayer.status} /></div><Card className="pad"><h2>Destek Aç</h2><div className="grid2"><select className="field" value={supportForm.type} onChange={(e) => setSupportForm({ ...supportForm, type: e.target.value })}>{supportTypes.map((t) => <option key={t}>{t}</option>)}</select><Field placeholder="Başlık" value={supportForm.title} onChange={(v) => setSupportForm({ ...supportForm, title: v })} /></div><TextArea placeholder="Açıklama" value={supportForm.description} onChange={(v) => setSupportForm({ ...supportForm, description: v })} /><Field placeholder="Kanıt linki" value={supportForm.proof} onChange={(v) => setSupportForm({ ...supportForm, proof: v })} /><Button onClick={createTicket}><Ticket size={16} /> Destek Gönder</Button></Card><Card className="pad"><h2>Yetkili Başvurusu</h2>{hasApplied && <Warn text="Bu hesap daha önce yetkili başvurusu göndermiştir." />}<div className="grid2"><Field placeholder="Ad Soyad" value={staffAppForm.name} onChange={(v) => setStaffAppForm({ ...staffAppForm, name: v })} /><Field placeholder="Yaş" value={staffAppForm.age} onChange={(v) => setStaffAppForm({ ...staffAppForm, age: v })} /></div><TextArea placeholder="Deneyim" value={staffAppForm.experience} onChange={(v) => setStaffAppForm({ ...staffAppForm, experience: v })} /><TextArea placeholder="Neden yetkili olmak istiyorsun?" value={staffAppForm.reason} onChange={(v) => setStaffAppForm({ ...staffAppForm, reason: v })} /><Button disabled={hasApplied} onClick={submitStaffApplication}><FileText size={16} /> Başvuru Gönder</Button></Card></div></div>;
  }

  const menu = [
    { name: "Dashboard", icon: ClipboardList }, { name: "Oyuncular", icon: Users }, { name: "Cezalar", icon: Gavel },
    { name: "AntiCheat / Ban", icon: Ban }, { name: "Başvurular", icon: FileText }, { name: "Destekler", icon: Ticket },
    { name: "Yetkililer", icon: UserCog }, { name: "Founder Ayarları", icon: Settings }, { name: "Loglar", icon: Database },
  ];

  return <div className="adminLayout"><aside><div className="adminHead"><Logo small /><div><h2>YER6 Founder</h2><p>{currentAdmin.username} • {currentAdmin.role}</p></div></div><nav>{menu.map((item) => { const Icon = item.icon; return <button key={item.name} onClick={() => setActive(item.name)} className={active === item.name ? "active" : ""}><Icon size={18} />{item.name}</button>; })}</nav><Button variant="ghost" onClick={() => { setCurrentAdmin(null); setPage("landing"); }}><LogOut size={16} /> Çıkış</Button></aside><main><header className="adminTop"><div><h1>{active}</h1><p>DC: {currentAdmin.discordId} • {currentAdmin.role}</p></div><Button onClick={() => addLog("Bildirimler kontrol edildi.")}><Bell size={16} /> Bildirim</Button></header>
    {active === "Dashboard" && <Section><div className="stats"><Stat icon={Users} title="Oyuncu" value={players.length} /><Stat icon={Ticket} title="Açık Destek" value={tickets.filter((t) => t.state !== "Kapalı").length} /><Stat icon={Ban} title="Aktif Ban" value={bans.filter((b) => b.status === "Aktif").length} /><Stat icon={Crown} title="Rütbe" value={currentAdmin.role} /></div><div className="grid2"><LogBox logs={logs.slice(0, 6)} /><Info title="Founder Notu" text="Oyuncular direkt kayıt olur. Onay sistemi kaldırıldı. Tüm kayıtlar Oyuncular sekmesine düşer." /></div></Section>}
    {active === "Oyuncular" && <Section><Field placeholder="Oyuncu ara" value={playerSearch} onChange={setPlayerSearch} /><Card>{filteredPlayers.map((p) => <Row key={p.discordId}><div><b>{p.username}</b><p>{p.discordId}</p><small>{p.steamUrl}</small></div><Badge tone="good">{p.status}</Badge></Row>)}</Card></Section>}
    {active === "Cezalar" && <Section><div className="searchBox"><Search size={18} /><input value={ruleSearch} onChange={(e) => setRuleSearch(e.target.value)} placeholder="Ceza ara..." /></div><Card>{filteredPunishments.map((p) => <div key={p.id} className="punishRow adminPunish"><span>{p.id}</span><button onClick={() => setSelectedPunishment(p)}>{p.name}</button><Badge tone={p.level === "Perma" || p.level === "Ağır" ? "bad" : "warn"}>{p.penalty}</Badge><Button onClick={() => setSelectedPunishment(p)}><Save size={16} /></Button></div>)}</Card></Section>}
    {active === "AntiCheat / Ban" && <Section><Card className="pad"><h2>Ban Paneli</h2><div className="grid2"><Field disabled={!canBan} placeholder="Discord ID" value={banForm.discordId} onChange={(v) => setBanForm({ ...banForm, discordId: v })} /><Field disabled={!canBan} placeholder="Steam linki" value={banForm.steamUrl} onChange={(v) => setBanForm({ ...banForm, steamUrl: v })} /><Field disabled={!canBan} placeholder="Sebep" value={banForm.reason} onChange={(v) => setBanForm({ ...banForm, reason: v })} /><select disabled={!canBan} className="field" value={banForm.duration} onChange={(e) => setBanForm({ ...banForm, duration: e.target.value })}><option>PERMA</option><option>1 Gün</option><option>7 Gün</option><option>30 Gün</option></select></div><Button disabled={!canBan} onClick={submitBan}><Ban size={16} /> Ban At</Button></Card><Card>{bans.length === 0 && <p className="muted pad">Ban yok.</p>}{bans.map((b) => <Row key={b.id}><div><b>{b.id}</b><p>{b.discordId} • {b.reason} • {b.duration}</p></div><Badge tone="bad">{b.status}</Badge></Row>)}</Card></Section>}
    {active === "Başvurular" && <Section>{applications.length === 0 && <Info title="Başvuru yok" text="Yetkili başvuruları burada görünür." />}{applications.map((a, i) => <Row key={`${a.discordId}-${i}`}><div><b>{a.name}</b><p>{a.discordId} • {a.status}</p><small>{a.reason}</small>{a.locked && <div className="locked">Bu başvuru sonuçlandırıldı.</div>}</div><div className="actions"><Button disabled={!canApp || a.locked} onClick={() => updateApplication(i, "Kabul Edildi")}>Kabul</Button><Button disabled={!canApp || a.locked} variant="ghost" onClick={() => updateApplication(i, "Reddedildi")}>Red</Button></div></Row>)}</Section>}
    {active === "Destekler" && <Section>{tickets.map((t) => <Row key={t.id}><div><b>{t.id} - {t.title}</b><p>{t.discordId} • {t.state} • {t.assigned}</p><small>{t.description}</small></div><div className="actions"><Button onClick={() => updateTicket(t.id, "assign")}>Üstlen</Button><Button variant="ghost" onClick={() => updateTicket(t.id, "review")}>İncele</Button><Button variant="ghost" onClick={() => updateTicket(t.id, "close")}>Kapat</Button><Button onClick={() => { setSelectedPunishment(punishments.find((x) => x.name === "RDM") || punishments[0]); setPunishmentForm({ punishedDiscordId: t.discordId, staffDiscordId: currentAdmin.discordId, note: `${t.id} destek üzerinden işlem` }); setActive("Cezalar"); }}>Ceza Ver</Button></div></Row>)}</Section>}
    {active === "Yetkililer" && <Section><Card className="pad"><h2>Yetkili Ekle</h2><div className="grid4"><Field disabled={!canStaff} placeholder="Ad" value={newStaff.username} onChange={(v) => setNewStaff({ ...newStaff, username: v })} /><Field disabled={!canStaff} placeholder="Şifre" value={newStaff.password} onChange={(v) => setNewStaff({ ...newStaff, password: v })} /><Field disabled={!canStaff} placeholder="Discord ID" value={newStaff.discordId} onChange={(v) => setNewStaff({ ...newStaff, discordId: v })} /><select disabled={!canStaff} className="field" value={newStaff.role} onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}>{ranks.map((r) => <option key={r.name}>{r.name}</option>)}</select></div><Button disabled={!canStaff} onClick={addStaff}><UserPlus size={16} /> Yetkili Ekle</Button></Card><Card>{admins.map((a) => <Row key={a.discordId}><div><b>{a.username}</b><p>{a.discordId} • {a.role}</p></div><Button disabled={!canFounder} variant="ghost" onClick={() => removeStaff(a.discordId)}>Sil</Button></Row>)}</Card></Section>}
    {active === "Founder Ayarları" && <Section><div className="stats"><Stat icon={Activity} title="Sistem" value="Aktif" /><Stat icon={Eye} title="Kayıt" value="Direkt" /><Stat icon={Star} title="Yetki" value="Founder" /></div><Info title="Founder Ayarları" text="Bu sürümde oyuncu onayı kapalıdır. Yeni oyuncu direkt kayıt olur ve Oyuncular sekmesine düşer." /></Section>}
    {active === "Loglar" && <LogBox logs={logs} />}
    {selectedPunishment && <div className="modal"><Card className="modalCard"><div className="modalHeader"><div><h2>Ceza Ver</h2><p>{selectedPunishment.name}</p><Badge tone="bad">{selectedPunishment.penalty}</Badge></div><Button variant="ghost" onClick={() => setSelectedPunishment(null)}>Kapat</Button></div><div className="grid2"><Field placeholder="Ceza yiyen Discord ID" value={punishmentForm.punishedDiscordId} onChange={(v) => setPunishmentForm({ ...punishmentForm, punishedDiscordId: v })} /><Field placeholder="Yetkili Discord ID" value={punishmentForm.staffDiscordId} onChange={(v) => setPunishmentForm({ ...punishmentForm, staffDiscordId: v })} /></div><TextArea placeholder="Not" value={punishmentForm.note} onChange={(v) => setPunishmentForm({ ...punishmentForm, note: v })} /><Button onClick={submitPunishment}><Save size={16} /> Kaydet</Button></Card></div>}
  </main></div>;
}

createRoot(document.getElementById("root")).render(<App />);
