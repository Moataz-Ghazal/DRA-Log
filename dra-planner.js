// Planner tab of the DRA Trial Log: DRA stock, operating plan and expected shipments.
// mountDraPlanner(element, host) draws it inside the element (own styles, shadow root) and returns a function that removes it.
// host.use('db') and host.use('downloads') give it storage and file saving.
window.mountDraPlanner=(el,host)=>{
const root=el.shadowRoot||el.attachShadow({mode:'open'});
root.innerHTML=`<style>
/* Planner tab of the DRA Trial Log; colours follow the log */
:host{--bg:light-dark(#eef1f2,#0f1618);--sf:light-dark(#fff,#182124);--sf2:light-dark(#f4f6f7,#202b2f);--sf3:light-dark(#e6eaeb,#2b383d);--bd:light-dark(#dde2e4,#2d3a3f);
--ink:light-dark(#12171a,#e9eff1);--ink2:light-dark(#454e54,#b9c5ca);--mut:light-dark(#667076,#93a1a7);--acc:light-dark(#0d5a73,#5fb6d3);--accbg:light-dark(#0d5a73,#12627d);
--l1:light-dark(#0d5a73,#5fb6d3);--l2:light-dark(#a8571c,#e0935a);--good:light-dark(#0a7d0a,#5cc46a);--warn:light-dark(#8f6200,#e5b045);--crit:light-dark(#c93434,#ff7f7a);--gb:light-dark(#e3f4e3,#183420);--wb:light-dark(#fdf1d6,#3a2e12);--cb:light-dark(#fbe4e4,#431f1f)}
*{box-sizing:border-box;min-width:0}
:host{display:block;color:var(--ink);font:14px/1.5 'Hanken Grotesk','Segoe UI',system-ui,sans-serif}
main{max-width:1640px;margin:0 auto;padding:18px 24px 48px;display:grid;gap:16px}
button,input,select{font:inherit;color:inherit}
button{cursor:pointer;background:var(--sf);border:1px solid var(--bd);border-radius:8px;padding:7px 12px;min-height:36px;color:var(--ink2)}
.btn{position:relative;display:inline-flex;align-items:center;cursor:pointer;background:var(--sf);border:1px solid var(--bd);border-radius:8px;padding:7px 12px;min-height:36px;color:var(--ink2);overflow:hidden}.btn:hover{background:var(--sf2);color:var(--ink)}.btn:focus-within{outline:2px solid var(--acc);outline-offset:1px}.btn input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%;font-size:0}
button:hover{background:var(--sf2);color:var(--ink)}button:disabled{opacity:.4;cursor:default}
button.pri{background:var(--accbg);border-color:var(--accbg);color:#fff;font-weight:500}
input,select{width:100%;background:var(--sf);border:1px solid var(--bd);border-radius:6px;padding:5px 7px;min-height:34px;font-variant-numeric:tabular-nums}
input:focus-visible,select:focus-visible,button:focus-visible,summary:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.card{background:var(--sf);border:1px solid var(--bd);border-radius:12px;padding:16px 18px}
.hd{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-bottom:12px}
h2{font-size:15px;font-weight:600;margin:0}.note{color:var(--mut);font-size:13px}.sp{margin-left:auto}
.g2{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:16px}
.scroll{overflow:auto;border:1px solid var(--bd);border-radius:8px}
table{border-collapse:collapse;width:100%;font-size:13px;font-variant-numeric:tabular-nums}
th,td{padding:7px 9px;border-bottom:1px solid var(--bd);text-align:right;white-space:nowrap}
tbody tr:last-child td{border-bottom:0}th{background:var(--sf2);color:var(--ink2);font-weight:600}
.l{text-align:left}.tot td{font-weight:600;background:var(--sf2)}.neg{color:var(--crit)}.wn{color:var(--warn)}.mut{color:var(--mut)}
@media(max-width:900px){.g2{grid-template-columns:minmax(0,1fr)}main{padding:14px 14px 40px}}
@media(max-width:600px){input,select{font-size:16px}button,.btn{min-height:44px}}
@media(pointer:coarse){input,select{font-size:16px}}
canvas{max-width:100%}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
/* inside the log */
:host{--bg:light-dark(#fff,#121417);--sf:light-dark(#fff,#1b1e22);--sf2:light-dark(#f3f3f0,#24282d);--sf3:light-dark(#e6e6e2,#30353b);--bd:light-dark(#d8d8d4,#30353b);--ink:light-dark(#15181c,#eceef0);--mut:light-dark(#5d6670,#9aa3ad);--acc:light-dark(#0a7ea8,#41b6e6);--accbg:light-dark(#0f3d56,#14506f);--l1:light-dark(#0a6f95,#41b6e6);--l2:light-dark(#b8581a,#f3a35f)}
h1{font-size:22px!important;font-weight:800!important}h2,.kpis b{font-weight:700!important}button,.btn{font-weight:600}button.pri{background:#ffd400;border-color:#ffd400;color:#15181c;font-weight:700}
.logo{display:none}header{border:0!important;background:none!important}header>div{max-width:none!important;padding:0 0 4px!important}main{max-width:none;padding:12px 0 8px}
</style><div id="pl">
<style>
header{background:var(--sf);border-bottom:1px solid var(--bd)}
header>div{max-width:1640px;margin:0 auto;padding:12px 24px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px}
.logo{background:var(--accbg);color:#fff;border-radius:8px;padding:8px 10px;font-weight:600;letter-spacing:.1em;font-size:13px}
h1{font-size:19px;line-height:1.2;font-weight:600;margin:0}
header .btns{display:flex;flex-wrap:wrap;gap:8px;margin-left:auto;align-items:center}
.kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.kpis div{background:var(--sf);border:1px solid var(--bd);border-radius:12px;padding:12px 14px}
.kpis span{color:var(--mut);font-size:13px;display:block}.kpis b{display:block;font-size:21px;font-weight:600;line-height:1.3;margin:2px 0}
.kpis small{font-size:13px;color:var(--ink2);display:block;line-height:1.4}
.al{display:grid;gap:6px}.al p{margin:0;padding:8px 12px;border-radius:8px;display:flex;gap:10px;align-items:baseline}
.al b{font-size:13px;flex:none;width:4.6em}.al .ok{background:var(--gb)}.al .warn{background:var(--wb)}.al .crit{background:var(--cb)}
.al .ok b{color:var(--good)}.al .warn b{color:var(--warn)}.al .crit b{color:var(--crit)}
#ex{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;background:var(--wb);border-radius:10px;padding:10px 14px}[hidden]{display:none!important}
@media(max-width:1150px){.kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:600px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.kpis b{font-size:18px}header>div{padding:12px 14px}header .btns{margin-left:0}}
</style>
<header><div>
  <span class="logo">SUMED</span>
  <div><h1>DRA inventory planner</h1><span class="note">LP100 stock against the operating plan and expected shipments</span></div>
  <div class="btns"><span class="note" id="stat" role="status">Loading saved plan…</span>
    <button id="undo" disabled>Undo</button><label class="btn">Import Excel<input type="file" id="file" accept=".xlsx,.xlsm" aria-label="Import Excel workbook"></label><button id="exp" class="pri">Export Excel</button></div>
</div></header>
<main id="main">
<div id="ex" hidden><button id="exClear"></button><button id="exKeep"></button></div>
<div id="conf" class="al" style="position:sticky;top:8px;z-index:5" hidden><p class="warn"><span>Another saved version of this plan exists.</span><button id="cfLoad">Load it</button><button id="cfMine">Keep what is on screen</button></p></div>
<section class="kpis" id="kpis" aria-label="Key figures"></section>
<section class="al" id="al" aria-label="Alerts"></section>

<style>
#tPlan th,#tPlan td{padding:5px 3px}#tPlan td:first-child,#tPlan th:first-child{padding-left:8px}#tPlan input,#tPlan select{padding-inline:5px}#tPlan .grp{text-align:center;border-left:1px solid var(--bd)}#tPlan .b{border-left:1px solid var(--bd)}
#tPlan input,#tPlan select{min-width:52px}#tPlan .b input{min-width:66px}#tPlan .d input{min-width:118px}#tPlan .n input{min-width:92px}#tPlan .c{padding-right:9px;font-weight:600}#tPlan .c small{display:block;font-size:11px;font-weight:400;line-height:1.2;color:var(--mut)}#tPlan .u input{min-width:62px}#tPlan .x{padding:2px 7px}
.mv{display:flex;gap:4px;align-items:center}.mv span{display:grid;flex:none}.mv button{padding:0;width:24px;min-height:17px;height:17px;font-size:9px;line-height:1;border-radius:5px 5px 0 0}.mv button+button{border-radius:0 0 5px 5px;border-top:0}@media(pointer:coarse){.mv span{display:flex;gap:4px}.mv button,.mv button+button{width:38px;height:40px;font-size:13px;border-radius:6px;border:1px solid var(--bd)}}
input.ov{border-color:var(--l2);background:var(--wb);font-weight:600}
.x{padding:2px 9px;min-height:34px}.hint{margin:10px 0 0;color:var(--mut);font-size:13px;max-width:115ch}
</style>
<section class="card">
  <div class="hd"><h2>Operating plan and DRA consumption</h2><span class="note">flow in m³/h, dose in ppm by volume, use in US gal/day</span><button id="addP" class="sp">+ Add period</button></div>
  <div class="scroll"><table id="tPlan"></table></div>
  <p class="hint">DRA use = flow × (Ain Sukhna ppm + Dahshour ppm) × running hours; AS is Ain Sukhna, DH is Dahshour. Type in a “Use” cell to enter the consumption yourself; it turns amber and replaces the calculated figure. Clear it to go back. The running case is the Line 1 and Line 2 flows added together, with the same rate in thousand barrels per day (KBBLD) under it. A new period starts with the flows and doses of the last one. The ▲ ▼ buttons change the order of the rows; each row keeps its own dates. You can paste rows from Excel into any cell.</p>
</section>

<section class="g2">
  <div class="card"><div class="hd"><h2>Expected shipments</h2><span class="note">quantity in US gal</span><button id="gAll" class="sp" title="Replaces every Expected row with a schedule worked out from the operating plan">Generate from plan</button><button id="gAdd" title="Keeps your rows and adds the suggested POs">Add missing shipments</button><button id="addS">+ Add shipment</button></div>
    <div class="scroll"><table id="tShip"></table></div>
    <p class="hint"><b>Generate from plan</b> replaces all Expected rows with the shipments your plan needs, with quantities, arrivals and PO dates. <b>Add missing shipments</b> keeps your rows and adds only what is short. If you enter an arrival without a PO date, the latest date to raise the PO is shown under it. Changing the PO date sets the arrival to PO date + lead time (the first row uses the first-PO lead time); you can still type another arrival afterwards. <b>Goes to</b> sets which station gets the shipment in the Inventory tab; “Both, by use” shares it in the ratio of planned use. Delivered shipments that arrived on or before the count date are taken as already in the counted stock. Overdue expected shipments are assumed to arrive today.</p></div>
  <div class="card"><div class="hd"><h2>Inventory settings</h2></div><div class="form" id="form"></div></div>
</section>
<style>
#tShip td{padding:5px}#tShip .d input{min-width:128px}#tShip input{min-width:88px}#tShip select{min-width:104px}#tShip .g select{min-width:118px}
.form{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:7px 12px;align-items:center}.form label{color:var(--ink2)}
#tShip small{display:block;font-size:13px;padding-left:4px}.cb{position:relative;height:320px}.lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--ink2);margin-bottom:8px}.lg i{display:inline-block;width:18px;height:0;border-top:3px solid;margin-right:6px;vertical-align:4px}.lg i.da{border-top-style:dashed;border-top-width:2px}.lg i.dot{width:10px;height:10px;border:0;border-radius:50%;vertical-align:-1px}.lg i.sq{height:10px;border:0;width:10px;border-radius:2px;vertical-align:-1px}
</style>
<section class="card"><div class="hd"><h2>Projected DRA stock</h2><span class="note">US gal at the end of each day</span></div>
  <div class="lg"><span><i style="color:var(--l1)"></i>Listed shipments only</span><span><i class="da" style="color:var(--good)"></i>With suggested POs</span><span><i class="da" style="color:var(--crit)"></i>Safety stock</span><span><i class="da" style="color:var(--mut)"></i>Storage capacity</span><span><i class="dot" style="background:var(--l1)"></i>Shipment arrives</span><span><i class="dot" style="background:var(--good)"></i>Suggested PO arrives</span></div>
  <div class="cb"><canvas id="cStock" role="img" aria-label="Projected DRA stock by day"></canvas></div></section>
<section class="card"><div class="hd"><h2>Daily DRA use by line</h2><span class="note">US gal per day</span></div>
  <div class="lg"><span><i class="sq" style="background:var(--l1)"></i>Line 1</span><span><i class="sq" style="background:var(--l2)"></i>Line 2</span></div>
  <div class="cb" style="height:220px"><canvas id="cUse" role="img" aria-label="Daily DRA use by line"></canvas></div></section>
<section class="card"><div class="hd"><h2>Suggested purchase orders</h2><span class="note" id="poNote"></span></div><div class="scroll"><table id="tPO"></table></div></section>
<section class="card"><div class="hd"><h2>Monthly balance</h2><span class="note">US gal, listed shipments only</span></div><div class="scroll"><table id="tMon"></table></div></section>
<section class="card"><div class="hd"><h2>Stock ledger</h2><span class="note">events in date order, suggested POs included</span></div><div class="scroll" style="max-height:420px"><table id="tLed"></table></div></section>
<style>summary{cursor:pointer;font-size:15px;font-weight:600}details .scroll{margin-top:12px;max-height:460px}#tDay thead th{position:sticky;top:0}</style>
<details class="card"><summary>Daily use, stock and cost</summary><div class="scroll"><table id="tDay"></table></div></details>
<section class="card"><div class="hd" style="margin-bottom:6px"><h2>Save or load this plan</h2><button id="jOut" class="sp">Export JSON</button><label class="btn">Import JSON<input type="file" id="jFile" accept=".json,application/json" aria-label="Import plan file (JSON)"></label></div>
  <p class="hint" style="margin:0">The file holds the operating plan, shipments and inventory settings. Importing one replaces the plan on screen; Undo brings the previous plan back.</p><p id="jMsg" role="status" style="margin:8px 0 0;font-weight:500"></p></section>
</main>
</div>`;
const rootEl=root.getElementById('pl');
/* ---------- Excel export / import (no external library: .xlsx written as a stored zip, read with DecompressionStream) ---------- */
const XL = (() => {
  const CRCT = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  const crc32 = b => {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = CRCT[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const enc = new TextEncoder(),
    dec = new TextDecoder();
  function zip(files) {
    const parts = [],
      cen = [];
    let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name),
        d = enc.encode(f.text),
        c = crc32(d);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true);
      h.setUint16(4, 20, true);
      h.setUint16(6, 0x0800, true);
      h.setUint16(12, 0x21, true);
      h.setUint32(14, c, true);
      h.setUint32(18, d.length, true);
      h.setUint32(22, d.length, true);
      h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, d);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true);
      ch.setUint16(14, 0x21, true);
      ch.setUint32(16, c, true);
      ch.setUint32(20, d.length, true);
      ch.setUint32(24, d.length, true);
      ch.setUint16(28, nm.length, true);
      ch.setUint32(42, off, true);
      cen.push(new Uint8Array(ch.buffer), nm);
      off += 30 + nm.length + d.length;
    }
    const cs = cen.reduce((a, b) => a + b.length, 0),
      e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(8, files.length, true);
    e.setUint16(10, files.length, true);
    e.setUint32(12, cs, true);
    e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  const xe = s =>
    String(s)
      .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  const colL = n => {
    let s = '';
    n++;
    while (n) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  };
  const colIdx = ref => {
    const m = /^[A-Z]+/.exec(ref);
    if (!m) return 0;
    let n = 0;
    for (const ch of m[0]) n = n * 26 + ch.charCodeAt(0) - 64;
    return n - 1;
  };
  // a cell value: number, string, {date:ms} (written as an Excel date-time), or null
  function sheetXml(sh) {
    const nIn = sh.inputCols || 0,
      widths = sh.head.map((h, c) =>
        Math.min(
          42,
          Math.max(
            9,
            String(h).length + 2,
            ...sh.rows.slice(0, 400).map(r => {
              const v = r[c];
              return v && v.date ? 17 : v == null ? 0 : String(typeof v === 'number' ? Math.round(v * 100) / 100 : v).length + 2;
            })
          )
        )
      );
    const cell = (v, r, c, hdr) => {
      const ref = colL(c) + (r + 1);
      if (hdr) return `<c r="${ref}" t="inlineStr" s="${c < nIn ? 3 : 2}"><is><t>${xe(v)}</t></is></c>`;
      if (v == null || v === '') return '';
      if (typeof v === 'number') return isFinite(v) ? `<c r="${ref}"><v>${v}</v></c>` : '';
      if (v.date != null) return `<c r="${ref}" s="1"><v>${(v.date / 864e5 + 25569).toFixed(10)}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
    };
    const rows = [sh.head, ...sh.rows].map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(v, i, c, i === 0)).join('')}</row>`).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">${sh.freeze === false ? '' : '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'}</sheetView></sheetViews><cols>${widths.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData></worksheet>`;
  }
  function write(sheets) {
    const N = sheets.length;
    const files = [
      {
        name: '[Content_Types].xml',
        text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`
      },
      {
        name: '_rels/.rels',
        text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`
      },
      {
        name: 'xl/workbook.xml',
        text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xe(s.name.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`
      },
      {
        name: 'xl/_rels/workbook.xml.rels',
        text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${N + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
      },
      {
        name: 'xl/styles.xml',
        text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCEBF5"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEEF0EF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
      }
    ];
    sheets.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, text: sheetXml(s) }));
    return zip(files);
  }
  async function unzip(buf) {
    const u = new Uint8Array(buf),
      dv = new DataView(buf);
    let e = u.length - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('This is not an Excel workbook (.xlsx). Save it as .xlsx or paste the cells instead.');
    const n = dv.getUint16(e + 10, true);
    let p = dv.getUint32(e + 16, true);
    const F = {};
    for (let k = 0; k < n; k++) {
      const meth = dv.getUint16(p + 10, true),
        csz = dv.getUint32(p + 20, true),
        nl = dv.getUint16(p + 28, true),
        xl = dv.getUint16(p + 30, true),
        cl = dv.getUint16(p + 32, true),
        lo = dv.getUint32(p + 42, true),
        name = dec.decode(u.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      F[name] = { meth, raw: u.subarray(ds, ds + csz) };
    }
    return async name => {
      const f = F[name];
      if (!f) return null;
      let b = f.raw;
      if (f.meth === 8) {
        if (typeof DecompressionStream === 'undefined')
          throw new Error('This browser cannot open .xlsx files; copy the cells in Excel and paste them instead.');
        b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      } else if (f.meth !== 0) throw new Error('Unsupported compression in the workbook.');
      return dec.decode(b);
    };
  }
  const TN = (el, n) => el.getElementsByTagNameNS('*', n);
  async function read(buf) {
    const get = await unzip(buf),
      P = s => new DOMParser().parseFromString(s, 'application/xml');
    const wbx = await get('xl/workbook.xml');
    if (!wbx) throw new Error('No workbook found in the file.');
    const relx = await get('xl/_rels/workbook.xml.rels'),
      rmap = {};
    if (relx) for (const r of TN(P(relx), 'Relationship')) rmap[r.getAttribute('Id')] = r.getAttribute('Target');
    const ssx = await get('xl/sharedStrings.xml'),
      ss = ssx
        ? [...TN(P(ssx), 'si')].map(si =>
            [...TN(si, 't')]
              .filter(t => !(t.parentNode && t.parentNode.localName === 'rPh'))
              .map(t => t.textContent)
              .join('')
          )
        : [];
    const out = [];
    let k = 0;
    for (const s of TN(P(wbx), 'sheet')) {
      k++;
      const id = s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id');
      let t = rmap[id] || `worksheets/sheet${k}.xml`;
      t = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, '');
      const x = await get(t);
      if (!x) continue;
      const rows = [];
      for (const r of TN(P(x), 'row')) {
        const ri = (+r.getAttribute('r') || rows.length + 1) - 1,
          row = [];
        for (const c of TN(r, 'c')) {
          const ref = c.getAttribute('r'),
            ci = ref ? colIdx(ref) : row.length,
            ty = c.getAttribute('t');
          let v;
          if (ty === 'inlineStr') v = [...TN(c, 't')].map(t => t.textContent).join('');
          else {
            const vv = TN(c, 'v')[0],
              tx = vv ? vv.textContent : '';
            v = ty === 's' ? (ss[+tx] ?? '') : ty === 'str' || ty === 'e' ? tx : ty === 'b' ? (tx === '1' ? 'TRUE' : 'FALSE') : tx === '' ? '' : Number(tx);
          }
          row[ci] = v;
        }
        rows[ri] = row;
      }
      out.push({ name: s.getAttribute('name') || 'Sheet' + k, rows: Array.from(rows, r => (r ? Array.from(r, x => (x == null ? '' : x)) : [])) });
    }
    return out;
  }
  function parseText(txt) {
    txt = txt.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    if (!txt.trim()) return [];
    if (txt.includes('\t')) return txt.split('\n').map(l => l.split('\t').map(x => x.replace(/^"(.*)"$/s, '$1').replace(/""/g, '"')));
    const sep = txt.split('\n')[0].split(';').length > txt.split('\n')[0].split(',').length ? ';' : ',',
      rows = [];
    let row = [],
      f = '',
      q = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (q) {
        if (ch === '"') {
          if (txt[i + 1] === '"') {
            f += '"';
            i++;
          } else q = false;
        } else f += ch;
      } else if (ch === '"') q = true;
      else if (ch === sep) {
        row.push(f);
        f = '';
      } else if (ch === '\n') {
        row.push(f);
        rows.push(row);
        row = [];
        f = '';
      } else f += ch;
    }
    row.push(f);
    rows.push(row);
    return rows;
  }
  return { write, read, parseText };
})();


let dead=false;const none=document.createElement('input'),$=i=>root.getElementById(i)||(dead?none:null),GAL=3.785411784,DAY=864e5,MON='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const f=(x,d=0)=>x==null||!isFinite(x)?'–':Number(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const num=v=>v===''||v==null||!isFinite(+v)?null:+v, pos=v=>Math.max(0,num(v)??0);
// dates are day numbers (days since 1970, UTC) so there is no time-zone drift
const dn=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')?Math.round(Date.parse(s+'T00:00:00Z')/DAY):NaN, iso=n=>new Date(n*DAY).toISOString().slice(0,10);
const lab=n=>{const d=new Date(n*DAY);return String(d.getUTCDate()).padStart(2,'0')+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear()};
const today=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)};
const uid=()=>Math.random().toString(36).slice(2,9);

// the running case is the two line flows added together; KBBLD = thousand barrels per day at that flow
const caseOf=p=>num(p.q1)==null&&num(p.q2)==null?null:pos(p.q1)+pos(p.q2),KBD=24/158.987294928;
const caseHtml=q=>q==null?'–':`${q?f(q):'Shutdown'}<small>${f(q*KBD)} KBBLD</small>`;
// a new period starts with the flows and doses of the one before it
const period=(name,from,to,c)=>({hrs:24,q1:'',a1:'',d1:'',q2:'',a2:'',d2:'',...(c?Object.fromEntries(['hrs','q1','a1','d1','q2','a2','d2'].map(k=>[k,c[k]])):{}),u1:'',u2:'',id:uid(),name,from,to});
const SET={date:'',stock:'',cap:'',safety:10,lead1:'',lead:'',lot:'',horizon:'',after:'zero',rate:'',usd:'',cust:''};
const example=()=>clean({example:true,set:{date:iso(today())}});
const clean=o=>{const s=o&&typeof o==='object'?o:{};return{v:1,example:!!s.example,set:{...SET,...(s.set||{})},
  periods:(Array.isArray(s.periods)?s.periods:[]).map(p=>({...period('','',''),...p})),
  ships:(Array.isArray(s.ships)?s.ships:[]).map(x=>({id:uid(),po:'',eta:'',qty:'',status:'Expected',ref:'',st:'',...x}))}};

/* ---------- calculation ---------- */
const calcUse=(p,i)=>pos(p['q'+i])*(pos(p['a'+i])+pos(p['d'+i]))*1e-6*1000*Math.min(24,num(p.hrs)??24)/GAL;
const useOf=(p,i)=>num(p['u'+i])!=null?pos(p['u'+i]):calcUse(p,i);
const span=p=>{const a=dn(p.from),b=dn(p.to);return b>=a?[a,b,b-a+1]:null};
function project(S){
  const s=S.set,D0=isFinite(dn(s.date))?dn(s.date):today(),now=Math.max(D0,today());
  const P=S.periods.map(p=>({p,s:span(p)})).filter(x=>x.s),end=P.length?Math.max(...P.map(x=>x.s[1])):D0+90,start=P.length?Math.min(...P.map(x=>x.s[0])):D0;
  const H=Math.min(1100,Math.max(14,num(s.horizon)!=null?Math.round(+s.horizon):end-D0)),N=H+1;
  const plan=t=>{let r=null;for(const x of P)if(t>=x.s[0]&&t<=x.s[1])r=x.p;return r};
  let g=0,n=0;const gaps=[],overlap=[];
  for(let t=start;t<=end&&P.length&&t-start<4000;t++){const p=plan(t);if(p){g+=useOf(p,1)+useOf(p,2);n++}else gaps.push(t);if(P.filter(x=>t>=x.s[0]&&t<=x.s[1]).length>1)overlap.push(t)}
  const avg=n?g/n:0,tail=s.after==='avg'?avg:s.after==='rate'?pos(s.rate):0;
  // each day: [line 1, line 2, other] use in US gal, and m³ pumped
  const day=t=>{const p=plan(t);if(p){const h=Math.min(24,num(p.hrs)??24);return{u:[useOf(p,1),useOf(p,2),0],v:[pos(p.q1)*h,pos(p.q2)*h],p}}return{u:[0,0,t>end||!P.length?tail:0],v:[0,0],p:null}};
  const L1=Math.round(pos(s.lead1)),L=Math.round(pos(s.lead)),SS=Math.round(pos(s.safety)),far=N+Math.max(L,L1)+SS+2;
  const days=Array.from({length:far},(_,k)=>{const d=day(D0+k);d.t=D0+k;d.use=d.u[0]+d.u[1]+d.u[2];return d}),cum=[0];days.forEach((d,k)=>cum.push(cum[k]+d.use));
  const sumUse=(k,n)=>cum[Math.min(far,k+n)]-cum[Math.min(far,k)];
  const cap=num(s.cap)>0?+s.cap:Infinity,arr=Array.from({length:N},()=>[]);let pre=0,over=0,past=0,nodate=0;
  const ships=S.ships.map((x,k)=>{const po=dn(x.po),q=pos(x.qty);let ta=isFinite(dn(x.eta))?dn(x.eta):po+(k?L:L1);const r={x,k,q,plan:ta};if(x.status!=='Delivered'){if(isFinite(po)){if(po>=today()){r.by=po;r.set=true}}else if(isFinite(ta))r.by=ta-(k?L:L1)}
    if(!isFinite(ta)||!q){if(q||isFinite(ta))nodate++;return r}
    if(x.status==='Delivered'&&ta<=D0){pre++;r.pre=true;return r}
    if(x.status!=='Delivered'&&ta<now){r.late=true;over++;ta=now}
    if(ta-D0>H){past++;return r}
    r.t=ta;arr[Math.max(0,ta-D0)].push(r);return r});
  const stock0=pos(s.stock),run=(extra)=>{let b=stock0;const out=[];let runOut=null,short=0,spill=0;
    for(let k=0;k<N;k++){const u=days[k].use;let miss=0;b-=u;if(b<-1e-6){miss=-b;b=0;if(runOut==null)runOut=k}short+=miss;let rec=0;
      for(const a of [...arr[k],...((extra||{})[k]||[])]){const got=Math.max(0,Math.min(a.q,cap-b)),sp=a.q-got;b+=got;rec+=got;if(!extra){a.got=got;a.spill=sp;a.bal=b;if(sp>.5){let j=k+1;while(j<far-1&&sumUse(k+1,j-k)<sp)j++;a.fit=sumUse(k+1,far)>=sp?D0+j:null}}else{a.gotB=got;a.balB=b}spill+=sp}
      out.push({b,rec,miss})}
    return{out,runOut,short,spill}};
  const A=run(null);
  // suggested POs: whenever stock ends a day below the use of the following safety days, order enough to fill the free storage without blocking later listed shipments
  const extra={},pos_=[];let ok=0,cur=run(extra);const safe=k=>sumUse(k+1,SS);
  for(let k=0;k<N;k++){if(k<ok)continue;const B=cur;const want=Math.max(safe(k),sumUse(k+1,1));if(!(want>0&&B.out[k].b<want-.5))continue;
    const lead=S.ships.length||pos_.length?L:L1,need=D0+k;let po=need-lead,ta=need;const late=po<today();if(late){po=today();ta=Math.max(need,po+lead)}
    const j=ta-D0;if(j>=N){pos_.push({po,ta,need,late,q:num(s.lot)>0?+s.lot:null,out:true});break}
    let top=0;for(let m=j;m<N;m++)top=Math.max(top,B.out[m].b);
    const room=cap-top,rest=sumUse(j+1,N-1-j)+safe(N-1)-B.out[j].b-arr.slice(j+1).flat().reduce((a,x)=>a+x.q,0);let q=num(s.lot)>0?+s.lot:Math.min(isFinite(cap)?room:sumUse(j+1,60)+safe(j),Math.max(rest,0));
    q=num(s.lot)>0?q:q<room-100?Math.ceil(q/100)*100:Math.floor(q/100)*100;
    if(q<100){ok=k+1;continue}
    const e={q,po,ta,need,late,n:pos_.length+1};pos_.push(e);(extra[j]=extra[j]||[]).push(e);cur=run(extra);ok=j+1}
  const B=cur;
  let cover=0;{let b=stock0;while(cover<far&&days[cover].use<=b+1e-9){b-=days[cover].use;cover++}if(cover>=far)cover=Infinity}
  let low=0;A.out.forEach((x,k)=>{if(x.b<A.out[low].b-.5)low=k});
  const rk=Math.min(N-1,today()>D0?today()-D0:0);
  return{D0,H,N,days,arr,ships,A,B,pos:pos_,cap,avg,n,g,gaps,overlap,safe,SS,L,L1,pre,over,past,nodate,cover,low,rop:sumUse(rk,L+SS),rk,start,end,tail,hasPlan:P.length>0,stock0};
}

/* ---------- state, undo, saving ---------- */
const canon=o=>Array.isArray(o)?o.map(canon):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,canon(o[k])])):o,key=o=>JSON.stringify(canon(clean(o)));// compared after clean(), so a field that is only missing never counts as a change
let S,undo=[],lastKey='',charts={},R;
let base=null,seen=[],had=false;
try{const v=JSON.parse(localStorage.getItem('dra-planner')||'null');had=!!v;S=clean(v||example());base=localStorage.getItem('dra-planner-base');if(base)base=key(JSON.parse(base))}catch(e){S=example()}
const setBase=o=>{base=key(o);seen=[base,...seen].slice(0,8);try{localStorage.setItem('dra-planner-base',base)}catch(e){}};
const stat=t=>{$('stat').textContent=t};
let stop=null,ref=null,answered=false,dirty=had&&(base!=null?key(S)!==base:!S.example),saving=false,again=false,blocked=false,tm,other=null;
const local=()=>{try{localStorage.setItem('dra-planner',JSON.stringify(S))}catch(e){}};
async function push(){
  if(dead||!ref||!answered||blocked||other)return;if(saving){again=true;return}
  saving=true;stat('Saving…');const body=JSON.stringify(S);seen=[key(S),...seen].slice(0,8);
  try{await ref.set(JSON.parse(body));setBase(JSON.parse(body));if(JSON.stringify(S)===body)dirty=false;stat('Saved')}
  catch(e){if(e&&e.code==='invalid_argument'){blocked=true;stat('View only: your changes stay on this device')}else{stat('Not saved, retrying…');clearTimeout(tm);tm=setTimeout(push,4000)}}
  saving=false;if(again){again=false;push()}
}
// key groups quick edits of one field into one undo step
function change(key,fn,full){
  if(key!==lastKey||!key){undo.push(JSON.stringify(S));if(undo.length>60)undo.shift()}lastKey=key;
  fn();touch();full?render():recalc();
}
function touch(){dirty=true;S.example=false;local();$('undo').disabled=!undo.length;clearTimeout(tm);tm=setTimeout(push,900);if(ref&&answered&&!blocked)stat('Saving…')}
function adopt(d){S=clean(d);setBase(S);undo=[];lastKey='';$('undo').disabled=true;dirty=false;other=null;$('conf').hidden=true;local();render()}
async function connect(){
  const t=setTimeout(()=>{if(!answered){$('main').inert=false;stat('Saved on this device only')}},navigator.onLine===false?0:10000);$('main').inert=navigator.onLine!==false;
  let db=null;try{db=host&&host.use?await host.use('db'):null}catch(e){}
  if(!db){clearTimeout(t);$('main').inert=false;stat('Saved on this device only');return}
  ref=db.doc('planner/main');
  if(dead)return;stop=ref.onSnapshot(s=>{
    if(dead)return;
    if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;
    const first=!answered;answered=true;clearTimeout(t);$('main').inert=false;
    if(!s.exists){if(first)dirty?push():stat('Changes save automatically');return}
    const d=clean(s.data()),k=key(d);if(k===key(S)){setBase(d);dirty=false;if(!saving)stat('Saved');return}
    if(saving)return;
    if(k===base||seen.includes(k)){if(dirty)push();return}
    if(dirty){other=d;$('conf').hidden=false;stat('Not saved yet');return}
    adopt(d);stat('Saved');
  },()=>{clearTimeout(t);$('main').inert=false;ref=null;stat('Saved on this device only')});
}
$('cfLoad').onclick=()=>{adopt(other);stat('Saved')};$('cfMine').onclick=()=>{other=null;$('conf').hidden=true;dirty=true;push()};

/* ---------- editable tables ---------- */
const inp=(id,r,k,v,type,o='')=>`<input id="${id}-${esc(r)}-${k}" data-t="${id}" data-r="${esc(r)}" data-k="${k}" type="${type}" ${type==='number'?'min="0" step="any" inputmode="decimal"':''} value="${esc(v)}" ${o}>`;
function renderPlan(){
  $('tPlan').innerHTML=`<thead><tr><th class="l" rowspan="2">Period</th><th class="l" rowspan="2">From</th><th class="l" rowspan="2">To</th><th rowspan="2">Days</th><th rowspan="2">Running case<br>m³/h</th><th rowspan="2">Hours<br>per day</th><th class="grp" colspan="4" style="color:var(--l1)">Line 1</th><th class="grp" colspan="4" style="color:var(--l2)">Line 2</th><th class="b" rowspan="2">Total use<br>gal/day</th><th rowspan="2">Period use<br>US gal</th><th rowspan="2"></th></tr><tr>${'<th class="b">Flow</th><th>AS<br>ppm</th><th>DH<br>ppm</th><th>Use<br>gal/day</th>'.repeat(2)}</tr></thead><tbody>`+
  (S.periods.length?S.periods.map((p,n)=>{const a=`aria-label="Period ${n+1} `,L=i=>`<td class="b">${inp('p',p.id,'q'+i,p['q'+i],'number',a+`line ${i} flow"`)}</td><td>${inp('p',p.id,'a'+i,p['a'+i],'number',a+`line ${i} Ain Sukhna ppm"`)}</td><td>${inp('p',p.id,'d'+i,p['d'+i],'number',a+`line ${i} Dahshour ppm"`)}</td><td class="u">${inp('p',p.id,'u'+i,p['u'+i],'number',a+`line ${i} use"`)}</td>`;
    return `<tr><td class="n"><div class="mv"><span><button data-up="${esc(p.id)}" id="up-${esc(p.id)}" title="Move up" aria-label="Move period ${n+1} up" ${n?'':'disabled'}>▲</button><button data-down="${esc(p.id)}" id="down-${esc(p.id)}" title="Move down" aria-label="Move period ${n+1} down" ${n<S.periods.length-1?'':'disabled'}>▼</button></span>${inp('p',p.id,'name',p.name,'text',a+'name"')}</div></td><td class="d">${inp('p',p.id,'from',p.from,'date',a+'from"')}</td><td class="d">${inp('p',p.id,'to',p.to,'date',a+'to"')}</td><td id="o-${esc(p.id)}-days"></td><td class="c" id="o-${esc(p.id)}-case"></td><td>${inp('p',p.id,'hrs',p.hrs,'number',a+'hours per day" max="24"')}</td>${L(1)}${L(2)}<td class="b" id="o-${esc(p.id)}-tot"></td><td id="o-${esc(p.id)}-sum"></td><td><button class="x" data-copy="${esc(p.id)}" title="Duplicate" aria-label="Duplicate period ${n+1}">⧉</button> <button class="x" data-delp="${esc(p.id)}" title="Delete" aria-label="Delete period ${n+1}">✕</button></td></tr>`}).join('')
   +'<tr class="tot"><td class="l" colspan="3">Whole plan</td><td id="oDays"></td><td colspan="2"></td><td colspan="4" class="b" id="oL1"></td><td colspan="4" class="b" id="oL2"></td><td class="b" id="oAvg"></td><td id="oSum"></td><td></td></tr>'
   :'<tr><td class="l mut" colspan="17">No periods yet. Add the first period of your operating plan.</td></tr>')+'</tbody>';
}
function renderShips(){
  $('tShip').innerHTML='<thead><tr><th class="l">Reference</th><th class="l">PO date</th><th class="l">Expected arrival</th><th>Quantity</th><th class="l">Goes to</th><th class="l">Status</th><th class="l">Result</th><th></th></tr></thead><tbody>'+
  (S.ships.length?S.ships.map((x,n)=>{const a=`aria-label="Shipment ${n+1} `;return `<tr><td>${inp('s',x.id,'ref',x.ref,'text',a+'reference" placeholder="PO or B/L no."')}</td><td class="d">${inp('s',x.id,'po',x.po,'date',a+'PO date"')}<small id="by-${esc(x.id)}"></small></td><td class="d">${inp('s',x.id,'eta',x.eta,'date',a+'arrival"')}</td><td>${inp('s',x.id,'qty',x.qty,'number',a+'quantity"')}</td><td class="g"><select data-t="s" data-r="${esc(x.id)}" data-k="st" id="s-${esc(x.id)}-st" ${a}station">${[['','Both, by use'],['AS','Ain Sukhna'],['DH','Dahshour']].map(([v,l])=>`<option value="${v}" ${v===x.st?'selected':''}>${l}</option>`).join('')}</select></td><td><select data-t="s" data-r="${esc(x.id)}" data-k="status" id="s-${esc(x.id)}-status" ${a}status">${['Expected','Delivered'].map(o=>`<option ${o===x.status?'selected':''}>${o}</option>`).join('')}</select></td><td class="l" id="r-${esc(x.id)}"></td><td><button class="x" data-dels="${esc(x.id)}" title="Delete" aria-label="Delete shipment ${n+1}">✕</button></td></tr>`}).join('')
  :'<tr><td class="l mut" colspan="8">No shipments listed.</td></tr>')+'</tbody>';
}
const FORM=[['date','Stock count date','date'],['stock','Stock on that date, US gal'],['cap','Storage capacity, US gal'],['safety','Safety stock, days of use'],['lead1','First PO lead time, days'],['lead','Later POs lead time, days'],['lot','Fixed PO quantity, US gal','number','fills storage'],['horizon','Projection length, days','number','to end of plan'],['after','Use after the plan ends','sel',[['zero','None'],['avg','Plan average'],['rate','Fixed rate']]],['rate','Fixed rate, US gal/day'],['usd','LP100 price, USD per US gal'],['cust','Customs, %']];
function renderForm(){$('form').innerHTML=FORM.map(([k,l,t,o])=>`<label for="f-x-${k}">${l}</label>`+(t==='sel'?`<select id="f-x-${k}" data-t="f" data-r="x" data-k="${k}">${o.map(([v,n])=>`<option value="${v}" ${S.set[k]===v?'selected':''}>${n}</option>`).join('')}</select>`:inp('f','x',k,S.set[k],t||'number',o?`placeholder="${o}"`:''))).join('')}
function render(){const a=root.activeElement&&root.activeElement.id;renderPlan();renderShips();renderForm();recalc();if(a&&$(a)&&root.activeElement!==$(a))$(a).focus()}

/* ---------- results ---------- */
function recalc(){
  R=project(S);const s=S.set,usd=pos(s.usd)*(1+pos(s.cust)/100),{A,B}=R,q=x=>f(x)+' gal';
  $('ex').hidden=true;
  let td=0,t1=0,t2=0;
  for(const p of S.periods){const sp=span(p),u1=useOf(p,1),u2=useOf(p,2),d=sp?sp[2]:0;td+=d;t1+=u1*d;t2+=u2*d;
    $(`o-${p.id}-days`).innerHTML=sp?d:'<span class="neg">dates?</span>';$(`o-${p.id}-tot`).textContent=f(u1+u2);$(`o-${p.id}-sum`).textContent=f((u1+u2)*d);$(`o-${p.id}-case`).innerHTML=caseHtml(caseOf(p));
    for(const i of[1,2]){const e=$(`p-${p.id}-u${i}`);e.placeholder=f(calcUse(p,i));e.classList.toggle('ov',num(p['u'+i])!=null)}}
  if(S.periods.length){$('oDays').textContent=f(td);$('oL1').textContent=q(t1);$('oL2').textContent=q(t2);$('oAvg').textContent=f(td?(t1+t2)/td:0);$('oSum').textContent=f(t1+t2)}
  for(const r of R.ships){const e=$('r-'+r.x.id);if(!e)continue;const y=$('by-'+r.x.id);y.textContent=r.by==null||r.set?'':'raise by '+lab(r.by);y.className=r.by<today()?'neg':'mut';$(`s-${r.x.id}-eta`).title=isFinite(r.plan)?lab(r.plan):'';
    e.innerHTML=r.pre?'<span class="mut">in counted stock</span>':r.late?'<span class="wn">overdue, taken as today</span>':r.t==null?(isFinite(r.plan)&&r.q?'<span class="mut">after the projection</span>':'<span class="neg">needs date and quantity</span>'):r.spill>.5?`<span class="neg">${f(r.spill)} gal over capacity</span>`:!r.x.eta?'arrives '+lab(r.t):'fits'}
  const nx=R.pos[0],due=[...R.pos.map(p=>({po:p.po,ta:p.ta,q:p.q,late:p.late})),...R.ships.filter(r=>r.by!=null&&r.q).map(r=>({po:r.by,ta:r.plan,q:r.q,late:r.by<today()}))].sort((a,b)=>a.po-b.po)[0],any=R.g>0||R.tail>0;
  $('kpis').innerHTML=[['Stock on count date',q(R.stock0),`${f(R.stock0*GAL/1000,1)} m³${isFinite(R.cap)?`, ${f(R.stock0/R.cap*100)}% of storage`:''}`],
   ['DRA use in the plan',q(R.g),R.n?`${f(R.avg)} gal/day average over ${f(R.n)} days`:'no periods entered'],
   ['Cover from stock alone',!any||R.cover===Infinity?'–':f(R.cover)+' days',any&&R.cover<Infinity?'lasts to '+lab(R.D0+R.cover-1):'no run-out in view'],
   ['Runs out, listed shipments',A.runOut==null?'No':lab(R.D0+A.runOut),A.runOut==null?`lowest ${q(A.out[R.low].b)} on ${lab(R.D0+R.low)}`:`${q(A.short)} short to ${lab(R.D0+R.H)}`,A.runOut!=null&&'neg'],
   ['Next PO by',due?lab(due.po):'None needed',due?`${due.q?q(due.q):'quantity open'}, arrives ${lab(due.ta)}`:`to ${lab(R.D0+R.H)}`,due&&due.late&&'neg'],
   [R.rk?'Reorder point today':'Reorder point',any?q(R.rop):'–',`planned use over ${R.L} + ${R.SS} days`]]
   .map(([a,b,c,k])=>`<div><span>${a}</span><b class="${k||''}">${b}</b><small>${c}</small></div>`).join('');
  const al=[],W=(k,t)=>al.push([k,t]);
  if(!isFinite(dn(s.date))||num(s.stock)==null)W('warn','Enter the stock count date and the stock on that date in Inventory settings.');
  if(!any)W('warn','No DRA use yet: enter the flow and ppm, or the use in gal/day, for each period of the plan.');
  if(A.runOut!=null)W('crit',`With the listed shipments, DRA runs out on ${lab(R.D0+A.runOut)}. The plan is short by ${q(A.short)} in total.${R.pos.length?' Press “Add missing shipments” to cover it.':''}`);
  if(nx&&nx.late)W(B.runOut!=null?'crit':'warn',`More DRA is needed by ${lab(nx.need)}, but a PO raised today arrives only on ${lab(nx.ta)}. Bring a shipment forward or lower the dose.`);
  for(const r of R.ships)if(r.by<today()&&r.q)W('warn',`${esc(r.x.ref||'Shipment '+(r.k+1))}: to arrive ${lab(r.plan)} its PO had to be raised by ${lab(r.by)}. Enter the PO date if it was placed, or move the arrival.`);
  if(num(s.lead)==null||num(s.lead1)==null)W('warn','Enter the PO lead times in Inventory settings; until then POs are treated as arriving the same day.');
  if(any&&!R.SS)W('warn','Safety stock is 0 days: suggested POs arrive only on the day before stock would run out.');
  if(any&&R.rop>R.cap)W('warn',`The reorder point (${q(R.rop)}) is above the storage capacity (${q(R.cap)}): keep more than one PO on order at a time.`);
  if(B.runOut!=null&&A.runOut!=null&&R.pos.length)W('crit',`Even with the suggested POs, stock is empty from ${lab(R.D0+B.runOut)}, ${q(B.short)} short.`);
  for(const r of R.ships)if(r.spill>.5)W('warn',`${esc(r.x.ref||'Shipment '+(r.k+1))} on ${lab(r.t)}: ${q(r.spill)} does not fit in storage.${r.fit?` The full quantity would fit from ${lab(r.fit)}.`:''}`);
  if(R.over)W('warn',`${R.over} expected shipment(s) past their arrival date. Mark them Delivered or change the date.`);
  if(R.nodate)W('warn',`${R.nodate} shipment(s) left out: they need both a date and a quantity.`);
  if(R.overlap.length)W('warn',`Periods overlap on ${f(R.overlap.length)} day(s) from ${lab(R.overlap[0])}. The lower row in the table is used for those days.`);
  if(R.gaps.length)W('warn',`${f(R.gaps.length)} day(s) inside the plan have no period, from ${lab(R.gaps[0])}. No DRA use is assumed on them.`);
  if(R.hasPlan&&R.start>R.D0)W('warn',`No DRA use is assumed from the count date to ${lab(R.start-1)}, before the plan starts.`);
  for(const p of S.periods){if(Math.max(pos(p.q1),pos(p.q2))>9600)W('warn',`${esc(p.name||'A period')}: a line flow is above 9,600 m³/h, the simulator's maximum.`);if([p.a1,p.d1,p.a2,p.d2].some(x=>pos(x)>60))W('warn',`${esc(p.name||'A period')}: a dose is above 60 ppm, the simulator's limit.`)}
  if(any&&A.runOut==null&&!R.pos.length)W('ok',`Stock stays above the safety level to ${lab(R.D0+R.H)} with the listed shipments.`);
  if(R.pre)W('ok',`${R.pre} delivered shipment(s) taken as already in the counted stock.`);
  $('al').innerHTML=al.map(([k,t])=>`<p class="${k}"><b>${{ok:'OK',warn:'Check',crit:'Critical'}[k]}</b><span>${t}</span></p>`).join('');
  $('poNote').textContent=`needed on top of the listed shipments, ${usd?`at ${f(usd,2)} USD/gal with customs`:'enter the LP100 price in Inventory settings to see values'}`;
  $('tPO').innerHTML='<thead><tr><th class="l">PO</th><th class="l">Raise by</th><th class="l">Arrival</th><th>US gal</th><th>m³</th><th>Value USD</th><th class="l">Status</th><th></th></tr></thead><tbody>'+(R.pos.length?R.pos.map((p,i)=>`<tr><td class="l">Suggested PO ${i+1}</td><td class="l"><b>${lab(p.po)}</b></td><td class="l">${lab(p.ta)}</td><td>${p.q?f(p.q):'–'}</td><td>${p.q?f(p.q*GAL/1000,1):'–'}</td><td>${p.q?f(p.q*usd):'–'}</td><td class="l">${p.late?'<span class="neg">late, raise now</span>':p.po-today()<=7?'<span class="wn">due within 7 days</span>':'planned'}${p.out?', arrives after the projection':''}</td><td>${p.q?`<button class="x" data-take="${i}">Add to shipments</button>`:''}</td></tr>`).join(''):`<tr><td class="l mut" colspan="8">No PO needed to ${lab(R.D0+R.H)}.</td></tr>`)+'</tbody>';
  // monthly
  const M=[];for(let k=0;k<R.N;k++){const d=R.days[k],key=iso(d.t).slice(0,7);let m=M[M.length-1];if(!m||m.key!==key)M.push(m={key,open:k?A.out[k-1].b:R.stock0,v:[0,0],u:[0,0,0],rec:0,miss:0});m.v[0]+=d.v[0];m.v[1]+=d.v[1];d.u.forEach((x,i)=>m.u[i]+=x);m.rec+=A.out[k].rec;m.miss+=A.out[k].miss;m.close=A.out[k].b}
  R.M=M;const sum=fn=>M.reduce((a,m)=>a+fn(m),0),tu=m=>m.u[0]+m.u[1]+m.u[2],hasT=R.days.slice(0,R.N).some(d=>d.u[2]>0);
  $('tMon').innerHTML=`<thead><tr><th class="l">Month</th><th>Line 1 m³</th><th>Line 2 m³</th><th>Opening stock</th><th>Line 1 use</th><th>Line 2 use</th>${hasT?'<th>After plan</th>':''}<th>Total use</th><th>Received</th><th>Closing stock</th><th>Shortage</th><th>Use cost USD</th></tr></thead><tbody>`+M.map(m=>`<tr><td class="l">${MON[+m.key.slice(5)-1]} ${m.key.slice(0,4)}</td><td>${f(m.v[0])}</td><td>${f(m.v[1])}</td><td>${f(m.open)}</td><td>${f(m.u[0])}</td><td>${f(m.u[1])}</td>${hasT?`<td>${f(m.u[2])}</td>`:''}<td><b>${f(tu(m))}</b></td><td>${f(m.rec)}</td><td><b>${f(m.close)}</b></td><td class="${m.miss>.5?'neg':'mut'}">${f(m.miss)}</td><td>${f(tu(m)*usd)}</td></tr>`).join('')+`<tr class="tot"><td class="l">Total</td><td>${f(sum(m=>m.v[0]))}</td><td>${f(sum(m=>m.v[1]))}</td><td></td><td>${f(sum(m=>m.u[0]))}</td><td>${f(sum(m=>m.u[1]))}</td>${hasT?`<td>${f(sum(m=>m.u[2]))}</td>`:''}<td>${f(sum(tu))}</td><td>${f(sum(m=>m.rec))}</td><td></td><td>${f(sum(m=>m.miss))}</td><td>${f(sum(tu)*usd)}</td></tr></tbody>`;
  // ledger, on the balance with suggested POs
  const E=[{t:R.D0,o:0,e:'Stock count',b:R.stock0}];
  for(const r of R.ships)if(r.t!=null)E.push({t:r.t,o:3,e:esc(r.x.ref||'Shipment '+(r.k+1))+(r.late?' arrives (overdue)':' arrives'),r:r.gotB,b:r.balB});
  for(const r of R.ships)if(r.by!=null&&r.by>=R.D0&&r.by<=R.D0+R.H&&r.q)E.push({t:r.by,o:4,e:`Raise PO for ${esc(r.x.ref||'Shipment '+(r.k+1))} (${q(r.q)})`,c:'wn',b:B.out[r.by-R.D0].b});
  R.pos.forEach((p,i)=>{E.push({t:p.po,o:4,e:`Raise suggested PO ${i+1}${p.q?` (${q(p.q)})`:''}`,c:p.late?'neg':'wn',b:(B.out[p.po-R.D0]||{}).b});if(!p.out)E.push({t:p.ta,o:3,e:`Suggested PO ${i+1} arrives`,r:p.gotB,b:p.balB})});
  for(const p of S.periods){const sp=span(p);if(sp&&sp[0]>=R.D0&&sp[0]<=R.D0+R.H)E.push({t:sp[0],o:1,e:`${esc(p.name||'Period')} starts, ${f(useOf(p,1)+useOf(p,2))} gal/day`,b:sp[0]>R.D0?B.out[sp[0]-R.D0-1].b:R.stock0})}
  if(B.runOut!=null)E.push({t:R.D0+B.runOut,o:2,e:'Runs out',c:'neg',b:0});
  E.push({t:R.D0+R.H,o:9,e:'End of projection',b:B.out[R.N-1].b});E.sort((a,b)=>a.t-b.t||a.o-b.o);
  $('tLed').innerHTML='<thead><tr><th class="l">Date</th><th class="l">Event</th><th>Received</th><th>Stock US gal</th></tr></thead><tbody>'+E.map(x=>`<tr class="${x.c||''}"><td class="l">${lab(x.t)}</td><td class="l">${x.e}</td><td>${x.r!=null?f(x.r):''}</td><td>${x.b!=null?f(x.b):'–'}</td></tr>`).join('')+'</tbody>';
  $('tDay').innerHTML='<thead><tr><th class="l">Date</th><th class="l">Period</th><th>Line 1 gal</th><th>Line 2 gal</th><th>Total gal</th><th>Total L</th><th>Cost USD</th><th>Received</th><th>Closing stock</th><th>With suggested POs</th></tr></thead><tbody>'+A.out.map((o,k)=>{const d=R.days[k];return `<tr><td class="l">${lab(d.t)}</td><td class="l">${esc(d.p?d.p.name:d.u[2]?'after plan':'no plan')}</td><td>${f(d.u[0])}</td><td>${f(d.u[1])}</td><td>${f(d.use)}</td><td>${f(d.use*GAL)}</td><td>${f(d.use*usd)}</td><td>${o.rec?f(o.rec):''}</td><td class="${o.miss?'neg':''}">${f(o.b)}</td><td>${f(B.out[k].b)}</td></tr>`}).join('')+'</tbody>';
  $('gAdd').disabled=!R.pos.some(p=>p.q&&!p.out);
  draw();
}

/* ---------- charts ---------- */
function draw(){
  if(dead||!window.Chart)return;
  const tok=v=>{const e=document.createElement('i');e.style.color=`var(${v})`;rootEl.append(e);const c=getComputedStyle(e).color;e.remove();return c};
  const ink=tok('--ink'),mut=tok('--mut'),bd=tok('--bd'),l1=tok('--l1'),l2=tok('--l2'),gd=tok('--good'),cr=tok('--crit'),sf=tok('--sf'),lb=R.days.slice(0,R.N).map(d=>lab(d.t));
  const pt=(m,key)=>{const a=lb.map(()=>null);m.forEach(([t,b])=>{if(t-R.D0<R.N)a[t-R.D0]=b});return a};
  const mk=(id,type,ds,stacked)=>{const o={animation:false,responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{backgroundColor:sf,titleColor:ink,bodyColor:ink,borderColor:bd,borderWidth:1,filter:i=>i.raw!=null,callbacks:{label:c=>` ${c.dataset.label}: ${f(c.parsed.y)} gal`,footer:c=>{const p=c[0]&&R.days[c[0].dataIndex].p;return p?p.name:''}},footerColor:mut}},
      scales:{x:{stacked,grid:{display:false},ticks:{color:mut,maxTicksLimit:9,maxRotation:0,callback:(v,i)=>lb[i].slice(0,6)}},y:{stacked,min:0,grid:{color:bd},border:{display:false},ticks:{color:mut,callback:v=>f(v)}}}};
    const ds2=ds.map(d=>({pointRadius:0,borderWidth:2,...d}));if(charts[id]){charts[id].data={labels:lb,datasets:ds2};charts[id].options=o;charts[id].update()}else charts[id]=new Chart($(id),{type,data:{labels:lb,datasets:ds2},options:o})};
  const line=(label,data,c,x={})=>({label,data,borderColor:c,backgroundColor:c,...x});
  mk('cStock','line',[line('Shipment arrives, stock',pt(R.ships.filter(r=>r.t!=null).map(r=>[r.t,r.bal])),l1,{showLine:false,pointRadius:6,pointBorderColor:sf}),
    line('Suggested PO arrives, stock',pt(R.pos.filter(p=>!p.out).map(p=>[p.ta,p.balB])),gd,{showLine:false,pointRadius:6,pointBorderColor:sf}),
    line('Listed shipments only',R.A.out.map(x=>x.b),l1,{fill:true,backgroundColor:l1.replace(/^rgb\((.*)\)$/,'rgba($1, .12)')}),
    ...(R.pos.some(p=>!p.out)?[line('With suggested POs',R.B.out.map(x=>x.b),gd,{borderDash:[6,4]})]:[]),
    line('Safety stock',lb.map((_,k)=>R.safe(k)),cr,{borderDash:[3,4],borderWidth:1.5}),...(isFinite(R.cap)?[line('Storage capacity',lb.map(()=>R.cap),mut,{borderDash:[2,4],borderWidth:1.5})]:[])]);
  mk('cUse','bar',[line('Line 1',R.days.slice(0,R.N).map(d=>d.u[0]),l1,{borderWidth:0,barPercentage:1,categoryPercentage:.94}),line('Line 2',R.days.slice(0,R.N).map(d=>d.u[1]),l2,{borderWidth:0,barPercentage:1,categoryPercentage:.94}),...(R.tail?[line('After the plan',R.days.slice(0,R.N).map(d=>d.u[2]),mut,{borderWidth:0,barPercentage:1,categoryPercentage:.94})]:[])],true);
}
new MutationObserver(()=>draw()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>draw());

