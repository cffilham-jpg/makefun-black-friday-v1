// Doorbuster Desk — app logic: routing, filtering, sorting and rendering.
// Data lives in data.js. Everything here runs from the site's own files.
import { DEALS } from "./data.js";

const rootEl = document.getElementById("appRoot");
const statsEl = document.getElementById("headerStats");

const CATEGORY_ICONS = {
  "TVs": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M9 21h6"/></svg>',
  "Laptops": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="4" width="14" height="11" rx="1.5"/><path d="M3 19h18"/></svg>',
  "Headphones & Audio": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/></svg>',
  "Gaming": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-1a4 4 0 0 1 4-4z"/><path d="M7 12v3M5.5 13.5h3"/><circle cx="16.5" cy="12.5" r="0.6" fill="currentColor"/><circle cx="18.5" cy="14.5" r="0.6" fill="currentColor"/></svg>',
  "Phones & Tablets": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>',
  "Smart Home": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><circle cx="12" cy="14" r="2"/></svg>',
  "Kitchen": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3v7a2 2 0 0 0 2 2v9M6 3v4M10 3v4a2 2 0 0 1-2 2M17 3c-1.5 2-2 4.5-2 7h2v11"/></svg>',
  "Toys & Games": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/></svg>',
  "Wearables": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="7" width="10" height="10" rx="3"/><path d="M10 7V3h4v4M10 21v-4h4v4M12 10v2l1.5 1.5"/></svg>',
  "Cameras": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M9 7l1.5-2.5h3L15 7"/></svg>'
};

const FALLBACK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5"/></svg>';

function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
}

function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

function signalFor(deal) {
  const pct = discountPct(deal);
  if (deal.signalEvidence) {
    return { label: "Record low", cls: "signal-record", evidence: 'Source said: "' + deal.signalEvidence + '" — ' + deal.source };
  }
  const ev = pct + "% below the " + money(deal.usual) + " usual price listed at " + deal.store;
  if (pct >= 45) return { label: "Strong price", cls: "signal-strong", evidence: ev };
  if (pct >= 30) return { label: "Solid deal", cls: "signal-solid", evidence: ev };
  if (pct >= 15) return { label: "Routine sale", cls: "signal-routine", evidence: ev };
  return { label: "Modest cut", cls: "signal-modest", evidence: ev };
}

function friendlyTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function categoriesWithCounts() {
  const counts = new Map();
  for (const d of DEALS) counts.set(d.category, (counts.get(d.category) || 0) + 1);
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

function storesList() {
  return [...new Set(DEALS.map((d) => d.store))].sort();
}

function renderHeaderStats() {
  const times = DEALS.map((d) => d.checkedUtc).sort();
  const stores = storesList().length;
  const cats = categoriesWithCounts().length;
  statsEl.innerHTML =
    '<span class="stat-chip">' + DEALS.length + " deals checked</span>" +
    '<span class="stat-chip">' + stores + " stores</span>" +
    '<span class="stat-chip">' + cats + " categories</span>" +
    '<span class="stat-chip">Prices checked ' + friendlyTime(times[0]) + " – " + friendlyTime(times[times.length - 1]) + "</span>";
}

const state = { q: "", cat: "All", store: "All", min: 0, sort: "discount" };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (q) {
      const hay = (d.product + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (state.sort === "discount") list.sort((a, b) => discountPct(b) - discountPct(a));
  else if (state.sort === "price-asc") list.sort((a, b) => a.sale - b.sale);
  else if (state.sort === "price-desc") list.sort((a, b) => b.sale - a.sale);
  else if (state.sort === "recent") list.sort((a, b) => b.checkedUtc.localeCompare(a.checkedUtc));
  return list;
}

function syncHash() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat !== "All") p.set("cat", state.cat);
  if (state.store !== "All") p.set("store", state.store);
  if (state.min > 0) p.set("min", String(state.min));
  if (state.sort !== "discount") p.set("sort", state.sort);
  const qs = p.toString();
  const next = "#/" + (qs ? "?" + qs : "");
  if (location.hash !== next) history.replaceState(null, "", next);
}

function readHashQuery() {
  const h = location.hash;
  const qi = h.indexOf("?");
  const p = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : "");
  state.q = p.get("q") || "";
  state.cat = p.get("cat") || "All";
  state.store = p.get("store") || "All";
  state.min = Number(p.get("min") || 0);
  state.sort = p.get("sort") || "discount";
}

