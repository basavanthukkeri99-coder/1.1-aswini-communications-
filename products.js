/* Netlify Function: reads the Google Sheet and returns the catalogue as JSON.
   Sheet  : Ashwini Communications - Master Data Sheet
   Tabs   : Mobiles, Accessories
   Cache  : 60 seconds in memory + CDN header
*/
const SHEET_ID = "1PdBeY38yVajpArGnEcB5CgD8U6G7ch6Q";
const BASE = "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/gviz/tq?tqx=out:csv&sheet=";
const URL_MOBILES = BASE + "Mobiles";
const URL_ACCESSORIES = BASE + "Accessories";
const URL_REPAIRS = BASE + "Repairs";

const TTL = 60 * 1000;
let cache = { at: 0, data: null };

/* ---------- tiny CSV parser (handles quoted fields, commas, CRLF) ---------- */
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch !== "\r") field += ch;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim() !== ""));
}

function truthy(v) {
  const s = String(v == null ? "" : v).trim().toUpperCase();
  return s === "TRUE" || s === "1" || s === "YES" || s === "Y" || s === "✅" || s === "☑";
}

function num(v) {
  const n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
}

function bandOf(price) {
  if (!price) return "";
  if (price < 8000) return "b1";
  if (price < 15000) return "b2";
  if (price < 25000) return "b3";
  return "b4";
}


function hasColumn(csvText, col) {
  if (!csvText) return false;
  var first = csvText.split("\n")[0].toLowerCase().replace(/"/g, "");
  return first.split(",").map(function (c) { return c.trim(); }).indexOf(col) > -1;
}

function toObjects(rows) {
  if (!rows.length) return [];
  const head = rows[0].map(h => String(h).trim().toLowerCase());
  return rows.slice(1).map(r => {
    const o = {};
    head.forEach((h, i) => { o[h] = (r[i] == null ? "" : String(r[i]).trim()); });
    return o;
  });
}

function mapMobile(o) {
  let price = num(o.price);
  const mrp = num(o.mrp) || price;
  const colours = (o.colours || "").split("|").map(s => s.trim()).filter(Boolean);
  // new sheet layout: v1_ram / v1_storage / v1_price / v1_show  (up to 4 variants)
  var vlist = [];
  for (var i = 1; i <= 4; i++) {
    var ram = (o["v" + i + "_ram"] || "").trim();
    var sto = (o["v" + i + "_storage"] || "").trim();
    var pr = num(o["v" + i + "_price"]);
    var show = o["v" + i + "_show"];
    if (!ram && !sto && !pr) continue;
    if (show !== undefined && String(show).trim() !== "" && !truthy(show)) continue;
    vlist.push({ ram: ram, storage: sto, price: pr || price });
  }

  const variants = (o.variants || "").split("|").map(s => s.trim()).filter(Boolean).map(v => {
    const m = v.match(/^(.*?)=(.*)$/);
    if (!m) return null;
    const label = m[1].trim();
    const p = num(m[2]);
    let ram = "", storage = "";
    if (label.indexOf("+") > -1) {
      const parts = label.split("+");
      ram = (parts[0] || "").trim() + " GB";
      storage = (parts[1] || "").trim() + " GB";
    }
    return { ram: ram, storage: storage, price: p || price };
  }).filter(Boolean);

  if (!price) {
    for (var k = 1; k <= 4; k++) {
      var pp = num(o["v" + k + "_price"]);
      if (pp) { price = pp; break; }
    }
  }

  return {
    id: o.slug,
    name: o.name,
    brand: o.brand,
    band: bandOf(price),
    price: price,
    mrp: mrp,
    colors: colours,
    variants: vlist.length ? vlist : variants,
    specs: {
      display: o.display || "",
      processor: o.processor || "",
      camera: o.camera || "",
      battery: o.battery || "",
      os: o.os || ""
    },
    popular: truthy(o.featured),
    inStock: truthy(o.in_stock)
  };
}

function mapRepair(o) {
  return {
    id: o.slug,
    name: o.name,
    description: o.description || "",
    price: num(o.price_from),
    inStock: true
  };
}

function mapAccessory(o) {
  return {
    id: o.slug,
    name: o.name,
    category: o.category,
    price: num(o.price),
    inStock: truthy(o.in_stock)
  };
}

async function grab(url) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error("sheet fetch failed " + res.status + " " + url);
  return res.text();
}

function reply(payload, status) {
  return {
    statusCode: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300"
    },
    body: JSON.stringify(payload)
  };
}

exports.handler = async function () {
  if (cache.data && Date.now() - cache.at < TTL) return reply(cache.data);

  try {
    const [mobText, accText, repText] = await Promise.all([
      grab(URL_MOBILES),
      grab(URL_ACCESSORIES),
      grab(URL_REPAIRS).catch(function () { return ""; })   // tab is optional
    ]);
    const products = toObjects(parseCSV(mobText))
      .filter(o => truthy(o.publish) && o.slug && o.name)
      .map(mapMobile);
    const accessories = hasColumn(accText, "category")
      ? toObjects(parseCSV(accText)).filter(o => truthy(o.publish) && o.slug && o.name).map(mapAccessory)
      : [];

    const repairs = hasColumn(repText, "description")
      ? toObjects(parseCSV(repText)).filter(o => truthy(o.publish) && o.slug && o.name).map(mapRepair)
      : [];

    const data = { updated: new Date().toISOString(), count: products.length,
                   products, accessories, repairs };
    cache = { at: Date.now(), data };
    return reply(data);
  } catch (err) {
    // serve the last good copy rather than an empty catalogue
    if (cache.data) return reply(cache.data);
    return reply({ error: String(err && err.message || err), products: [], accessories: [], repairs: [] }, 200);
  }
};