/* ---------- events ---------- */
const obj=(t,r)=>t==='f'?S.set:(t==='p'?S.periods:S.ships).find(x=>x.id===r);
const val=e=>e.type==='number'?(e.value===''?'':Math.max(0,+e.value)):e.value;
root.addEventListener('input',e=>{const d=e.target.dataset;if(!d||!d.t)return;const o=obj(d.t,d.r);if(!o)return;change(e.target.id,()=>{o[d.k]=val(e.target);if(d.t==='s'&&d.k==='po')etaFromPo(o)})});
// a new PO date moves the expected arrival: PO date + lead time (the first row uses the first-PO lead time)
function etaFromPo(x){const po=dn(x.po),L=num(S.set[S.ships.indexOf(x)?'lead':'lead1']);if(x.status==='Delivered'||L==null||!isFinite(po)||po<10957)return;
  x.eta=iso(po+Math.round(pos(L)));const e=$(`s-${x.id}-eta`);if(e)e.value=x.eta}
// leaving the app within a second of an edit: send it now
const flush=()=>{if(document.visibilityState==='hidden'&&dirty){clearTimeout(tm);push()}};document.addEventListener('visibilitychange',flush);
const nextP=()=>{const e=Math.max(...S.periods.map(p=>dn(p.to)).filter(isFinite),-Infinity),a=isFinite(e)?e+1:isFinite(dn(S.set.date))?dn(S.set.date):today(),d=new Date(a*DAY);return[iso(a),iso(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)/DAY),MON[d.getUTCMonth()]+' '+d.getUTCFullYear()]};
$('addP').onclick=()=>{const [a,b,n]=nextP(),p=period(n,a,b,S.periods[S.periods.length-1]);change('',()=>S.periods.push(p),true);$(`p-${p.id}-name`).focus()};
$('addS').onclick=()=>{const x=blank('s');change('',()=>S.ships.push(x),true);$(`s-${x.id}-ref`).focus()};
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.delp)change('',()=>{S.periods=S.periods.filter(x=>x.id!==d.delp)},true);
  if(d.dels)change('',()=>{S.ships=S.ships.filter(x=>x.id!==d.dels)},true);
  const mv=d.up||d.down;if(mv){const i=S.periods.findIndex(x=>x.id===mv),j=i+(d.up?-1:1);if(i>=0&&j>=0&&j<S.periods.length){change('',()=>{const [p]=S.periods.splice(i,1);S.periods.splice(j,0,p)},true);
    const e=$((d.up?'up-':'down-')+mv);(e.disabled?$((d.up?'down-':'up-')+mv):e).focus()}}
  if(d.copy){const p=S.periods.find(x=>x.id===d.copy),sp=span(p),[a]=nextP();change('',()=>S.periods.push({...p,id:uid(),name:(p.name||'Period')+' copy',from:a,to:iso(dn(a)+(sp?sp[2]:30)-1)}),true)}
  if(d.take!=null){const p=R.pos[+d.take];change('',()=>S.ships.push({id:uid(),po:iso(p.po),eta:iso(p.ta),qty:p.q,status:'Expected',ref:'Planned PO'}),true)}});
