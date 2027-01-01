// سياق سوق مجاني مضمّن: مشاعر BTC، ECB، Treasury، NY Fed، عناوين
// Federal Reserve، وgt-v33 سيولة FiscalData/ON RRP/SOMA وضغط OFR
// وECB CISS وأسعار سياسة BIS ومرجع Bank of Canada — كل مصدر
// بإسناده وتاريخه، والمتعذر موسوم داخل بطاقته أيضًا. سياق فقط:
// لا يدخل في إشارات BOS أو وسمها.
export function renderMarketContext(ctx, fetchedLabel, numOrDash, { $, esc, httpsUrl, tzDateFmt }) {
  const box = $("#marketContextBox");
  if (!box) return;
  const src = ctx?.sources || {};
  if (!ctx?.available || !Object.values(src).some((x) => x?.available)) {
    box.innerHTML = `<p class="muted">تعذّر جلب سياق السوق الحين${ctx?.reason ? ": " + esc(ctx.reason) : ""} — لا أرقام مخترعة، أعد فتح الأدوات لاحقًا.</p>`;
    return;
  }
  const staleNote = (x, what = "البيانات") => x?.stale
    ? ` <span class="badge flat">قديمة${x.ageDays != null ? ` · عمرها ${numOrDash(x.ageDays)} يوم` : ""}</span> ${what} أقدم من إيقاع نشر مصدرها — معروضة موسومة لا كحديثة.`
    : "";
  const unavailable = (x, label) =>
    `<div class="method-item"><b>${esc(label)}</b><p class="muted small">تعذّر من المصدر الحين${x?.reason ? ": " + esc(x.reason) : ""}.</p></div>`;
  const cards = [];
  const fg = src.fearGreed;
  cards.push(fg?.available ? `<div class="method-item"><b>مشاعر BTC — خوف/طمع</b>
    <p class="num" style="font-size:1.35rem;font-weight:800">${numOrDash(fg.value)} / 100 · ${esc(fg.classification || "")}</p>
    <p class="muted small">تاريخ البيانات: <span class="num">${esc(fg.asOf || "—")}</span>${staleNote(fg)}${fg.weekChange != null ? ` · تغير أسبوع: <span class="num">${Number(fg.weekChange) > 0 ? "+" : ""}${numOrDash(fg.weekChange)}</span> نقطة` : ""}. مؤشر BTC يومي وصفي، ليس إشارة شراء/بيع.</p>
    <p class="muted small">المصدر: ${esc(fg.source)}</p></div>`
    : unavailable(fg, "مشاعر BTC — خوف/طمع"));
  const ecb = src.ecb;
  cards.push(ecb?.available && Array.isArray(ecb.items) ? `<div class="method-item"><b>أسعار اليورو المرجعية — ECB</b>
    ${ecb.items.map((i) => `<p class="num">1 EUR = ${numOrDash(i.value)} ${esc(i.currency)} <span class="muted small">مرجع <span class="num">${esc(i.date || "—")}</span>${i.stale ? ` <span class="badge flat">قديم · ${numOrDash(i.ageDays)} يوم</span>` : ""}${i.changePct != null ? ` · تغيّر محسوب ${Number(i.changePct) > 0 ? "+" : ""}${numOrDash(i.changePct)}% مقابل <span class="num">${esc(i.prevDate || "")}</span>` : ""}</span></p>`).join("")}
    ${ecb.items.length < 4 ? `<p class="muted small">جزئي: متاح ${ecb.items.length} من 4 عملات — الغائبة متعذرة من المصدر ولم تُخترع.</p>` : ""}${ecb.stale ? `<p class="muted small">${staleNote({ stale: true }, "بعض الأسعار المرجعية")}</p>` : ""}
    <p class="muted small">سعر مرجعي يومي 14:10 CET تقريبًا، لا سعر تنفيذ بيع/شراء.</p>
    <p class="muted small">المصدر: ${esc(ecb.source)}</p></div>`
    : unavailable(ecb, "أسعار اليورو المرجعية — ECB"));
  const tr = src.treasury;
  cards.push(tr?.available ? `<div class="method-item"><b>منحنى عوائد الخزانة الأمريكية</b>
    <p class="num">2Y ${numOrDash(tr.y2)}% · 10Y ${numOrDash(tr.y10)}% · 30Y ${numOrDash(tr.y30)}%</p>
    <p class="muted small">فارق 10Y-2Y محسوب: <span class="num">${tr.spread2s10s != null ? (Number(tr.spread2s10s) > 0 ? "+" : "") + numOrDash(tr.spread2s10s) + "%" : "—"}</span> · العائد الحقيقي 10Y: <span class="num">${numOrDash(tr.real10)}%</span>${tr.realDate ? ` (<span class="num">${esc(tr.realDate)}</span>)` : ""}. تاريخ المنحنى الاسمي: <span class="num">${esc(tr.nominalDate || tr.date || "—")}</span>${staleNote(tr)} — يومي بعد الإغلاق، وارتفاع الحقيقي ضغط عادة على الذهب.</p>
    <p class="muted small">المصدر: ${esc(tr.source)}</p></div>`
    : unavailable(tr, "منحنى عوائد الخزانة الأمريكية"));
  const ny = src.nyfed;
  cards.push(ny?.available ? `<div class="method-item"><b>أسعار التمويل الليلي — NY Fed</b>
    <p class="num">EFFR ${numOrDash(ny.effr?.value)}%${ny.effr?.targetFrom != null && ny.effr?.targetTo != null ? ` <span class="muted small">(نطاق الهدف ${numOrDash(ny.effr.targetFrom)}–${numOrDash(ny.effr.targetTo)}%)</span>` : ""} <span class="muted small">سريان <span class="num">${esc(ny.effr?.date || "—")}</span></span> · SOFR ${numOrDash(ny.sofr?.value)}% <span class="muted small">سريان <span class="num">${esc(ny.sofr?.date || "—")}</span></span></p>
    ${ny.partial ? `<p class="muted small">${esc(ny.partial)} ولم يُخترع.</p>` : ""}${ny.stale ? `<p class="muted small">${staleNote({ stale: true }, "أحد السعرين")}</p>` : ""}
    <p class="muted small">تكلفة الدولار الفعلية ليلة واحدة، سياق لسيولة الدولار لا توقع لقرار الفائدة.</p>
    <p class="muted small">المصدر: ${esc(ny.source)}.</p>
    <p class="muted small" dir="ltr" style="text-align:left">The EFFR and SOFR data is subject to the Terms of Use posted at newyorkfed.org. The New York Fed is not responsible for publication of the EFFR and SOFR data by غرفة التداول — Ayman Al-Balushi, does not sanction or endorse any particular republication, and has no liability for your use.</p></div>`
    : unavailable(ny, "أسعار التمويل الليلي — NY Fed"));
  const fed = src.fedRss;
  cards.push(fed?.available && Array.isArray(fed.items) ? `<div class="method-item"><b>آخر بيانات السياسة النقدية — Federal Reserve</b>
    ${fed.items.map((i) => { const url = httpsUrl(i.url);
      return `<p>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(i.title)} ↗</a>` : esc(i.title)}<br><span class="muted small num">${esc(tzDateFmt.format(Number(i.publishedAt)))} بتوقيت مسقط</span></p>`; }).join("")}
    <p class="muted small">المصدر: ${esc(fed.source)} · عناوين رسمية بروابطها فقط.</p></div>`
    : unavailable(fed, "آخر بيانات السياسة النقدية — Federal Reserve"));
  // gt-v33: سيولة وضغط وسياسات — سياق فقط بتاريخ كل مصدر
  const money = (v) => v == null || !isFinite(Number(v)) ? "—"
    : "$" + (Math.abs(Number(v)) >= 1e12
      ? (Number(v) / 1e12).toFixed(3) + " تريليون"
      : (Number(v) / 1e9).toFixed(1) + " مليار");
  const signedMoney = (v) => v == null || !isFinite(Number(v)) ? "—"
    : (Number(v) > 0 ? "+" : Number(v) < 0 ? "−" : "") + money(Math.abs(Number(v)));
  const tga = src.tga, debt = src.publicDebt;
  cards.push(tga?.available || debt?.available ? `<div class="method-item"><b>سيولة الخزانة الأمريكية — TGA والدين</b>
    ${tga?.available ? `<p class="num">رصيد TGA ${money(Number(tga.balanceMillions) * 1e6)} <span class="muted small">بتاريخ ${esc(tga.date)}${tga.weekChangeMillions != null ? ` · تغير أسبوع محسوب ${signedMoney(Number(tga.weekChangeMillions) * 1e6)} مقابل ${esc(tga.weekAgoDate || "")}` : ""}${tga.monthChangeMillions != null ? ` · تغير ~شهر محسوب ${signedMoney(Number(tga.monthChangeMillions) * 1e6)} مقابل ${esc(tga.monthAgoDate || "")}` : ""}</span></p>` : ""}
    ${debt?.available ? `<p class="num">الدين العام القائم ${money(debt.total)} <span class="muted small">بتاريخ ${esc(debt.date)}${debt.monthChange != null ? ` · تغير ~شهر محسوب ${signedMoney(debt.monthChange)} مقابل ${esc(debt.monthAgoDate || "")}` : ""}</span></p>` : ""}
    ${tga?.available && !debt?.available ? `<p class="muted small">جزئي: الدين العام متعذر من المصدر الحين ولم يُخترع.</p>` : ""}
    ${debt?.available && !tga?.available ? `<p class="muted small">جزئي: رصيد TGA متعذر من المصدر الحين ولم يُخترع.</p>` : ""}
    <p class="muted small">ارتفاع TGA يسحب احتياطيات من النظام المصرفي عادة، وانخفاضه يضيفها — سياق سيولة يومي متأخر، لا إشارة دخول.</p>
    ${tga?.available ? `<p class="muted small">مصدر TGA: ${esc(tga.source)}${staleNote(tga, "بيانات TGA")}</p>` : ""}
    ${debt?.available ? `<p class="muted small">مصدر الدين العام: ${esc(debt.source)}${staleNote(debt, "بيانات الدين")}</p>` : ""}</div>`
    : unavailable(tga, "سيولة الخزانة الأمريكية — TGA والدين"));
  const rrp = src.onRrp, soma = src.soma;
  cards.push(rrp?.available || soma?.available ? `<div class="method-item"><b>سيولة الفيدرالي — ON RRP وحيازات SOMA</b>
    ${rrp?.available ? `<p class="num">ON RRP مقبول ${money(rrp.accepted)}${rrp.rate != null ? ` عند ${numOrDash(rrp.rate)}%` : ""} <span class="muted small">عملية ${esc(rrp.date)}${rrp.counterparties != null ? ` · ${numOrDash(rrp.counterparties)} طرفًا` : ""}${rrp.weekChange != null ? ` · تغير أسبوع محسوب ${signedMoney(rrp.weekChange)} مقابل ${esc(rrp.weekAgoDate || "")}` : ""}</span></p>` : ""}
    ${soma?.available ? `<p class="num">إجمالي SOMA ${money(soma.total)} <span class="muted small">بتاريخ ${esc(soma.date)}${soma.monthChange != null ? ` · تغير ~شهر محسوب ${signedMoney(soma.monthChange)} مقابل ${esc(soma.monthAgoDate || "")}` : ""}</span></p>` : ""}
    ${rrp?.available && !soma?.available ? `<p class="muted small">جزئي: حيازات SOMA متعذرة من المصدر الحين ولم تُخترع.</p>` : ""}
    ${soma?.available && !rrp?.available ? `<p class="muted small">جزئي: عمليات ON RRP متعذرة من المصدر الحين ولم تُخترع.</p>` : ""}
    <p class="muted small">ON RRP يعكس فائض سيولة يودعه أساسًا صناديق سوق المال وأطراف مؤهلة أخرى، وSOMA حيازات أوراق الفيدرالي أسبوعيًا لا إجمالي ميزانيته — سياق لا توقع.</p>
    ${rrp?.available ? `<p class="muted small">مصدر ON RRP: ${esc(rrp.source)}${staleNote(rrp, "بيانات ON RRP")}</p>` : ""}
    ${soma?.available ? `<p class="muted small">مصدر SOMA: ${esc(soma.source)}${staleNote(soma, "بيانات SOMA")}</p>` : ""}
    <p class="muted small">© Federal Reserve Bank of New York. Content from the New York Fed subject to the Terms of Use at newyorkfed.org.</p></div>`
    : unavailable(rrp, "سيولة الفيدرالي — ON RRP وحيازات SOMA"));
  const fsi = src.ofrFsi;
  cards.push(fsi?.available ? `<div class="method-item"><b>ضغط الأسواق المالية — OFR FSI</b>
    <p class="num" style="font-size:1.35rem;font-weight:800">${numOrDash(fsi.value)}</p>
    <p class="muted small">بتاريخ ${esc(fsi.date)} (ينشر بتأخر يومي عمل)${staleNote(fsi)}${fsi.weekChange != null ? ` · تغير أسبوع محسوب ${Number(fsi.weekChange) > 0 ? "+" : ""}${numOrDash(fsi.weekChange)} مقابل ${esc(fsi.weekAgoDate || "")}` : ""}. فوق الصفر ضغط أعلى من المتوسط التاريخي، ودونه أهدأ. مكونات: ائتمان ${numOrDash(fsi.credit)} · تمويل ${numOrDash(fsi.funding)} · تقلب ${numOrDash(fsi.volatility)} · تقييم أسهم ${numOrDash(fsi.equity)}.</p>
    <p class="muted small">المصدر: ${esc(fsi.source)} · المؤشر بحثي وقابل للمراجعة، ولا يعبّر عن موقف وزارة الخزانة الأمريكية أو سياستها.</p></div>`
    : unavailable(fsi, "ضغط الأسواق المالية — OFR FSI"));
  const ecbS = src.ecbStress;
  cards.push(ecbS?.available ? `<div class="method-item"><b>ضغط وفائدة منطقة اليورو — ECB</b>
    ${ecbS.stress?.euroArea ? `<p class="num">CISS منطقة اليورو ${numOrDash(ecbS.stress.euroArea.value)} <span class="muted small">بتاريخ ${esc(ecbS.stress.euroArea.date)}</span>${staleNote(ecbS.stress.euroArea)}</p>` : ""}
    ${ecbS.stress?.unitedStates ? `<p class="num">CISS أمريكا ${numOrDash(ecbS.stress.unitedStates.value)} <span class="muted small">بتاريخ ${esc(ecbS.stress.unitedStates.date)}</span>${staleNote(ecbS.stress.unitedStates)}</p>` : ""}
    ${ecbS.rates ? `<p class="num">إيداع ${numOrDash(ecbS.rates.deposit?.value)}% <span class="muted small">سارية من ${esc(ecbS.rates.deposit?.date || "—")}</span> · إعادة تمويل ${numOrDash(ecbS.rates.mainRefinancing?.value)}% <span class="muted small">سارية من ${esc(ecbS.rates.mainRefinancing?.date || "—")}</span> · إقراض حدّي ${numOrDash(ecbS.rates.marginalLending?.value)}% <span class="muted small">سارية من ${esc(ecbS.rates.marginalLending?.date || "—")}</span> · €STR ${numOrDash(ecbS.rates.estr?.value)}% <span class="muted small">بتاريخ ${esc(ecbS.rates.estr?.date || "—")}</span>${staleNote(ecbS.rates.estr, "بيانات €STR")}</p>${ecbS.rates.partial ? `<p class="muted small">${esc(ecbS.rates.partial)} ولم تُخترع.</p>` : ""}` : ""}
    ${ecbS.stress && !ecbS.rates ? `<p class="muted small">جزئي: أسعار فائدة ECB و€STR متعذرة من المصدر الحين ولم تُخترع.</p>` : ""}
    ${ecbS.rates && !ecbS.stress ? `<p class="muted small">جزئي: مؤشر CISS متعذر من المصدر الحين ولم يُخترع.</p>` : ""}
    ${ecbS.stress && (!ecbS.stress.euroArea || !ecbS.stress.unitedStates) ? `<p class="muted small">جزئي: إحدى قيمتي CISS متعذرة من المصدر ولم تُخترع.</p>` : ""}
    <p class="muted small">CISS من 0 هدوء إلى 1 ضغط شديد، ويُنشر أسبوعيًا بقيم يومية. أسعار الفائدة كما نُشرت، وأي تغير محسوب موسوم. بيانات ECB متاحة مجانًا من ECB نفسه.</p>
    <p class="muted small">المصدر: ${esc(ecbS.source)}</p></div>`
    : unavailable(ecbS, "ضغط وفائدة منطقة اليورو — ECB"));
  const bis = src.bisPolicy;
  cards.push(bis?.available && Array.isArray(bis.items) ? `<div class="method-item"><b>أسعار سياسة البنوك المركزية — BIS</b>
    ${bis.items.map((i) => `<p class="num">${esc(i.currency)} ${numOrDash(i.value)}%${i.spreadVsUsd != null ? ` <span class="muted small">فرق محسوب مقابل USD ${Number(i.spreadVsUsd) > 0 ? "+" : ""}${numOrDash(i.spreadVsUsd)} نقطة مئوية</span>` : ""} <span class="muted small">${esc(i.date)}</span></p>`).join("")}
    ${bis.items.length < 8 ? `<p class="muted small">جزئي: متاح ${bis.items.length} من 8 عملات — الغائبة متعذرة ولم تُخترع.</p>` : ""}${bis.stale ? `<p class="muted small">${staleNote(bis, "أسعار سياسة BIS")}</p>` : ""}
    <p class="muted small">تعريف سعر السياسة يختلف باختلاف البنك المركزي (منتصف نطاق هدف أو سعر إيداع مثلًا)، فالفرق تقريبي ولا يُحسب إلا بتاريخ مشاهدة واحد. فرق الفائدة سياق حمل العملة لا اتجاه مضمون، والتسميات العربية ليست ترجمة رسمية من BIS، وإحصاءاته متاحة مجانًا من BIS دون رسم إضافي عليها.</p>
    <p class="muted small">المصدر: ${esc(bis.source)}</p></div>`
    : unavailable(bis, "أسعار سياسة البنوك المركزية — BIS"));
  const boc = src.bankOfCanada;
  cards.push(boc?.available ? `<div class="method-item"><b>USD/CAD المرجعي اليومي — Bank of Canada</b>
    <p class="num">${numOrDash(boc.value)} <span class="muted small">متوسط يومي إرشادي بتاريخ ${esc(boc.date)}${staleNote(boc)}${boc.weekChangePct != null ? ` · تغير أسبوع محسوب ${Number(boc.weekChangePct) > 0 ? "+" : ""}${numOrDash(boc.weekChangePct)}% مقابل ${esc(boc.weekAgoDate || "")}` : ""} — ليس سعر تنفيذ، والبيان متاح مجانًا من Bank of Canada.</span></p>
    <p class="muted small">المصدر: ${esc(boc.source)}</p></div>`
    : unavailable(boc, "USD/CAD المرجعي اليومي — Bank of Canada"));
  box.innerHTML = `<div class="method-grid">${cards.join("")}</div>
    <p class="muted small">${fetchedLabel(ctx)}${ctx.partial ? " · " + esc(ctx.partial) : ""}${ctx.stale ? " · بيانات سابقة موسومة القدم: " + esc(ctx.reason || "") : ""}.</p>`;
}

// ── مصادر مجانية: COT وBLS وسياق السوق من الوسيط، وروابط خارجية ──
let freeSourcesPromise = null;
export function renderFreeSources({ $, esc, httpsUrl, fetchJSON, fmtTime, ago, tzDateFmt, FREE_SOURCE_GROUPS }) {
  const hub = $("#freeSourcesBox");
  if (hub && !hub.dataset.done) {
    hub.dataset.done = "1";
    hub.innerHTML = FREE_SOURCE_GROUPS.map((g) => `
      <h3 class="method-sub">${esc(g.title)}</h3>
      <div class="method-grid">${g.links.map((l) => {
        const url = httpsUrl(l.url);
        return `<div class="method-item"><b>${url
          ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(l.name)} ↗</a>`
          : esc(l.name)}</b><p>${esc(l.use)}</p><p class="muted small">الحد: ${esc(l.limit)}</p></div>`;
      }).join("")}</div>`).join("");
  }
  if (freeSourcesPromise) return;
  const signed = (v) => v == null || !isFinite(Number(v)) ? "—"
    : `${Number(v) > 0 ? "+" : ""}${Math.round(Number(v)).toLocaleString("en-US")}`;
  const numOrDash = (v, suffix = "") => v == null || !isFinite(Number(v)) ? "—"
    : esc(String(Number(v))) + suffix;
  const fetchedLabel = (j) => isFinite(Number(j?.fetchedAt)) && Number(j.fetchedAt) > 0
    ? `جُلب ${fmtTime(Number(j.fetchedAt))} بتوقيت مسقط (${ago(Number(j.fetchedAt))})`
    : "وقت الجلب غير مؤكد";
  freeSourcesPromise = Promise.allSettled([
    fetchJSON("/api/market?kind=cot", 20000),
    fetchJSON("/api/market?kind=bls", 20000),
    fetchJSON("/api/market?kind=context", 35000),
  ]).then(([cotR, blsR, ctxR]) => {
    const ctx = ctxR.status === "fulfilled" ? ctxR.value : null;
    renderMarketContext(ctx, fetchedLabel, numOrDash, { $, esc, httpsUrl, tzDateFmt });
    const cotBox = $("#cotBox"), blsBox = $("#blsBox");
    const cot = cotR.status === "fulfilled" ? cotR.value : null;
    if (cotBox) {
      if (cot?.available && Array.isArray(cot.items) && cot.items.length) {
        cotBox.innerHTML = `<div class="table-wrap"><table class="mtf-table cot-table">
          <thead><tr><th>السوق</th><th>صافي المركز (عقد) — أساسه موضح في الصف</th><th>% من الاهتمام المفتوح (نفس الأساس)</th>
          <th>تغير ~أسبوع</th><th>نسبة مئوية تاريخية</th><th>تاريخ المراكز</th></tr></thead>
          <tbody>${cot.items.map((i) => `<tr>
            <td><b class="num">${esc(i.symbol)}</b> ${esc(i.label)}${i.inverted ? ` <span class="badge flat">معكوس: الصافي والنسبة لعقد ${esc(i.contractCurrency || "العملة المقابلة")}</span>` : ""}<br><span class="muted small">${esc(i.category)}${i.netBasis ? " · " + esc(i.netBasis) : ""}${i.stale ? ` · <span class="badge flat">تقرير قديم · ${numOrDash(i.ageDays)} يوم</span>` : ""}</span></td>
            <td class="num">${signed(i.net)}</td>
            <td class="num">${i.netPctOi == null || !isFinite(Number(i.netPctOi)) ? "—" : (Number(i.netPctOi) > 0 ? "+" : "") + numOrDash(i.netPctOi, "%")}</td>
            <td class="num">${signed(i.weekChangeNet)}${i.weekAgoDate ? `<br><span class="muted small">مقابل ${esc(i.weekAgoDate)}</span>` : ""}</td>
            <td class="num">${numOrDash(i.percentile, "%")}${i.historyReports ? `<br><span class="muted small">من ${numOrDash(i.historyReports)} تقريرًا</span>` : ""}</td>
            <td class="num">${esc(i.reportDate)}</td></tr>`).join("")}</tbody></table></div>
          <p class="muted small">المصدر: ${esc(cot.source || "CFTC, Commitments of Traders")} · ${fetchedLabel(cot)}${cot.partial ? " · " + esc(cot.partial) : ""}${cot.stale ? " · بيانات سابقة موسومة القدم: " + esc(cot.reason || "") : ""}. النسبة المئوية: موقع صافي المركز الحالي ضمن عدد التقارير المجلوبة بجانب كل صف.</p>`;
      } else {
        cotBox.innerHTML = `<p class="muted">تعذّر جلب بيانات CFTC COT الحين${cot?.reason ? ": " + esc(cot.reason) : ""} — لا أرقام مخترعة، أعد فتح الأدوات لاحقًا.</p>`;
      }
    }
    const bls = blsR.status === "fulfilled" ? blsR.value : null;
    if (blsBox) {
      if (bls?.available && Array.isArray(bls.items) && bls.items.length) {
        blsBox.innerHTML = `<div class="method-grid">${bls.items.map((i) => `
          <div class="method-item"><b>${esc(i.label)}</b>
          <p class="num" style="font-size:1.35rem;font-weight:800">${numOrDash(i.value)} ${esc(i.unit)}</p>
          <p class="muted small">فترة البيانات: <span class="num">${esc(i.period)}</span>${i.stale ? ` <span class="badge flat">قديمة · ${numOrDash(i.ageDays)} يوم بعد نهاية الفترة</span>` : ""}${i.note ? " · " + esc(i.note) : ""}</p></div>`).join("")}</div>
          ${bls.partial ? `<p class="muted small">${esc(bls.partial)}.</p>` : ""}
          <p class="muted small">المصدر: ${esc(bls.source || "U.S. Bureau of Labor Statistics (BLS)")} · ${fetchedLabel(bls)}${bls.stale ? " · بيانات سابقة موسومة القدم: " + esc(bls.reason || "") : ""}.</p>`;
      } else {
        blsBox.innerHTML = `<p class="muted">تعذّر جلب بيانات BLS الحين${bls?.reason ? ": " + esc(bls.reason) : ""} — لا أرقام مخترعة، أعد فتح الأدوات لاحقًا.</p>`;
      }
    }
    if (!cot?.available || !bls?.available || !ctx?.available || ctx?.partial) freeSourcesPromise = null;
  }).catch(() => { freeSourcesPromise = null; });
}
