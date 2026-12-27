"use client";
import { useState } from "react";

const features = [
  { id: "01", title: "Advanced number analysis", desc: "Indian numbering-plan checks, number type hints, E.164 formatting, technical metadata and detailed report exports.", href: "/intelligence", action: "Open intelligence", tag: "LOCAL ANALYSIS" },
  { id: "02", title: "Community spam intelligence", desc: "Look up moderator-approved community reports and contribute a report for review. Pending reports stay private.", href: "/safety", action: "Open safety centre", tag: "MODERATED SIGNALS" },
  { id: "03", title: "Trust and transparency", desc: "Understand what each result means, where it comes from and what the system cannot verify.", href: "/safety", action: "Learn about safety", tag: "CLEAR PROVENANCE" }
];

export default function Home() {
  const [number, setNumber] = useState("");
  function openLookup(event) {
    event.preventDefault();
    const value = number.trim();
    if (value) window.location.href = "/intelligence?number=" + encodeURIComponent(value);
    else window.location.href = "/intelligence";
  }
  return <main className="home">
    <style jsx>{`
      *{box-sizing:border-box}.home{min-height:100vh;background:#f4f7fc;color:#182b49;font-family:Arial,Helvetica,sans-serif;padding:0 18px 36px}
      .wrap{max-width:1160px;margin:auto}.nav{height:76px;display:flex;align-items:center;justify-content:space-between;gap:16px}
      .brand{font-size:20px;font-weight:950;letter-spacing:-.7px;color:#193d76}.brand b{color:#df4b91}
      .links{display:flex;gap:21px;flex-wrap:wrap}.links a{font-size:12px;color:#5f708b;text-decoration:none;font-weight:800}
      .hero{position:relative;overflow:hidden;border-radius:27px;padding:clamp(28px,6vw,66px);background:linear-gradient(120deg,#0c2046,#194783 55%,#5a4ba8);color:white;box-shadow:0 24px 60px #1c376022}
      .hero:after{content:"";position:absolute;right:-120px;top:-200px;width:470px;height:470px;border:1px solid #ffffff22;border-radius:50%;box-shadow:0 0 0 48px #ffffff08,0 0 0 100px #ffffff06;pointer-events:none}
      .eyebrow{position:relative;z-index:1;color:#c4d8ff;font-size:10px;letter-spacing:1.8px;font-weight:900;text-transform:uppercase}
      h1{position:relative;z-index:1;max-width:730px;margin:15px 0 13px;font-size:clamp(35px,6vw,58px);line-height:1.04;letter-spacing:-2px}
      .hero p{position:relative;z-index:1;max-width:690px;color:#dce8fb;font-size:14px;line-height:1.8;margin:0}
      .lookup{position:relative;z-index:1;display:flex;gap:9px;max-width:650px;margin-top:25px;padding:7px;background:white;border-radius:13px;box-shadow:0 12px 30px #071a382e}
      .lookup input{flex:1;min-width:0;border:0;outline:0;padding:0 12px;font-size:15px;color:#243c60;background:transparent}
      .lookup button{border:0;border-radius:9px;padding:13px 17px;background:#e64d93;color:white;font-weight:900;font-size:12px;cursor:pointer}
      .chips{position:relative;z-index:1;display:flex;gap:8px;flex-wrap:wrap;margin-top:17px}.chip{border:1px solid #ffffff38;border-radius:999px;padding:7px 10px;color:#edf4ff;font-size:10px;font-weight:850}
      .section-head{display:flex;justify-content:space-between;align-items:end;gap:12px;margin:31px 2px 14px}.section-head span{font-size:10px;color:#6480aa;font-weight:900;letter-spacing:1.4px;text-transform:uppercase}
      .section-head h2{margin:5px 0 0;font-size:23px;letter-spacing:-.7px}.section-head p{margin:0;color:#8290a4;font-size:11px}
      .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}
      .card{display:flex;flex-direction:column;min-height:235px;padding:20px;border:1px solid #e2eaf5;border-radius:17px;background:white;box-shadow:0 8px 25px #20395c09}
      .num{width:34px;height:34px;display:grid;place-items:center;border-radius:10px;background:#edf3ff;color:#315fa8;font-size:11px;font-weight:950}
      .tag{margin-top:17px;color:#7990b1;font-size:9px;font-weight:900;letter-spacing:1.2px}
      .card h3{margin:6px 0 8px;font-size:17px;letter-spacing:-.4px}.card p{margin:0 0 18px;color:#75849a;font-size:12px;line-height:1.7}
      .card a{margin-top:auto;color:#315fa8;text-decoration:none;font-size:11px;font-weight:900}
      .trust{display:grid;grid-template-columns:1.2fr 1fr;gap:14px;margin-top:15px}
      .trustbox{padding:20px;border:1px solid #e2eaf5;border-radius:16px;background:#fff}
      .trustbox h3{margin:0 0 8px;font-size:15px}.trustbox p,.trustbox li{color:#77869c;font-size:11px;line-height:1.75}
      .trustbox ul{margin:0;padding-left:17px}
      .footer{padding:26px 4px 0;text-align:center;color:#8a97a9;font-size:10px;line-height:1.9}
      @media(max-width:760px){.cards{grid-template-columns:1fr}.card{min-height:0}.trust{grid-template-columns:1fr}.nav{height:auto;padding:19px 0;align-items:flex-start}.links{gap:11px}.links a{font-size:10px}}
      @media(max-width:480px){.home{padding:0 10px 25px}.hero{padding:27px 19px;border-radius:19px}.lookup{flex-direction:column}.lookup input{height:42px}.lookup button{width:100%}.section-head{display:block}.section-head p{margin-top:7px}}
    `}</style>
    <div className="wrap">
      <header className="nav"><div className="brand"><b>♥</b> HelpingHeart Caller</div><nav className="links"><a href="/intelligence">Number intelligence</a><a href="/safety">Safety centre</a><a href="/admin/reports">Admin</a></nav></header>
      <section className="hero">
        <div className="eyebrow">A transparent caller intelligence platform</div>
        <h1>Know more about a number. Make a more informed decision.</h1>
        <p>Explore technical numbering information and moderated community reports in one clear workspace. Built around transparency: every result explains what is known, what is estimated and what is unavailable.</p>
        <form className="lookup" onSubmit={openLookup}><input aria-label="Phone number" inputMode="tel" value={number} onChange={event => setNumber(event.target.value)} placeholder="Enter an Indian number or +country code"/><button type="submit">Analyse number →</button></form>
        <div className="chips"><span className="chip">FREE METADATA ENGINE</span><span className="chip">COMMUNITY MODERATION</span><span className="chip">PRIVACY-AWARE</span><span className="chip">INDIA FIRST</span></div>
      </section>
      <div className="section-head"><div><span>Platform capabilities</span><h2>Caller intelligence, with clear boundaries</h2></div><p>Useful signals. No invented identities.</p></div>
      <section className="cards">{features.map(item => <article className="card" key={item.id}><div className="num">{item.id}</div><div className="tag">{item.tag}</div><h3>{item.title}</h3><p>{item.desc}</p><a href={item.href}>{item.action} →</a></article>)}</section>
      <section className="trust">
        <article className="trustbox"><h3>What HelpingHeart Caller can tell you</h3><ul><li>Whether a number matches the local numbering metadata.</li><li>Its supported number type and standard formats.</li><li>Whether approved community reports exist for it.</li><li>What source each result came from and when it was checked.</li></ul></article>
        <article className="trustbox"><h3>What it will never pretend to know</h3><p>We do not reveal private subscriber names, personal addresses or live locations. Number validity does not prove ownership, activation, reachability or safety. Community reports are not verified findings about a person.</p></article>
      </section>
      <footer className="footer"><a href="/safety">Community Safety</a> · <a href="/admin/reports">Moderator access</a><p>© 2026 HelpingHeart Caller — Created by Swarnabh</p><p>Community information is user-submitted and moderated. Always verify important calls independently.</p></footer>
    </div>
  </main>;
}