const rows=(P,n)=>P.pos.filter(p=>p.q&&!p.out).map((p,i)=>({id:uid(),po:iso(p.po),eta:iso(p.ta),qty:p.q,status:'Expected',ref:'Planned PO '+(n+i+1)}));
$('gAdd').onclick=()=>{const a=rows(R,S.ships.length);if(a.length)change('',()=>S.ships.push(...a),true);else stat('No shipment is missing')};
$('gAll').onclick=()=>{const keep=S.ships.filter(x=>x.status==='Delivered'),a=rows(project({...S,ships:keep}),keep.length);change('',()=>{S.ships=[...keep,...a];S.example=false},true);stat(a.length?`${a.length} shipment(s) generated`:'No shipment is needed')};
$('undo').onclick=()=>{if(!undo.length)return;S=clean(JSON.parse(undo.pop()));lastKey='';touch();render()};
$('exClear').onclick=()=>change('',()=>{S=clean({set:{date:iso(today())}})},true);$('exKeep').onclick=()=>change('',()=>{S.example=false},true);

/* ---------- Excel: paste, export, import ---------- */
const toDate=v=>{if(typeof v==='number')return v>20000?iso(Math.floor(v)-25569):'';const s=String(v||'').trim();let m;if(!s)return'';if(m=/^(\d{4})-(\d\d?)-(\d\d?)/.exec(s))return mkd(m[1],m[2],m[3]);if(m=/^(\d\d?)[\/.\-](\d\d?)[\/.\-](\d{2,4})$/.exec(s))return mkd(m[3],m[2],m[1]);if(m=/^(\d\d?)[ \-]([A-Za-z]{3})[a-z]*[ \-,]+(\d{2,4})$/.exec(s)){const i=MON.findIndex(x=>x.toLowerCase()===m[2].toLowerCase());return i<0?'':mkd(m[3],i+1,m[1])}if(/^\d{5}$/.test(s))return iso(+s-25569);return''};
const mkd=(y,m,d)=>{y=+y<100?2000+ +y:+y;const t=Date.UTC(y,m-1,+d),x=new Date(t);return x.getUTCMonth()===m-1&&x.getUTCDate()===+d?iso(t/DAY):''};
const toNum=v=>{if(typeof v==='number')return Math.max(0,v);const s=String(v??'').replace(/[,\s]/g,'');return s===''||!isFinite(+s)?'':Math.max(0,+s)};
const COL={p:['name','from','to','hrs','q1','a1','d1','u1','q2','a2','d2','u2'],s:['ref','po','eta','qty','status','st']},DATES=['from','to','po','eta','date'],TEXT=['name','ref'];
const conv=(k,v)=>DATES.includes(k)?toDate(v):TEXT.includes(k)?String(v??'').trim():k==='st'?(/^(as|ain|sukhna|sokhna)/i.test(v)?'AS':/^(dh|dah)/i.test(v)?'DH':''):k==='status'?(/deliv/i.test(v)?'Delivered':'Expected'):toNum(v);
const blank=t=>t==='p'?clean({periods:[{id:uid()}]}).periods[0]:clean({ships:[{id:uid()}]}).ships[0];
root.addEventListener('paste',e=>{const d=e.target.dataset;if(!d||!COL[d.t])return;const txt=e.clipboardData.getData('text');if(!/[\t\n]/.test(txt.replace(/\s+$/,'')))return;e.preventDefault();
  const rows=txt.replace(/\r/g,'').replace(/\n+$/,'').split('\n').map(r=>r.split('\t')),list=d.t==='p'?S.periods:S.ships,c0=COL[d.t].indexOf(d.k),r0=list.findIndex(x=>x.id===d.r);
  change('',()=>rows.forEach((r,i)=>{let o=list[r0+i];if(!o)list.push(o=blank(d.t));r.forEach((v,j)=>{const k=COL[d.t][c0+j];if(k)o[k]=conv(k,v)})}),true)});
