"use client";
import { useEffect, useState } from "react";

const categories = [
  ["spam", "Spam / unwanted call"],
  ["not_spam", "Not spam / legitimate call"],
  ["suspected_fraud", "Suspected fraud"],
  ["telemarketing", "Telemarketing"],
  ["unwanted_calls", "Repeated unwanted calls"],
  ["suspicious_messages", "Suspicious messages"],
  ["business_listing", "Suggest a public business name"]
];
const labels = Object.fromEntries(categories);
const statusText = {
  reported_spam: "Community-reported spam",
  mostly_reported_legitimate: "Mostly reported as legitimate",
  mixed: "Mixed community feedback",
  not_rated: "Not yet rated by the community"
};

export default function CommunityIntelligence({ number }) {
  const [data, setData] = useState(null);
  const [category, setCategory] = useState("spam");
  const [details, setDetails] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [isPublicBusiness, setIsPublicBusiness] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!number) return;
    try {
      const response = await fetch("/api/community-reports?number=" + encodeURIComponent(number), { cache: "no-store" });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Report lookup unavailable.");
      setData(json);
    } catch (error) { setMessage(error.message); }
  }
  useEffect(() => { setData(null); setMessage(""); refresh(); }, [number]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/community-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number, category, details, businessName, isPublicBusiness })
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Could not submit contribution.");
      setMessage(json.message + " Reference #" + json.id + ".");
      setDetails(""); setBusinessName(""); setIsPublicBusiness(false);
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  return <section className="section community-panel">
    <div className="panel-heading"><div className="panel-index">B1</div><div><span>Community contributions</span><h2>Help improve caller information</h2><p>Share feedback or suggest a public business caller identity. All contributions are reviewed before appearing publicly.</p></div></div>
    <div className="status-card">
      <div><span className="status-label">COMMUNITY ASSESSMENT</span><strong>{data ? statusText[data.communityStatus] || statusText.not_rated : "Checking approved reports…"}</strong></div>
      <div className="vote-grid"><div><b>{data?.spamReports ?? "—"}</b><small>spam-related reports</small></div><div><b>{data?.notSpamReports ?? "—"}</b><small>not-spam reports</small></div><div><b>{data?.total ?? "—"}</b><small>total reports</small></div></div>
    </div>
    {data?.categories?.length ? <div className="community-categories">{data.categories.map(item =>
      <div className="community-row" key={item.category}><span>{labels[item.category] || item.category}</span><b>{item.count}</b><small>Latest: {new Date(item.latest).toLocaleDateString("en-IN")}</small></div>
    )}</div> : <p className="community-empty">{data ? "No approved community feedback has been recorded for this number." : "Approved community feedback will appear here."}</p>}
    {data?.businessSuggestions?.length > 0 && <div className="business-suggestions"><h3>Community-suggested business names</h3>{data.businessSuggestions.map((item,i)=><div className="business-row" key={item.name+i}><b>{item.name}</b><small>{item.suggestions} approved suggestion(s) · community-submitted, not independently verified</small></div>)}</div>}
    <div className="community-disclaimer">These labels describe approved community submissions, not a verified finding about a person. "Mostly reported as legitimate" is not a safety guarantee; "not yet rated" does not mean safe. A number can be spoofed.</div>
    <div className="community-submit">
      <h3>Contribute to this number</h3>
      <p>Spam and not-spam votes both help show balanced community feedback. You can also suggest a public business name.</p>
      <form onSubmit={submit}>
        <label>Contribution type<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {category === "business_listing" && <>
          <label>Public business or organisation name<input value={businessName} onChange={event => setBusinessName(event.target.value)} maxLength={160} required placeholder="e.g. Example Services Pvt Ltd"/></label>
          <label className="consent"><input type="checkbox" checked={isPublicBusiness} onChange={event => setIsPublicBusiness(event.target.checked)} required/> I confirm this is a publicly listed business/organisation contact number, not a private individual's number.</label>
        </>}
        <label>Optional context<textarea value={details} onChange={event => setDetails(event.target.value)} maxLength={500} rows={3} placeholder="Describe your call experience. Do not include private names, addresses, account details or sensitive information."/></label>
        <button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit for moderator review"}</button>
      </form>
      {message && <p className="community-message" role="status">{message}</p>}
    </div>
    <style jsx>{`
      .community-panel{border:1px solid #dfe8f5}
      .status-card{padding:15px;border:1px solid #e5ecf6;border-radius:13px;background:linear-gradient(135deg,#f6f9ff,#fff)}
      .status-label{display:block;color:#8191aa;font-size:9px;font-weight:900;letter-spacing:1.2px;margin-bottom:5px}
      .status-card strong{display:block;color:#274b80;font-size:15px}
      .vote-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:13px}
      .vote-grid div{padding:10px;border-radius:9px;background:#fff;border:1px solid #edf1f7}
      .vote-grid b{display:block;color:#315fa8;font-size:21px}
      .vote-grid small{display:block;color:#7f8da2;font-size:9px;margin-top:3px}
      .community-categories{margin-top:12px;border:1px solid #e8edf5;border-radius:11px;overflow:hidden}
      .community-row{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:11px 13px;border-bottom:1px solid #edf1f6}
      .community-row:last-child{border-bottom:0}.community-row span{font-size:12px;font-weight:800;color:#314866}
      .community-row b{grid-column:2;grid-row:1;color:#315fa8}.community-row small{font-size:10px;color:#8a97a9}
      .community-empty{font-size:12px;color:#7d8ba0;padding:8px 0}
      .business-suggestions{margin-top:13px;padding:13px;border:1px solid #dfe9f7;border-radius:11px;background:#f8fbff}
      .business-suggestions h3{margin:0 0 9px;font-size:12px;color:#2b4770}
      .business-row{padding:9px 0;border-top:1px solid #e8eef7}.business-row b,.business-row small{display:block}
      .business-row b{font-size:12px;color:#29476f}.business-row small{font-size:9px;color:#7b8ba2;margin-top:4px}
      .community-disclaimer{margin-top:12px;padding:12px;border-left:3px solid #e6ad48;border-radius:0 9px 9px 0;background:#fff9ed;color:#78591e;font-size:11px;line-height:1.6}
      .community-submit{margin-top:19px;padding-top:17px;border-top:1px solid #edf1f6}
      .community-submit h3{margin:0 0 5px;font-size:15px;color:#263a58}.community-submit p{font-size:11px;line-height:1.6;color:#8290a4}
      .community-submit form{display:grid;gap:10px}.community-submit label{display:grid;gap:6px;font-size:10px;color:#61738e;font-weight:850}
      .community-submit input:not([type=checkbox]),.community-submit select,.community-submit textarea{width:100%;box-sizing:border-box;border:1px solid #d5dfed;border-radius:9px;padding:11px;background:#fbfcff;color:#263a58;font:inherit;font-size:12px}
      .community-submit .consent{display:flex;align-items:flex-start;gap:8px;line-height:1.5}.community-submit .consent input{margin-top:2px}
      .community-submit button{justify-self:start;border:0;border-radius:9px;padding:11px 14px;background:#315fa8;color:white;font-size:11px;font-weight:850;cursor:pointer}
      .community-submit button:disabled{opacity:.6}.community-message{padding:10px;border-radius:9px;background:#eef5ff;color:#31517f}
    `}</style>
  </section>;
}
