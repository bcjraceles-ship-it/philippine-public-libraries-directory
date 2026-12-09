
const DATA_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ5wpHtZ5CKMIzshvM2GdygD5mGP0q41dfzwBWGFN1cjIosxqVbGPHgWkdZMSwep8YND_rMba2WH2-j/pub?gid=1764217211&single=true&output=csv";

let libraries = [];
let filteredLibraries = [];

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i++;
      row.push(cell.trim());

      if (row.some(value => value !== "")) rows.push(row);

      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell.trim());

  if (row.some(value => value !== "")) rows.push(row);

  return rows;
}

function normalizeHeader(value) {
  return String(value || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toUpperCase();
}

function loadLibraries(rows) {
  const headers = rows[0].map(normalizeHeader);
  const index = name => headers.indexOf(name);

  const fields = {
    id: index("PHILIPPINE PUBLIC LIBRARY ID"),
    region: index("REGION"),
    province: index("PROVINCE"),
    municipality: index("MUNICIPALITY/CITY"),
    name: index("NAME OF LIBRARY"),
    type: index("TYPE OF PUBLIC LIBRARY"),
    address: index("COMPLETE OFFICIAL ADDRESS"),
    email: index("OFFICIAL EMAIL ADDRESS OF THE LIBRARY"),
    hours: index("OPERATING HOURS"),
    website: index("OFFICIAL WEBSITE"),
    status: index("STATUS (BASED ON 2024 DIRECTORY)")
  };

  if (fields.name === -1 || fields.region === -1) {
    throw new Error(
      "Required columns were not found. Please check the PUBLIC_DIRECTORY_UPDATED headers."
    );
  }

  return rows.slice(1)
    .map(row => ({
      id: fields.id === -1 ? "" : row[fields.id] || "",
      region: row[fields.region] || "",
      province: fields.province === -1 ? "" : row[fields.province] || "",
      municipality: fields.municipality === -1 ? "" : row[fields.municipality] || "",
      name: row[fields.name] || "",
      type: fields.type === -1 ? "" : row[fields.type] || "",
      address: fields.address === -1 ? "" : row[fields.address] || "",
      email: fields.email === -1 ? "" : row[fields.email] || "",
      hours: fields.hours === -1 ? "" : row[fields.hours] || "",
      website: fields.website === -1 ? "" : row[fields.website] || "",
      status: fields.status === -1 ? "" : row[fields.status] || ""
    }))
    .filter(library => library.name.trim() !== "");
}

function uniqueCount(field) {
  return new Set(
    libraries.map(item => item[field].trim()).filter(Boolean)
  ).size;
}

function getStatusClass(status) {
  const value = String(status || "").trim().toUpperCase();

  if (value === "ACTIVE") return "status-active";
  if (value === "INACTIVE") return "status-inactive";
  if (value === "CLOSED") return "status-closed";

  return "status-default";
}

function createWebsite() {
  document.title = "Philippine Public Libraries Directory";

  const styles = `
    * { box-sizing: border-box; }

    body {
      margin: 0;
      font-family: Arial, Helvetica, sans-serif;
      color: #243247;
      background: #f4f6f9;
    }

    .topbar {
      background: #102d50;
      color: white;
      padding: 13px 6%;
      font-size: 13px;
      letter-spacing: .3px;
    }

    .hero {
      background: linear-gradient(120deg, #102d50, #174c78);
      color: white;
      padding: 45px 6% 70px;
    }

    .hero-inner, .main {
      max-width: 1180px;
      margin: auto;
    }

    .brand {
      font-size: 13px;
      font-weight: bold;
      letter-spacing: 1.5px;
      color: #d7e5f3;
      margin-bottom: 18px;
    }

    .hero h1 {
      font-size: clamp(28px, 4vw, 43px);
      line-height: 1.15;
      margin: 0 0 13px;
    }

    .hero p {
      max-width: 720px;
      color: #e1eaf3;
      line-height: 1.7;
      margin: 0;
      font-size: 16px;
    }

    .main {
      padding: 0 22px 55px;
      margin-top: -34px;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      margin-bottom: 42px;
    }

    .stat-card {
      background: white;
      border: 1px solid #e1e7ee;
      border-top: 4px solid #c6a35a;
      border-radius: 7px;
      padding: 24px;
      box-shadow: 0 5px 18px rgba(16,45,80,.07);
    }

    .stat-number {
      color: #123b63;
      font-size: 34px;
      font-weight: 700;
      margin-bottom: 7px;
    }

    .stat-label {
      color: #667589;
      font-size: 13px;
      font-weight: bold;
      letter-spacing: .5px;
      text-transform: uppercase;
    }

    .section-heading {
      margin-bottom: 22px;
    }

    .section-heading h2 {
      color: #153b60;
      font-size: 27px;
      margin: 0 0 9px;
    }

    .section-heading p {
      color: #68788b;
      line-height: 1.6;
      margin: 0;
    }

    .search-panel {
      background: white;
      padding: 23px;
      border: 1px solid #e1e7ee;
      border-radius: 8px;
      margin-bottom: 22px;
    }

    .search-input {
      width: 100%;
      padding: 16px 17px;
      border: 1px solid #cbd5df;
      border-radius: 5px;
      font-size: 15px;
      outline: none;
      color: #243247;
    }

    .search-input:focus, .filter:focus {
      border-color: #1c5d91;
      box-shadow: 0 0 0 3px rgba(28,93,145,.10);
    }

    .filters {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 13px;
      margin-top: 13px;
    }

    .filter {
      width: 100%;
      padding: 13px;
      border: 1px solid #cbd5df;
      border-radius: 5px;
      background: white;
      font-size: 14px;
      color: #35465a;
    }

    .results-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin: 20px 0;
    }

    .result-count {
      font-size: 14px;
      color: #64748b;
    }

    .download-btn {
      border: 0;
      border-radius: 5px;
      background: #153f66;
      color: white;
      padding: 12px 17px;
      font-size: 13px;
      font-weight: bold;
      cursor: pointer;
    }

    .download-btn:hover {
      background: #205985;
    }

    .library-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 17px;
    }

    .library-card {
      background: white;
      border: 1px solid #e1e7ee;
      border-radius: 7px;
      padding: 22px;
      box-shadow: 0 3px 12px rgba(16,45,80,.04);
    }

    .library-card h3 {
      font-size: 18px;
      line-height: 1.4;
      color: #153b60;
      margin: 0 0 9px;
    }

    .library-id {
      display: block;
      color: #7a8797;
      font-size: 12px;
      margin-bottom: 13px;
      letter-spacing: .3px;
    }

    .location-tag {
      display: inline-block;
      background: #edf3f8;
      color: #285477;
      padding: 5px 9px;
      border-radius: 3px;
      font-size: 11px;
      font-weight: bold;
      margin: 0 5px 12px 0;
    }

    .info-row {
      padding: 10px 0;
      border-top: 1px solid #edf0f3;
      font-size: 13px;
      line-height: 1.55;
      overflow-wrap: anywhere;
    }

    .info-label {
      display: block;
      color: #7a8797;
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: .5px;
      margin-bottom: 3px;
    }

    .info-value {
      color: #34465a;
    }

    .email-link, .website-link {
      color: #145c91;
      text-decoration: none;
      font-weight: bold;
      overflow-wrap: anywhere;
    }

    .email-link:hover, .website-link:hover {
      text-decoration: underline;
    }

    .status-tag {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 50px;
      font-size: 11px;
      font-weight: bold;
      letter-spacing: .5px;
    }

    .status-active {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .status-inactive {
      background: #fef3c7;
      color: #92400e;
    }

    .status-closed {
      background: #fee2e2;
      color: #b91c1c;
    }

    .status-default {
      background: #edf0f3;
      color: #475569;
    }

    .empty-state {
      background: white;
      padding: 38px 20px;
      border: 1px solid #e1e7ee;
      border-radius: 7px;
      text-align: center;
      color: #6b7b8d;
      grid-column: 1 / -1;
    }

    .footer {
      background: #102d50;
      color: #dce6ef;
      text-align: center;
      padding: 27px 20px;
      font-size: 12px;
      line-height: 1.7;
    }

    .footer strong { color: white; }

    @media(max-width: 700px) {
      .stats { grid-template-columns: 1fr; gap: 11px; }
      .stat-card { padding: 18px; }
      .stat-number { font-size: 29px; }
      .library-grid { grid-template-columns: 1fr; }
      .filters { grid-template-columns: 1fr; }
      .hero { padding: 35px 22px 60px; }
      .main { padding-left: 15px; padding-right: 15px; }
    }
  `;

  document.getElementById("directory-styles")?.remove();

  const styleElement = document.createElement("style");
  styleElement.id = "directory-styles";
  styleElement.textContent = styles;
  document.head.appendChild(styleElement);

  document.body.innerHTML = `
    <div class="topbar">
      PHILIPPINE PUBLIC LIBRARIES DIRECTORY
    </div>

    <header class="hero">
      <div class="hero-inner">
        <div class="brand">NATIONAL PUBLIC LIBRARY DIRECTORY</div>
        <h1>Philippine Public Libraries Directory</h1>
        <p>
          Connecting communities to public libraries across the Philippines.
          Find library locations and official contact information through
          this national directory.
        </p>
      </div>
    </header>

    <main class="main">
      <section class="stats">
        <div class="stat-card">
          <div class="stat-number" id="library-total">—</div>
          <div class="stat-label">Libraries Listed</div>
        </div>

        <div class="stat-card">
          <div class="stat-number" id="region-total">—</div>
          <div class="stat-label">Regions Represented</div>
        </div>

        <div class="stat-card">
          <div class="stat-number" id="province-total">—</div>
          <div class="stat-label">Provinces Represented</div>
        </div>
      </section>

      <section>
        <div class="section-heading">
          <h2>Find a Public Library in the Philippines</h2>
          <p>
            Search and browse public libraries by library name, region,
            province, city or municipality.
          </p>
        </div>

        <div class="search-panel">
          <input
            class="search-input"
            id="search-input"
            type="search"
            placeholder="Search library name, city, municipality, address, or PPLID..."
            aria-label="Search public libraries"
          />

          <div class="filters">
            <select class="filter" id="region-filter">
              <option value="">All Regions</option>
            </select>

            <select class="filter" id="province-filter">
              <option value="">All Provinces</option>
            </select>
          </div>
        </div>

        <div class="results-toolbar">
          <div class="result-count" id="result-count">
            Loading directory...
          </div>

          <button class="download-btn" id="download-btn">
            Download Directory (CSV)
          </button>
        </div>

        <div class="library-grid" id="library-results">
          <div class="empty-state">
            Loading public library information...
          </div>
        </div>
      </section>
    </main>

    <footer class="footer">
      <strong>Philippine Public Libraries Directory</strong><br>
      A public information directory of libraries in the Philippines.<br>
      Data is subject to updates and verification by the concerned institutions.
    </footer>
  `;

  document.getElementById("search-input")
    .addEventListener("input", renderResults);

  document.getElementById("region-filter")
    .addEventListener("change", () => {
      updateProvinceOptions();
      renderResults();
    });

  document.getElementById("province-filter")
    .addEventListener("change", renderResults);

  document.getElementById("download-btn")
    .addEventListener("click", downloadDirectory);

  updateStatistics();
  populateRegionOptions();
  updateProvinceOptions();
  renderResults();
}

function updateStatistics() {
  document.getElementById("library-total").textContent =
    libraries.length.toLocaleString();

  document.getElementById("region-total").textContent =
    uniqueCount("region").toLocaleString();

  document.getElementById("province-total").textContent =
    uniqueCount("province").toLocaleString();
}

function populateRegionOptions() {
  const select = document.getElementById("region-filter");

  const regions = [...new Set(
    libraries.map(item => item.region.trim()).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  select.innerHTML = '<option value="">All Regions</option>' +
    regions.map(region =>
      `<option value="${escapeHTML(region)}">${escapeHTML(region)}</option>`
    ).join("");
}

function updateProvinceOptions() {
  const region = document.getElementById("region-filter").value;
  const select = document.getElementById("province-filter");
  const previousValue = select.value;

  const provinces = [...new Set(
    libraries
      .filter(item => !region || item.region === region)
      .map(item => item.province.trim())
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  select.innerHTML = '<option value="">All Provinces</option>' +
    provinces.map(province =>
      `<option value="${escapeHTML(province)}">${escapeHTML(province)}</option>`
    ).join("");

  if (provinces.includes(previousValue)) {
    select.value = previousValue;
  }
}

function renderResults() {
  const search = document.getElementById("search-input")
    .value.trim().toLowerCase();

  const region = document.getElementById("region-filter").value;
  const province = document.getElementById("province-filter").value;

  filteredLibraries = libraries.filter(item => {
    const searchableText = Object.values(item).join(" ").toLowerCase();

    return searchableText.includes(search) &&
      (!region || item.region === region) &&
      (!province || item.province === province);
  });

  document.getElementById("result-count").textContent =
    `${filteredLibraries.length.toLocaleString()} library/libraries found`;

  const container = document.getElementById("library-results");

  if (filteredLibraries.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <strong>No public libraries found.</strong><br>
        Try another library name, location, or search term.
      </div>
    `;
    return;
  }

  container.innerHTML = filteredLibraries.map(item => `
    <article class="library-card">

      <h3>${escapeHTML(item.name)}</h3>

      <div class="library-id">
        PPLID: ${escapeHTML(item.id || "Not available")}
      </div>

      <div>
        ${item.region ? `<span class="location-tag">${escapeHTML(item.region)}</span>` : ""}
        ${item.province ? `<span class="location-tag">${escapeHTML(item.province)}</span>` : ""}
      </div>

      <div class="info-row">
        <span class="info-label">Type of Public Library</span>
        <span class="info-value">${escapeHTML(item.type || "Not available")}</span>
      </div>

      <div class="info-row">
        <span class="info-label">Municipality/City</span>
        <span class="info-value">${escapeHTML(item.municipality || "Not available")}</span>
      </div>

      <div class="info-row">
        <span class="info-label">Complete Official Address</span>
        <span class="info-value">${escapeHTML(item.address || "Not available")}</span>
      </div>

      <div class="info-row">
        <span class="info-label">Official Email Address</span>
        ${
          item.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email)
            ? `<a class="email-link" href="mailto:${escapeHTML(item.email)}">${escapeHTML(item.email)}</a>`
            : `<span class="info-value">${escapeHTML(item.email || "Not available")}</span>`
        }
      </div>

      <div class="info-row">
        <span class="info-label">Operating Hours</span>
        <span class="info-value">${escapeHTML(item.hours || "Not available")}</span>
      </div>

      <div class="info-row">
        <span class="info-label">Official Website</span>
        ${
          item.website
            ? `<a class="website-link" href="${escapeHTML(/^https?:\/\//i.test(item.website) ? item.website : "https://" + item.website)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.website)}</a>`
            : `<span class="info-value">Not available</span>`
        }
      </div>

      <div class="info-row">
        <span class="info-label">Status (Based on 2024 Directory)</span>
        ${
          item.status
            ? `<span class="status-tag ${getStatusClass(item.status)}">${escapeHTML(item.status)}</span>`
            : `<span class="info-value">Not available</span>`
        }
      </div>

    </article>
  `).join("");
}

function downloadDirectory() {
  const headers = [
    "PHILIPPINE PUBLIC LIBRARY ID",
    "REGION",
    "PROVINCE",
    "MUNICIPALITY/CITY",
    "NAME OF LIBRARY",
    "TYPE OF PUBLIC LIBRARY",
    "COMPLETE OFFICIAL ADDRESS",
    "OFFICIAL EMAIL ADDRESS OF THE LIBRARY",
    "OPERATING HOURS",
    "OFFICIAL WEBSITE",
    "STATUS (BASED ON 2024 DIRECTORY)"
  ];

  const rows = filteredLibraries.map(item => [
    item.id,
    item.region,
    item.province,
    item.municipality,
    item.name,
    item.type,
    item.address,
    item.email,
    item.hours,
    item.website,
    item.status
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(value =>
      `"${String(value || "").replace(/"/g, '""')}"`
    ).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "Philippine_Public_Libraries_Directory.csv";
  link.click();

  URL.revokeObjectURL(url);
}

async function loadDirectory() {
  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("Unable to retrieve the published Google Sheets data.");
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);

    if (rows.length < 2) {
      throw new Error("No library records were found in the published sheet.");
    }

    libraries = loadLibraries(rows);
    createWebsite();

  } catch (error) {
    console.error("Directory loading error:", error);

    const container = document.getElementById("library-results");

    if (container) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>Unable to load the public library directory.</strong><br>
          Please check the published Google Sheets CSV link and try again.
        </div>
      `;
    }
  }
}

loadDirectory();