const H={p:['Period','From','To','Hours_per_day','Line1_flow_m3h','Line1_Sukhna_ppm','Line1_Dahshour_ppm','Line1_use_override_gal_day','Line2_flow_m3h','Line2_Sukhna_ppm','Line2_Dahshour_ppm','Line2_use_override_gal_day'],s:['PO','PO_date','Arrival','Qty_USgal','Status','Station']};
const xd=v=>isFinite(dn(v))?{date:dn(v)*DAY}:null,xt=n=>({date:n*DAY}),r1=x=>Math.round(x*10)/10;
$('exp').onclick=async()=>{const usd=pos(S.set.usd)*(1+pos(S.set.cust)/100),cell=(k,v)=>DATES.includes(k)?xd(v):v===''?null:v;
  const blob=XL.write([{name:'Operating plan',inputCols:12,head:[...H.p,'Running_case_m3h','Running_case_KBBLD','Days','Use_gal_day','Period_use_gal'],rows:S.periods.map(p=>{const s=span(p),u=useOf(p,1)+useOf(p,2);return[...COL.p.map(k=>cell(k,p[k])),caseOf(p),caseOf(p)==null?null:r1(caseOf(p)*KBD),s?s[2]:null,r1(u),s?r1(u*s[2]):null]})},
    {name:'Shipments',inputCols:6,head:H.s,rows:S.ships.map((x,i)=>COL.s.map(k=>k==='eta'?(isFinite(R.ships[i].plan)?xt(R.ships[i].plan):null):cell(k,x[k])))},
    {name:'Settings',inputCols:2,head:['Setting','Value','Description'],rows:FORM.map(([k,l])=>[k,cell(k,S.set[k]),l])},
    {name:'Suggested POs',head:['PO','Arrival','Qty_USgal','Status','Raise_by','Qty_m3','Value_USD','Late'],rows:R.pos.map((p,i)=>['Suggested PO '+(i+1),xt(p.ta),p.q,'Expected',xt(p.po),p.q?r1(p.q*GAL/1000):null,p.q?Math.round(p.q*usd):null,p.late?'yes':''])},
    {name:'Monthly balance',head:['Month','Line1_m3','Line2_m3','Opening_gal','Line1_use_gal','Line2_use_gal','After_plan_use_gal','Received_gal','Closing_gal','Shortage_gal','Use_cost_USD'],rows:R.M.map(m=>[m.key,...[m.v[0],m.v[1],m.open,...m.u,m.rec,m.close,m.miss,(m.u[0]+m.u[1]+m.u[2])*usd].map(r1)])},
    {name:'Daily',head:['Date','Period','Line1_gal','Line2_gal','Total_gal','Received_gal','Closing_listed_gal','Closing_with_POs_gal'],rows:R.A.out.map((o,k)=>{const d=R.days[k];return[xt(d.t),d.p?d.p.name:'',r1(d.u[0]),r1(d.u[1]),r1(d.use),r1(o.rec),r1(o.b),r1(R.B.out[k].b)]})}]);
  const name=`DRA inventory plan ${iso(today())}.xlsx`;
  try{const dl=host&&host.use?await host.use('downloads'):null;if(!dl){stat('Export is not available in this view');return}await dl.save({filename:name,data:await blob.arrayBuffer()})}catch(e){stat('Export was not saved')}};
