"use client";

import { useMemo, useState } from "react";
import parsePhoneNumberFromString, { AsYouType, validatePhoneNumberLength } from "libphonenumber-js/max";
import ct from "countries-and-timezones";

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


function ResultRow({ label, value }) {
  return (
    <div className="result-row">
      <span>{label}</span>
      <strong>{value || "Not available"}</strong>
    </div>
  );
}

export default function IntelligenceClient() {
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const liveFormat = useMemo(() => {
    if (!number.trim()) return "";
    try { return new AsYouType("IN").input(number); } catch { return ""; }
  }, [number]);

  function analyze(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    const input = number.trim();
    if (!input) {
      setError("Enter a phone number to analyse.");
      return;
    }

    try {
      const parsed = parsePhoneNumberFromString(input, "IN");
      if (!parsed) {
        setError("We couldn't parse this number. Try including its country calling code, such as +91.");
        return;
      }

      if (parsed.country !== "IN") {
        setError("This version is focused on Indian (+91) numbers. Please enter an Indian number.");
        return;
      }

      const possible = parsed.isPossible();
      const valid = parsed.isValid();
      const lengthReason = validatePhoneNumberLength(input, "IN");
      const nationalNumber = String(parsed.nationalNumber || "");
      const countryCode = parsed.country || null;
      const country = countryCode ? ct.getCountry(countryCode) : null;
      const timezones = countryCode ? (ct.getTimezonesForCountry(countryCode) || []) : [];
      let type = null;
      try { type = parsed.getType() || null; } catch { type = null; }

      setResult({
        possible,
        valid,
        countryCode,
        countryName: country?.name || (parsed.isNonGeographic() ? "Non-geographic numbering plan" : null),
        callingCode: parsed.countryCallingCode ? "+" + parsed.countryCallingCode : null,
        e164: parsed.number,
        international: parsed.formatInternational(),
        national: parsed.formatNational(),
        type: TYPE_LABELS[type] || (type ? type.replaceAll("_", " ").toLowerCase() : null),
        timezones: timezones.map((zone) => zone.name),
        nonGeographic: parsed.isNonGeographic(),
        nationalNumber,
        nationalNumberLength: nationalNumber.length,
        extension: parsed.ext || null,
        rfc3966: parsed.getURI(),
        lengthReason: lengthReason || (possible ? "IS_POSSIBLE" : "UNKNOWN")
      });
    } catch {
      setError("The number could not be analysed. Check the format and try again.");
    }
  }

  return (
    <main className="intel-shell">
      <style jsx>{`
        * { box-sizing: border-box; }
        .intel-shell { min-height:100vh; padding:28px 16px 48px; background:linear-gradient(145deg,#eff6ff,#f8f7ff 55%,#fff); color:#17233c; }
        .container { max-width:980px; margin:0 auto; }
        .topline { display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:24px; }
        .brand { font-weight:800; font-size:19px; color:#173c78; }
        a { color:#2458ad; text-decoration:none; font-weight:700; }
        .intro { padding:28px; border-radius:22px; color:white; background:linear-gradient(120deg,#183f80,#5364b7); box-shadow:0 14px 36px #1e3a8a22; }
        .intro h1 { margin:0 0 10px; font-size:clamp(26px,5vw,38px); }
        .intro p { margin:0; line-height:1.65; color:#e5edff; max-width:720px; }
        .panel { background:white; border:1px solid #e3eaf5; border-radius:18px; padding:22px; margin-top:18px; box-shadow:0 8px 28px #14213d0c; }
        .panel h2 { margin:0 0 16px; font-size:20px; }
        .form-grid { display:grid; grid-template-columns:minmax(0,1fr) 220px; gap:14px; }
        label { display:block; font-size:13px; font-weight:700; color:#52627a; margin-bottom:7px; }
        input, select { width:100%; min-height:48px; border:1px solid #cbd6e6; border-radius:11px; padding:10px 12px; background:#fff; color:#17233c; font-size:16px; }
        input:focus, select:focus { outline:3px solid #b9d2ff; border-color:#477bd0; }
        button { margin-top:16px; border:0; border-radius:11px; padding:13px 20px; background:#2458ad; color:white; font-weight:800; font-size:15px; cursor:pointer; }
        button:hover { background:#19458f; }
        .error { margin-top:14px; color:#a32727; background:#fff1f1; border:1px solid #ffd4d4; padding:12px; border-radius:10px; }
        .status { padding:13px 14px; border-radius:12px; margin-bottom:14px; font-weight:800; }
        .good { background:#e9f8ef; color:#17643b; }
        .warn { background:#fff5e5; color:#8a5200; }
        .result-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .result-row { padding:13px; background:#f7f9fd; border:1px solid #e8edf5; border-radius:11px; display:flex; flex-direction:column; gap:6px; min-width:0; }
        .result-row span { font-size:12px; color:#63728a; }
        .result-row strong { font-size:14px; overflow-wrap:anywhere; }
        .subhead { margin:22px 0 10px; font-size:15px; }
        .zone-list { display:flex; flex-wrap:wrap; gap:8px; }
        .zone { border:1px solid #dce6f5; background:#f5f8ff; border-radius:999px; padding:7px 11px; font-size:12px; color:#34527f; }
        .notice { color:#64748b; font-size:13px; line-height:1.6; margin:14px 0 0; }
        .footer { text-align:center; color:#718096; font-size:12px; margin-top:24px; }
        @media(max-width:650px) { .form-grid,.result-grid { grid-template-columns:1fr; } .intro,.panel { padding:20px; } }
      `}</style>

      <div className="container">
        <div className="topline">
          <div className="brand">♥ HelpingHeart Caller</div>
          <nav><a href="/">Home</a>　<a href="/safety">Community Safety</a>　<a href="/admin/reports">Admin</a></nav>
        </div>

        <section className="intro">
          <h1>Number Intelligence</h1>
          <p>Understand a phone number's numbering-plan details using local, free metadata. Analysis happens in this browser; the number is not submitted to a lookup server.</p>
        </section>

        <section className="panel">
          <h2>Analyse a phone number</h2>
          <form onSubmit={analyze}>
            <div className="form-grid">
              <div>
                <label htmlFor="phone-number">Indian phone number</label>
                <input id="phone-number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. 9876543210 or +91 98765 43210" autoComplete="off" inputMode="tel" />
                {liveFormat && <p className="notice">Live formatting: {liveFormat}</p>}
              </div>
              <div>
                <label>Numbering region</label>
                <div className="result-row"><strong>🇮🇳 India (+91)</strong><span>India-only analysis</span></div>
              </div>
            </div>
            <button type="submit">Analyse number</button>
          </form>
          {error && <div className="error" role="alert">{error}</div>}
        </section>

        {result && (
          <section className="panel" aria-live="polite">
            <h2>Analysis results</h2>
            <div className={result.valid ? "status good" : result.possible ? "status warn" : "status warn"}>
              {result.valid ? "Valid numbering format according to current metadata" : result.possible ? "Possible length, but not confirmed by current numbering metadata" : "Number does not match current numbering-plan rules"}
            </div>
            <div className="result-grid">
              <ResultRow label="Country / numbering region" value={result.countryName} />
              <ResultRow label="Country calling code" value={result.callingCode} />
              <ResultRow label="International format" value={result.international} />
              <ResultRow label="National format" value={result.national} />
              <ResultRow label="E.164 format" value={result.e164} />
              <ResultRow label="Number type hint" value={result.type} />
              <ResultRow label="National number length" value={result.nationalNumberLength ? result.nationalNumberLength + " digits" : null} />
              <ResultRow label="National significant number" value={result.nationalNumber} />
              <ResultRow label="Extension" value={result.extension} />
              <ResultRow label="RFC 3966 telephone URI" value={result.rfc3966} />
              <ResultRow label="Length validation detail" value={result.lengthReason} />
            </div>

            <h3 className="subhead">Carrier intelligence — Phase B</h3>
            <div className="status warn">Current carrier: Not reliably identifiable from this number alone</div>
            <p className="notice">This version does not guess an operator from number prefixes. Number portability can let a person keep the same number after changing providers, and no verified free live carrier source is configured.</p>

            <h3 className="subhead">Country time-zone reference</h3>
            {result.timezones.length > 0 ? (
              <div className="zone-list">{result.timezones.map((zone) => <span className="zone" key={zone}>{zone}</span>)}</div>
            ) : <p className="notice">No country time-zone list is available for this numbering plan.</p>}
            <p className="notice">These are the time zones used in the identified country, not the caller's actual location or current time zone. A phone number cannot reveal where its owner is now.</p>
          </section>
        )}

        <section className="panel">
          <h2>What this tool can and cannot establish</h2>
          <div className="result-grid">
            <ResultRow label="Can estimate" value="Number format, numbering region, calling code, type hint and country time zones" />
            <ResultRow label="Cannot establish" value="Whether the number is active, who owns it, current carrier after portability, or anyone's live location" />
          </div>
          <p className="notice">A valid format does not prove that a number is assigned, reachable, safe, or used by the person you expect. Number metadata can also change as national plans are updated.</p>
        </section>

        <div className="footer">© 2026 HelpingHeart Caller — Created by Swarnabh</div>
      </div>
    </main>
  );
}