function cardHtml(deal) {
  const pct = discountPct(deal);
  const sig = signalFor(deal);
  const icon = CATEGORY_ICONS[deal.category] || FALLBACK_ICON;
  const saved = money(Math.round((deal.usual - deal.sale) * 100) / 100);
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="cat-badge">' + icon + escapeHtml(deal.category) + '</span>' +
    '<span class="discount-badge">-' + pct + "%</span></div>" +
    '<h3><a href="#/deal/' + deal.id + '">' + escapeHtml(deal.product) + "</a></h3>" +
    '<div class="store-line">at ' + escapeHtml(deal.store) + "</div>" +
    '<div class="price-row"><span class="sale-price">' + money(deal.sale) + '</span>' +
    '<span class="usual-price">' + money(deal.usual) + "</span>" +
    '<span class="save-line">Save ' + saved + "</span></div>" +
    '<div><span class="signal ' + sig.cls + '">' + sig.label + "</span></div>" +
    '<p class="checked-line">Checked ' + friendlyTime(deal.checkedUtc) + " · price read at " + escapeHtml(deal.source) + "</p>" +
    '<div class="card-actions">' +
    '<a class="btn btn-store" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + escapeHtml(deal.store) + "</a>" +
    '<a class="btn btn-detail" href="#/deal/' + deal.id + '">Details</a>' +
    "</div></article>"
  );
}

function methodHtml() {
  const bySource = new Map();
  for (const d of DEALS) {
    if (!bySource.has(d.source)) bySource.set(d.source, { count: 0, url: d.sourceUrl, times: [] });
    const e = bySource.get(d.source);
    e.count += 1;
    e.times.push(d.checkedUtc);
  }
  let items = "";
  for (const [name, e] of bySource) {
    const t = e.times.sort();
    items += "<li><strong>" + escapeHtml(name) + "</strong> — " + e.count + " deals, read " + friendlyTime(t[0]) + ' (<a href="' + e.url + '" target="_blank" rel="noopener">source page</a>)</li>';
  }
  return (
    '<section class="method"><h2>How prices were checked</h2>' +
    "<p>Every deal on this page was found by reading a deals source on 27 Nov 2026. A deal is listed only when the source showed all five things: the product, the store, the sale price, the usual price, and a link to the product at that store. The moment each source page was read is stamped on every card as its check time.</p>" +
    "<ul>" + items + "</ul>" +
    "<p>Each deal also carries an honest signal. When the source itself called a price a record or all-time low, the card says <strong>Record low</strong> and quotes the source. Otherwise the signal is computed from the two prices: 45% or more off is a <strong>Strong price</strong>, 30–44% a <strong>Solid deal</strong>, 15–29% a <strong>Routine sale</strong>, and under 15% a <strong>Modest cut</strong>.</p>" +
    '<p class="disclaimer">Prices change fast during Black Friday and Cyber Monday, and stock runs out. The price on the store page when you click through is the final one — check it before you buy.</p></section>'
  );
}

