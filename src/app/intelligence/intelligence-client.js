"use client";

import { useEffect, useMemo, useState } from "react";
import parsePhoneNumberFromString, { AsYouType, validatePhoneNumberLength } from "libphonenumber-js/max";
import ct from "countries-and-timezones";
import CommunityIntelligence from "./community-intelligence";

const TYPE_LABELS = {
  MOBILE: "Mobile",
  FIXED_LINE: "Fixed line",
  FIXED_LINE_OR_MOBILE: "Fixed line or mobile",
  TOLL_FREE: "Toll-free",
  PREMIUM_RATE: "Premium-rate",
  SHARED_COST: "Shared-cost",
  VOIP: "Internet / VoIP",
  PERSONAL_NUMBER: "Personal number",
  PAGER: "Pager",
  UAN: "Universal access",
  VOICEMAIL: "Voicemail"
};
const LENGTH_LABELS = {
  NOT_A_NUMBER: "Input is not a recognizable phone number",
  INVALID_COUNTRY: "Country calling code is not recognized",
  TOO_SHORT: "Shorter than the numbering plan permits",
  TOO_LONG: "Longer than the numbering plan permits",
  INVALID_LENGTH: "Length is not permitted by the numbering plan",
  IS_POSSIBLE: "Length is possible"
};

function Metric({ label, value, tone = "default" }) {
  return <div className={`metric metric-${tone}`}><span>{label}</span><strong>{value}</strong></div>;
}

function Detail({ label, value, copy = false }) {
  const [copied, setCopied] = useState(false);
  const shown = value === null || value === undefined || value === "" ? "Not available in local metadata" : String(value);
  async function copyValue() {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1300);
    } catch {}
  }
  return <div className="detail"><span>{label}</span><div><strong>{shown}</strong>{copy && value && <button className="mini-copy" type="button" onClick={copyValue}>{copied ? "Copied" : "Copy"}</button>}</div></div>;
}

