"use client";
import { useEffect, useState } from "react";

const categories = [
  ["spam", "Spam calls"],
  ["suspected_fraud", "Suspected fraud"],
  ["telemarketing", "Telemarketing"],
  ["unwanted_calls", "Unwanted calls"],
  ["suspicious_messages", "Suspicious messages"]
];
const labels = Object.fromEntries(categories);

export default function CommunityIntelligence({ number }) {
  const [data, setData] = useState(null);
  const [category, setCategory] = useState("spam");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!number) return;
    try {
      const response = await fetch("/api/community-reports?number=" + encodeURIComponent(number), { cache: "no-store" });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Report lookup unavailable.");
      setData(json);
    } catch (error) {
      setMessage(error.message);
    }
  }
  useEffect(() => { setData(null); setMessage(""); refresh(); }, [number]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/community-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number, category, details })
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Could not submit report.");
      setMessage(json.message + " Reference #" + json.id + ".");
      setDetails("");
      setTimeout(refresh, 700);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="section community-panel">
    <Panel />
    <div className="community-summary">
      <div><span className="community-count">{data ? data.total : "—"}</span><span className="community-caption">approved reports</span></div>
      <div><strong>{data ? "Community data loaded" : "Checking community records…"}</strong><span className="community-caption">Only approved submissions are counted</span></div>
    </div>
    {data?.categories?.length ? <div className="community-categories">{data.categories.map(item =>
      <div className="community-row" key={item.category}><span>{labels[item.category] || item.category}</span><b>{item.count}</b><small>Latest: {new Date(item.latest).toLocaleDateString("en-IN")}</small></div>
    )}</div> : <p className="community-empty">{data ? "No approved community reports are currently recorded for this number." : "Community report totals will appear here when available."}</p>}
    <div className="community-disclaimer">Community reports describe submissions from users. They are not proof of fraud, identity, ownership or wrongdoing. No report does not mean a number is safe.</div>
    <div className="community-submit">
      <h3>Contribute to community safety</h3>
      <p>Share a call or message experience. Your submission stays private until reviewed by a moderator.</p>
      <form onSubmit={submit}>
        <label>Report category<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Optional context<textarea value={details} onChange={event => setDetails(event.target.value)} maxLength={500} rows={3} placeholder="Describe what happened. Do not include names, addresses, account details or other private information."/></label>
        <button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit for moderator review"}</button>
      </form>
      {message && <p className="community-message" role="status">{message}</p>}
    </div>
    <style jsx>{`
      .community-panel{border:1px solid #dfe8f5}
      .community-summary{display:flex;align-items:center;gap:16px;padding:14px;border:1px solid #e6edf6;border-radius:12px;background:#f7faff}
      .community-count{display:block;font-size:27px;font-weight:950;color:#234f91}
      .community-caption{display:block;color:#7a8aa1;font-size:10px;margin-top:3px}
      .community-summary strong{display:block;font-size:12px;color:#314866}
      .community-categories{margin-top:12px;border:1px solid #e8edf5;border-radius:11px;overflow:hidden}
      .community-row{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:11px 13px;border-bottom:1px solid #edf1f6}
      .community-row:last-child{border-bottom:0}
      .community-row span{font-size:12px;font-weight:800;color:#314866}
      .community-row b{grid-column:2;grid-row:1;color:#315fa8}
      .community-row small{font-size:10px;color:#8a97a9}
      .community-empty{font-size:12px;color:#7d8ba0;padding:8px 0}
      .community-disclaimer{margin-top:12px;padding:12px;border-left:3px solid #e6ad48;border-radius:0 9px 9px 0;background:#fff9ed;color:#78591e;font-size:11px;line-height:1.6}
      .community-submit{margin-top:19px;padding-top:17px;border-top:1px solid #edf1f6}
      .community-submit h3{margin:0 0 5px;font-size:15px;color:#263a58}
      .community-submit p{font-size:11px;line-height:1.6;color:#8290a4}
      .community-submit form{display:grid;gap:10px}
      .community-submit label{display:grid;gap:6px;font-size:10px;color:#61738e;font-weight:850}
      .community-submit select,.community-submit textarea{width:100%;box-sizing:border-box;border:1px solid #d5dfed;border-radius:9px;padding:11px;background:#fbfcff;color:#263a58;font:inherit;font-size:12px}
      .community-submit button{justify-self:start;border:0;border-radius:9px;padding:11px 14px;background:#315fa8;color:white;font-size:11px;font-weight:850;cursor:pointer}
      .community-submit button:disabled{opacity:.6}
      .community-message{padding:10px;border-radius:9px;background:#eef5ff;color:#31517f}
    `}</style>
  </section>;
}
function Panel() {
  return <div className="panel-heading"><div className="panel-index">B1</div><div><span>Community intelligence</span><h2>Approved caller reports</h2><p>Community-powered signals with moderation and transparent limitations.</p></div></div>;
}