$('file').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
  try{const W=await XL.read(await file.arrayBuffer()),get=n=>W.find(s=>s.name.toLowerCase()===n),N=clean(S);let got=0;
    for(const [t,n,key]of[['p','operating plan','periods'],['s','shipments','ships']]){const s=get(n);if(!s||!s.rows.length)continue;const hd=s.rows[0].map(String),ix=H[t].map(h=>hd.indexOf(h));if(ix.every(i=>i<0))continue;
      N[key]=s.rows.slice(1).filter(r=>ix.some(i=>i>=0&&r[i]!==''&&r[i]!=null)).map(r=>{const o=blank(t);COL[t].forEach((k,j)=>{if(ix[j]>=0)o[k]=conv(k,r[ix[j]])});return o});got++}
    const st=get('settings');if(st){for(const r of st.rows.slice(1))if(FORM.some(x=>x[0]===r[0]))N.set[r[0]]=r[0]==='after'?(['zero','avg','rate'].includes(r[1])?r[1]:'zero'):conv(r[0],r[1]??'');got++}
    if(!got)throw new Error('no "Operating plan", "Shipments" or "Settings" sheet found; export a workbook first and use it as the template');
    N.example=false;change('',()=>{S=N},true);stat('Imported '+file.name)}
  catch(x){stat('Import failed: '+x.message)}};