function renderHome() {
  const cats = categoriesWithCounts();
  const stores = storesList();
  let chips = '<button class="chip' + (state.cat === "All" ? " active" : "") + '" data-cat="All">All <span class="count">' + DEALS.length + "</span></button>";
  for (const [name, count] of cats) {
    chips += '<button class="chip' + (state.cat === name ? " active" : "") + '" data-cat="' + escapeHtml(name) + '">' + escapeHtml(name) + ' <span class="count">' + count + "</span></button>";
  }
  let storeOpts = '<option value="All"' + (state.store === "All" ? " selected" : "") + ">All stores</option>";
  for (const s of stores) storeOpts += '<option value="' + escapeHtml(s) + '"' + (state.store === s ? " selected" : "") + ">" + escapeHtml(s) + "</option>";
  const minOpts = [[0, "Any discount"], [25, "25%+ off"], [40, "40%+ off"], [50, "50%+ off"], [60, "60%+ off"]]
    .map(([v, label]) => '<option value="' + v + '"' + (state.min === v ? " selected" : "") + ">" + label + "</option>").join("");
  const sortOpts = [["discount", "Biggest discount"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["recent", "Recently checked"]]
    .map(([v, label]) => '<option value="' + v + '"' + (state.sort === v ? " selected" : "") + ">" + label + "</option>").join("");

  rootEl.innerHTML =
    '<div class="filter-bar">' +
    '<div class="search-row"><div class="search-box"><input id="searchInput" type="search" placeholder="Search products, stores, categories…" value="' + escapeHtml(state.q) + '" aria-label="Search deals"></div>' +
    '<div class="selects">' +
    '<select id="storeSelect" aria-label="Filter by store">' + storeOpts + "</select>" +
    '<select id="minSelect" aria-label="Minimum discount">' + minOpts + "</select>" +
    '<select id="sortSelect" aria-label="Sort deals">' + sortOpts + "</select>" +
    "</div></div>" +
    '<div class="chips" id="catChips">' + chips + "</div>" +
    '<p class="results-line" id="resultsLine"></p></div>' +
    '<div id="resultsArea"></div>' +
    methodHtml();

  document.getElementById("searchInput").addEventListener("input", (e) => { state.q = e.target.value; syncHash(); renderResults(); });
  document.getElementById("storeSelect").addEventListener("change", (e) => { state.store = e.target.value; syncHash(); renderResults(); });
  document.getElementById("minSelect").addEventListener("change", (e) => { state.min = Number(e.target.value); syncHash(); renderResults(); });
  document.getElementById("sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; syncHash(); renderResults(); });
  document.getElementById("catChips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.cat = btn.getAttribute("data-cat");
    syncHash();
    renderHome();
  });
  renderResults();
}

function renderResults() {
  const area = document.getElementById("resultsArea");
  const line = document.getElementById("resultsLine");
  if (!area) return;
  const list = applyFilters();
  line.textContent = "Showing " + list.length + " of " + DEALS.length + " deals";
  if (list.length === 0) {
    area.innerHTML =
      '<div class="empty-state"><h2>No deals match those filters</h2>' +
      "<p>Try a different search, or clear the filters to see all " + DEALS.length + " checked deals again.</p>" +
      '<button class="btn btn-detail" id="resetBtn">Reset all filters</button></div>';
    document.getElementById("resetBtn").addEventListener("click", () => {
      state.q = ""; state.cat = "All"; state.store = "All"; state.min = 0; state.sort = "discount";
      syncHash(); renderHome();
    });
    return;
  }
  area.innerHTML = '<div class="grid">' + list.map(cardHtml).join("") + "</div>";
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    rootEl.innerHTML = '<div class="detail"><a class="back-link" href="#/">← Back to all deals</a><div class="empty-state"><h2>Deal not found</h2><p>That deal is not on the desk. It may have sold out or the link is wrong.</p></div></div>';
    return;
  }
  const pct = discountPct(deal);
  const sig = signalFor(deal);
  const icon = CATEGORY_ICONS[deal.category] || FALLBACK_ICON;
  const saved = money(Math.round((deal.usual - deal.sale) * 100) / 100);
  rootEl.innerHTML =
    '<div class="detail"><a class="back-link" href="#/">← Back to all deals</a>' +
    '<article class="detail-card">' +
    '<span class="cat-badge">' + icon + escapeHtml(deal.category) + "</span>" +
    "<h2>" + escapeHtml(deal.product) + "</h2>" +
    '<div class="store-line">at ' + escapeHtml(deal.store) + "</div>" +
    '<div class="price-row" style="margin-top:10px"><span class="big-sale">' + money(deal.sale) + '</span>' +
    '<span class="usual-price">' + money(deal.usual) + "</span>" +
    '<span class="discount-badge">-' + pct + "%</span>" +
    '<span class="save-line">Save ' + saved + "</span></div>" +
    '<div style="margin-top:8px"><span class="signal ' + sig.cls + '">' + sig.label + "</span></div>" +
    '<div class="evidence-box"><strong>Why this signal:</strong> ' + escapeHtml(sig.evidence) + "</div>" +
    '<dl class="detail-grid">' +
    "<div><dt>Store</dt><dd>" + escapeHtml(deal.store) + "</dd></div>" +
    "<div><dt>Category</dt><dd>" + escapeHtml(deal.category) + "</dd></div>" +
    "<div><dt>Sale price</dt><dd>" + money(deal.sale) + "</dd></div>" +
    "<div><dt>Usual price</dt><dd>" + money(deal.usual) + "</dd></div>" +
    "<div><dt>Discount</dt><dd>" + pct + "% off (" + saved + " saved)</dd></div>" +
    "<div><dt>Price read at</dt><dd>" + escapeHtml(deal.source) + "</dd></div>" +
    "<div><dt>Checked (UTC)</dt><dd>" + deal.checkedUtc + "</dd></div>" +
    "<div><dt>Checked</dt><dd>" + friendlyTime(deal.checkedUtc) + "</dd></div>" +
    "</dl>" +
    '<div class="card-actions" style="margin-top:14px">' +
    '<a class="btn btn-store" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + escapeHtml(deal.store) + "</a>" +
    '<a class="btn" href="' + deal.sourceUrl + '" target="_blank" rel="noopener">Read the source at ' + escapeHtml(deal.source) + "</a>" +
    "</div>" +
    '<p class="disclaimer" style="margin-top:14px">Prices change fast during Black Friday and Cyber Monday. The price on the store page is the final one — check it before you buy.</p>' +
    "</article></div>";
  window.scrollTo(0, 0);
}

function route() {
  const h = location.hash || "#/";
  const m = h.match(/^#\/deal\/(.+)$/);
  if (m) { renderDetail(decodeURIComponent(m[1])); return; }
  readHashQuery();
  renderHome();
}

renderHeaderStats();
window.addEventListener("hashchange", route);
route();