function PanelHeading({ index, eyebrow, title, description }) {
  return <div className="panel-heading"><div className="panel-index">{index}</div><div><span>{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div></div>;
}

export default function IntelligenceClient() {
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("number");
    if (initial) setNumber(initial);
  }, []);

  const liveFormat = useMemo(() => {
    if (!number.trim()) return "";
    try { return new AsYouType("IN").input(number); } catch { return ""; }
  }, [number]);

  function analyze(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    const input = number.trim();
    if (!input) return setError("Enter an Indian phone number to begin analysis.");

    try {
      const parsed = parsePhoneNumberFromString(input, "IN");
      if (!parsed) {
        const reason = validatePhoneNumberLength(input, "IN");
        return setError(LENGTH_LABELS[reason] || "This input could not be parsed. Try a 10-digit Indian number or +91 followed by the number.");
      }
      if (parsed.country !== "IN") return setError("This analysis workspace currently accepts Indian (+91) numbering only.");

      const possible = parsed.isPossible();
      const valid = parsed.isValid();
      const lengthCode = validatePhoneNumberLength(input, "IN");
      const typeCode = parsed.getType() || null;
      const nationalDigits = String(parsed.nationalNumber || "");
      const country = ct.getCountry("IN");
      const timezones = (ct.getTimezonesForCountry("IN") || []).map((zone) => zone.name);
      const now = new Date();

      setResult({
        input,
        analysedAt: now.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
        countryName: country?.name || "India",
        countryCode: "IN",
        callingCode: "+91",
        possible,
        valid,
        lengthCode: lengthCode || (possible ? "IS_POSSIBLE" : "UNKNOWN"),
        lengthMessage: LENGTH_LABELS[lengthCode] || (possible ? "Length is possible" : "No definitive length result"),
        nationalDigits,
        nationalLength: nationalDigits.length,
        typeCode,
        type: TYPE_LABELS[typeCode] || (typeCode ? typeCode.replaceAll("_", " ").toLowerCase() : "Not classified by metadata"),
        international: parsed.formatInternational(),
        national: parsed.formatNational(),
        e164: parsed.number,
        rfc3966: parsed.getURI(),
        extension: parsed.ext || null,
        nonGeographic: parsed.isNonGeographic(),
        timezones,
        engine: "libphonenumber-js/max",
        engineMode: "Local browser-side metadata",
        externalLookup: "None"
      });
    } catch {
      setError("Analysis could not be completed. Check the input and try again.");
    }
  }

  async function copyReport() {
    if (!result) return;
    const rows = [
      ["Report", "HelpingHeart Caller — India Number Intelligence"],
      ...Object.entries(result).map(([key, value]) => [key, Array.isArray(value) ? value.join(", ") : value ?? "Not available"])
    ];
    try {
      await navigator.clipboard.writeText(rows.map(([k, v]) => `${k}: ${v}`).join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <main className="intel">
      <style jsx>{`
        *{box-sizing:border-box}
        .intel{min-height:100vh;padding:22px 15px 46px;background:#f3f6fc;color:#15233d;font-family:Arial,Helvetica,sans-serif}
        .wrap{max-width:1160px;margin:0 auto}
        .nav{height:54px;display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:18px}
        .brand{font-size:18px;font-weight:900;letter-spacing:-.5px;color:#163b78}.brand b{color:#db4b8c}
        .navlinks{display:flex;gap:19px;flex-wrap:wrap}.navlinks a{font-size:12px;font-weight:800;color:#60718e;text-decoration:none}
        .hero{position:relative;overflow:hidden;padding:clamp(25px,5vw,48px);border-radius:25px;background:linear-gradient(116deg,#0c2148 0%,#173f7d 52%,#564caa 100%);color:white;box-shadow:0 20px 50px #142d5a26}
        .hero:before{content:"";position:absolute;width:330px;height:330px;border:1px solid #ffffff20;border-radius:50%;right:-95px;top:-175px;box-shadow:0 0 0 35px #ffffff08,0 0 0 75px #ffffff06}
        .hero-top{position:relative;display:flex;align-items:center;gap:8px;color:#c7d9ff;font-size:10px;font-weight:900;letter-spacing:1.8px;text-transform:uppercase}
        .live-dot{width:7px;height:7px;border-radius:50%;background:#67e8b1;box-shadow:0 0 0 4px #67e8b126}
        .hero h1{position:relative;margin:14px 0 9px;font-size:clamp(29px,5vw,46px);letter-spacing:-1.6px;line-height:1.08}
        .hero p{position:relative;max-width:680px;margin:0;color:#d9e5fb;font-size:14px;line-height:1.75}
        .hero-meta{position:relative;display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}
        .hero-chip{padding:8px 11px;border:1px solid #ffffff35;border-radius:999px;background:#ffffff0d;color:#edf4ff;font-size:10px;font-weight:850;letter-spacing:.4px}
        .workspace{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:15px;margin-top:16px;align-items:stretch}
        .surface{background:white;border:1px solid #e3eaf4;border-radius:19px;box-shadow:0 8px 26px #1b31500a}
        .input-panel{padding:22px}
        .eyebrow{font-size:10px;color:#6480aa;font-weight:900;letter-spacing:1.4px;text-transform:uppercase}
        .input-panel h2{margin:6px 0 7px;font-size:21px;letter-spacing:-.5px}
        .subcopy{margin:0;color:#77859a;font-size:12px;line-height:1.6}
        .formrow{display:grid;grid-template-columns:minmax(0,1fr) 145px;gap:11px;margin-top:18px}
        label{display:block;margin-bottom:7px;color:#52647f;font-size:11px;font-weight:850}
        input{width:100%;height:51px;border:1px solid #cdd8e8;border-radius:11px;padding:0 14px;font-size:17px;color:#1c2c47;background:#fbfcff;outline:none}
        input:focus{border-color:#507ed1;box-shadow:0 0 0 3px #dce8ff}
        .live{min-height:16px;margin-top:7px;color:#4169a7;font-size:11px;font-weight:750}
        .region{height:51px;display:flex;align-items:center;gap:8px;padding:0 12px;border:1px solid #e1e8f2;border-radius:11px;background:#f7f9fd;color:#294a7b;font-size:12px;font-weight:850}
        .region span{font-size:20px}
        .run{height:47px;margin-top:13px;padding:0 19px;border:0;border-radius:11px;background:linear-gradient(100deg,#285db1,#5b55b4);color:white;font-weight:900;font-size:12px;cursor:pointer;box-shadow:0 7px 16px #315eb02c}
        .run:hover{filter:brightness(1.06)}
        .error{margin-top:13px;padding:11px 13px;border:1px solid #ffd4d4;border-radius:10px;background:#fff2f2;color:#a02c35;font-size:12px}
        .sideinfo{padding:20px;background:linear-gradient(155deg,#fff,#f7f9ff)}
        .sideinfo h3{margin:7px 0 12px;font-size:16px}
        .sideitem{padding:11px 0;border-top:1px solid #e9eef5}
        .sideitem strong{display:block;font-size:12px;color:#314a70}
        .sideitem span{display:block;margin-top:4px;font-size:11px;line-height:1.5;color:#7a8799}
        .result{margin-top:16px}
        .result-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:19px 21px;border-bottom:1px solid #edf0f6}
        .result-head h2{margin:4px 0 0;font-size:19px;letter-spacing:-.4px}
        .report-id{font-size:10px;color:#8a97a9;font-weight:800}
        .assessment{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;padding:15px 20px}
        .metric{min-width:0;padding:14px;border:1px solid #e8edf5;border-radius:13px;background:#f9fbfe}
        .metric span{display:block;color:#78869b;font-size:10px;font-weight:850;text-transform:uppercase;letter-spacing:.6px}
        .metric strong{display:block;margin-top:8px;font-size:17px;overflow-wrap:anywhere;color:#253b5e}
        .metric-good{background:#f0fbf5;border-color:#d8f1e2}.metric-good strong{color:#177044}
        .metric-warn{background:#fff8ed;border-color:#f6e8ca}.metric-warn strong{color:#94600c}
        .section{margin-top:14px;padding:20px}
        .panel-heading{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}
        .panel-index{width:30px;height:30px;flex:0 0 30px;display:grid;place-items:center;border-radius:9px;background:#edf3ff;color:#315fa8;font-size:11px;font-weight:950}
        .panel-heading span{font-size:9px;color:#7d91b0;font-weight:900;letter-spacing:1.3px;text-transform:uppercase}
        .panel-heading h2{margin:3px 0 4px;font-size:17px;letter-spacing:-.35px}
        .panel-heading p{margin:0;color:#8290a4;font-size:11px;line-height:1.5}
        .details{display:grid;grid-template-columns:1fr 1fr;gap:9px}
        .detail{min-width:0;padding:12px 13px;border:1px solid #e9eef5;border-radius:11px;background:#fbfcfe}
        .detail>span{display:block;margin-bottom:7px;color:#7d8ba0;font-size:9px;font-weight:900;letter-spacing:.7px;text-transform:uppercase}
        .detail>div{display:flex;align-items:center;justify-content:space-between;gap:8px}
        .detail strong{font-size:12px;line-height:1.45;color:#263a58;overflow-wrap:anywhere}
        .mini-copy{flex:0 0 auto;border:1px solid #dce5f2;border-radius:7px;padding:5px 7px;background:white;color:#4168a3;font-size:9px;font-weight:850}
        .zones{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
        .zone{padding:7px 10px;border:1px solid #e0e8f4;border-radius:999px;background:#f6f9ff;color:#45628e;font-size:10px;font-weight:750}
        .callout{margin-top:13px;padding:12px 14px;border-left:3px solid #e6ad48;border-radius:0 9px 9px 0;background:#fff9ed;color:#78591e;font-size:11px;line-height:1.65}
        .source-note{margin-top:11px;color:#8591a3;font-size:10px;line-height:1.6}
        .actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}
        .action{padding:10px 13px;border:1px solid #dce5f2;border-radius:9px;background:#fff;color:#355e9d;font-size:11px;font-weight:850;cursor:pointer}
        .footer{padding:24px 8px 0;text-align:center;color:#8b97a8;font-size:10px}
        @media(max-width:760px){.workspace{grid-template-columns:1fr}.assessment{grid-template-columns:1fr 1fr 1fr}}
        @media(max-width:540px){.intel{padding:12px 10px 30px}.nav{height:auto;align-items:flex-start;padding:7px 2px}.navlinks{gap:10px}.navlinks a{font-size:10px}.hero{border-radius:18px;padding:25px 20px}.formrow,.details{grid-template-columns:1fr}.assessment{grid-template-columns:1fr}.input-panel,.sideinfo,.section{padding:16px}.result-head{padding:16px}.metric strong{font-size:15px}}
        @media print{.intel{background:white;padding:0}.nav,.workspace,.actions,.footer{display:none!important}.surface{box-shadow:none;break-inside:avoid}.section{break-inside:avoid}.result{display:block!important}}
      `}</style>

      <div className="wrap">
        <header className="nav">
          <div className="brand"><b>♥</b> HelpingHeart Caller</div>
          <nav className="navlinks"><a href="/">Overview</a><a href="/safety">Safety Centre</a><a href="/admin/reports">Admin</a></nav>
        </header>

        <section className="hero">
          <div className="hero-top"><i className="live-dot"/> India numbering intelligence · Free engine</div>
          <h1>Technical Number<br/>Intelligence</h1>
          <p>A detailed technical assessment of Indian telephone-number structure, numbering-plan validity and standardized formats. Powered by locally bundled metadata—not a paid lookup service.</p>
          <div className="hero-meta"><span className="hero-chip">INDIA · +91</span><span className="hero-chip">LIBPHONENUMBER / MAX</span><span className="hero-chip">NO API KEY REQUIRED</span><span className="hero-chip">BROWSER-SIDE ANALYSIS</span></div>
        </section>

        <div className="workspace">
          <section className="surface input-panel">
            <div className="eyebrow">Analysis console / 01</div>
            <h2>Start a number assessment</h2>
            <p className="subcopy">Enter a national-format Indian number or include +91. The value is processed locally by the browser's numbering metadata.</p>
            <form onSubmit={analyze}>
              <div className="formrow">
                <div><label htmlFor="phone-number">TELEPHONE NUMBER</label><input id="phone-number" value={number} onChange={(e) => { setNumber(e.target.value); setError(""); }} placeholder="98765 43210" autoComplete="off" inputMode="tel"/><div className="live">{liveFormat ? "Live format: " + liveFormat : "Example: 9876543210 or +91 98765 43210"}</div></div>
                <div><label>NUMBERING REGION</label><div className="region"><span>🇮🇳</span> India · +91</div></div>
              </div>
              <button className="run" type="submit">Run full technical analysis →</button>
            </form>
            {error && <div className="error" role="alert">{error}</div>}
          </section>
          <aside className="surface sideinfo">
            <div className="eyebrow">Engine information</div>
            <h3>Local metadata analysis</h3>
            <div className="sideitem"><strong>Numbering library</strong><span>libphonenumber-js with max metadata</span></div>
            <div className="sideitem"><strong>Country scope</strong><span>India only · international inputs accepted when +91</span></div>
            <div className="sideitem"><strong>Network requests</strong><span>No external phone lookup request is made</span></div>
            <div className="sideitem"><strong>Privacy approach</strong><span>Number stays in the current browser analysis flow</span></div>
          </aside>
        </div>

        {result && <>
          <section className="surface result">
            <div className="result-head"><div><div className="eyebrow">Assessment output / 02</div><h2>Number analysis report</h2></div><span className="report-id">HH-IN · {result.countryCode}</span></div>
            <div className="assessment">
              <Metric label="Strict pattern check" value={result.valid ? "VALID" : "NOT VALID"} tone={result.valid ? "good" : "warn"}/>
              <Metric label="Possible length" value={result.possible ? "POSSIBLE" : "NOT POSSIBLE"} tone={result.possible ? "good" : "warn"}/>
              <Metric label="Number type" value={result.type}/>
            </div>
            <div className="section">
              <PanelHeading index="A1" eyebrow="Core assessment" title="Numbering-plan evaluation" description="Separate checks from the local numbering metadata. These are not live network checks."/>
              <div className="details">
                <Detail label="Numbering region" value={result.countryName + " (" + result.countryCode + ")"}/>
                <Detail label="Country calling code" value={result.callingCode}/>
                <Detail label="Number type code" value={result.typeCode}/>
                <Detail label="Human-readable type" value={result.type}/>
                <Detail label="National significant number length" value={result.nationalLength + " digits"}/>
                <Detail label="Length validation result" value={result.lengthMessage}/>
                <Detail label="Length validation code" value={result.lengthCode}/>
                <Detail label="Numbering category" value={result.nonGeographic ? "Non-geographic" : "Geographic / national numbering context"}/>
              </div>
            </div>
            <div className="section">
              <PanelHeading index="A2" eyebrow="Standard representations" title="Number-format intelligence" description="Canonical and display formats generated from the parsed number."/>
              <div className="details">
                <Detail label="International format" value={result.international} copy/>
                <Detail label="National format" value={result.national} copy/>
                <Detail label="E.164 canonical format" value={result.e164} copy/>
                <Detail label="RFC 3966 telephone URI" value={result.rfc3966} copy/>
                <Detail label="National significant digits" value={result.nationalDigits} copy/>
                <Detail label="Extension" value={result.extension}/>
              </div>
            </div>
            <div className="section">
              <PanelHeading index="A3" eyebrow="Regional context" title="India reference profile" description="Country-level metadata only. It does not identify the phone or person's physical location."/>
              <div className="details">
                <Detail label="ISO 3166-1 alpha-2" value="IN"/>
                <Detail label="International dialling prefix" value="+91"/>
                <Detail label="Country reference time zones" value={result.timezones.join(", ")}/>
                <Detail label="Analysis timestamp" value={result.analysedAt}/>
              </div>
              <div className="zones">{result.timezones.map((zone) => <span className="zone" key={zone}>{zone}</span>)}</div>
            </div>
            <div className="section">
              <PanelHeading index="A4" eyebrow="Carrier intelligence" title="Operator and live-network status" description="No carrier lookup API or authoritative live operator source is connected in this free-only phase."/>
              <div className="details">
                <Detail label="Current operator" value="Not available from local numbering metadata"/>
                <Detail label="SIM active / reachable" value="Not checked"/>
                <Detail label="Subscriber identity" value="Not collected or provided"/>
                <Detail label="Live geographic location" value="Not collected or provided"/>
              </div>
              <div className="callout">Mobile number portability means a number can be retained after changing telecom operators. Prefix-based carrier guesses are deliberately excluded because they can be wrong.</div>
            </div>
            <div className="section">
              <PanelHeading index="A5" eyebrow="Provenance and limitations" title="Analysis confidence and source" description="Understand exactly what the software checked and what remains unknown."/>
              <div className="details">
                <Detail label="Analysis engine" value={result.engine}/>
                <Detail label="Metadata package" value="Max metadata bundle"/>
                <Detail label="Execution mode" value={result.engineMode}/>
                <Detail label="External lookup" value={result.externalLookup}/>
                <Detail label="Report generated" value={result.analysedAt}/>
                <Detail label="Data interpretation" value="Numbering-plan metadata, not carrier network telemetry"/>
              </div>
              <div className="callout">A valid result only means the number matches the library's current numbering metadata. It does not prove assignment, activation, reachability, ownership, safety or identity. Metadata can lag behind official numbering-plan changes.</div>
              <div className="actions"><button className="action" type="button" onClick={copyReport}>{copied ? "Report copied" : "Copy complete report"}</button><button className="action" type="button" onClick={() => window.print()}>Print / Save as PDF</button></div>
              <p className="source-note">Technical engine: libphonenumber-js · max metadata. Country context: countries-and-timezones. No paid service, external phone lookup or subscriber database is queried.</p>
            </div>
            <CommunityIntelligence number={result.e164} />
          </section>
        </>}

        <div className="footer">© 2026 HelpingHeart Caller — Created by Swarnabh</div>
      </div>
    </main>
  );
}