/* ---------- plan file (JSON) ---------- */
const jmsg=(t,bad)=>{$('jMsg').textContent=t;$('jMsg').className=bad?'neg':''};
$('jOut').onclick=async()=>{
  const d=new Date(),p2=n=>String(n).padStart(2,'0'),name=`DRA inventory plan ${iso(today())} ${p2(d.getHours())}${p2(d.getMinutes())}.json`;
  const data=JSON.stringify({app:'dra-inventory-planner',version:1,saved:d.toISOString(),plan:S},null,2);
  try{const dl=host&&host.use?await host.use('downloads'):null;if(!dl){jmsg('Export is not available in this view.',true);return}
    await dl.save({filename:name,data});jmsg('Exported '+name)}catch(e){jmsg(e&&e.code==='declined'?'Export cancelled.':'The file was not saved'+(e&&e.code?' ('+e.code+')':'')+'. Try again.',true)}};
$('jFile').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
  try{let o;try{o=JSON.parse((await file.text()).replace(/^\uFEFF/,''))}catch(x){throw new Error('it is not a valid JSON file')}
    const q=o&&o.app==='dra-inventory-planner'?o.plan:null;if(!q||!Array.isArray(q.periods)||!Array.isArray(q.ships)||!q.set||typeof q.set!=='object')throw new Error('it is not a plan exported from this page');
    // rebuild every row from known fields only, with new ids
    const row=(t,x)=>{const r=blank(t);for(const k of COL[t])if(x&&x[k]!=null)r[k]=conv(k,x[k]);return r},N=clean({example:q.example===true,periods:q.periods.map(x=>row('p',x)),ships:q.ships.map(x=>row('s',x))});
    for(const [k] of FORM)if(q.set[k]!=null)N.set[k]=k==='after'?(['zero','avg','rate'].includes(q.set[k])?q.set[k]:'zero'):conv(k,q.set[k]);
    change('',()=>{S=N},true);jmsg(`Loaded ${file.name}: ${N.periods.length} period(s), ${N.ships.length} shipment(s).`)}
  catch(x){jmsg(`Could not load ${file.name}: ${x.message}. Your plan is unchanged.`,true)}};

render();connect();

if(!window.Chart){const c=document.createElement('script');c.src='https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';c.onload=()=>draw();document.head.append(c)}
return()=>{dead=true;document.removeEventListener('visibilitychange',flush);clearTimeout(tm);if(typeof stop==='function')stop();Object.values(charts).forEach(c=>c.destroy());root.replaceChildren()};
};
