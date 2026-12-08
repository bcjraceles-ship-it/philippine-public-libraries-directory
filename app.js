
/* =====================================================
   PHILIPPINE PUBLIC LIBRARIES DIRECTORY
   National Library of the Philippines
   Public Email Directory
   Data Source: Google Sheets - PUBLIC_EMAILS
===================================================== */

const DATA_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ5wpHtZ5CKMIzshvM2GdygD5mGP0q41dfzwBWGFN1cjIosxqVbGPHgWkdZMSwep8YND_rMba2WH2-j/pub?gid=1246163137&single=true&output=csv";

let emails = [];

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

/* =====================================================
   WEBSITE DESIGN
===================================================== */

function createWebsite() {
  document.title = "Philippine Public Libraries Directory | NLP";

  const style = document.createElement("style");

  style.textContent = `
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      background: #f3f6fa;
      color: #173657;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 14px;
    }

    button, input {
      font: inherit;
    }

    .nlp-header {
      background: #15385c;
      color: white;
      padding: 18px 24px;
    }

    .header-inner {
      max-width: 1120px;
      margin: auto;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .nlp-seal {
      width: 46px;
      height: 46px;
      border: 1px solid #d6ad54;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: #f1cc76;
      font-weight: bold;
      font-size: 13px;
      flex-shrink: 0;
    }

    .agency-name {
      color: #eac46e;
      font-size: 11px;
      letter-spacing: 1px;
      margin-bottom: 5px;
    }

    .site-name {
      font-size: 20px;
      font-weight: 700;
      margin: 0;
    }

    .nlp-nav {
      background: white;
      border-bottom: 1px solid #dce4ed;
    }

    .nav-inner {
      max-width: 1120px;
      margin: auto;
      padding: 13px 24px;
      display: flex;
      gap: 28px;
    }

    .nav-inner a {
      color: #244667;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
    }

    .nav-inner a:hover {
      color: #b48632;
    }

    .container {
      width: min(100% - 40px, 1000px);
      margin: 42px auto 60px;
    }

    .eyebrow {
      color: #b48632;
      font-weight: bold;
      font-size: 11px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      margin-bottom: 10px;
    }

    .page-title {
      font-size: clamp(25px, 4vw, 34px);
      color: #15385c;
      margin: 0 0 12px;
      line-height: 1.25;
    }

    .intro {
      color: #63778d;
      line-height: 1.7;
      max-width: 700px;
      margin-bottom: 28px;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 22px;
    }

    .stat-card {
      background: white;
      border: 1px solid #d9e2ec;
      border-radius: 9px;
      padding: 20px;
    }

    .stat-number {
      color: #15385c;
      font-size: 29px;
      font-weight: 700;
      margin-bottom: 6px;
    }

    .stat-label {
      color: #71849a;
      font-size: 12px;
    }

    .panel {
      background: white;
      border: 1px solid #d9e2ec;
      border-radius: 10px;
      padding: 25px;
      margin-bottom: 22px;
    }

    .panel-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 22px;
    }

    .panel-heading h2 {
      color: #15385c;
      font-size: 21px;
      margin: 0;
    }

    .search-label {
      display: block;
      color: #38536e;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .search-input {
      width: 100%;
      border: 1px solid #cbd7e4;
      border-radius: 6px;
      padding: 13px 14px;
      outline: none;
      color: #173657;
      background: white;
    }

    .search-input:focus {
      border-color: #315f8b;
      box-shadow: 0 0 0 3px #315f8b18;
    }

    .results-line {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      color: #71849a;
      font-size: 12px;
      margin: 17px 0;
    }

    .email-list {
      display: grid;
      gap: 11px;
    }

    .email-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      flex-wrap: wrap;
      padding: 16px;
      border: 1px solid #e0e7ef;
      border-radius: 7px;
      background: #fbfcfe;
    }

    .email-address {
      color: #244f77;
      font-weight: 600;
      overflow-wrap: anywhere;
      text-decoration: none;
    }

    .email-address:hover {
      text-decoration: underline;
    }

    .email-tag {
      display: block;
      color: #a47a2d;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 6px;
    }

    .email-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      display: inline-block;
      padding: 10px 15px;
      border-radius: 6px;
      border: 1px solid #15385c;
      background: #15385c;
      color: white;
      text-decoration: none;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .btn:hover {
      background: #234d75;
    }

    .btn-outline {
      background: white;
      color: #15385c;
    }

    .btn-outline:hover {
      background: #eef3f8;
    }

    .empty-state {
      padding: 35px 15px;
      text-align: center;
      color: #71849a;
      line-height: 1.7;
    }

    .about-text {
      color: #65798e;
      line-height: 1.8;
      font-size: 13px;
    }

    .notice {
      border-left: 3px solid #c39a4b;
      background: #faf8f2;
      color: #665634;
      padding: 13px 15px;
      margin-top: 18px;
      line-height: 1.7;
      font-size: 12px;
    }

    .site-footer {
      background: #15385c;
      color: white;
      padding: 22px 24px;
    }

    .footer-inner {
      max-width: 1120px;
      margin: auto;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 11px;
    }

    .footer-inner span:last-child {
      color: #d9c18f;
    }

    @media (max-width: 600px) {
      .nlp-header {
        padding: 15px;
      }

      .site-name {
        font-size: 16px;
      }

      .container {
        margin-top: 28px;
      }

      .stats {
        grid-template-columns: 1fr;
      }

      .panel {
        padding: 18px;
      }

      .email-card {
        align-items: flex-start;
      }

      .email-actions {
        width: 100%;
      }

      .email-actions .btn {
        flex: 1;
        text-align: center;
      }
    }
  `;

  document.head.appendChild(style);

  document.body.innerHTML = `
    <header class="nlp-header">
      <div class="header-inner">
        <div class="nlp-seal">NLP</div>
        <div>
          <div class="agency-name">NATIONAL LIBRARY OF THE PHILIPPINES</div>
          <h1 class="site-name">Philippine Public Libraries Directory</h1>
        </div>
      </div>
    </header>

    <nav class="nlp-nav">
      <div class="nav-inner">
        <a href="#directory">Directory</a>
        <a href="#statistics">Statistics</a>
        <a href="#about">About</a>
      </div>
    </nav>

    <main class="container">
      <div class="eyebrow">National Directory</div>

      <h2 class="page-title">
        Find a public library in the Philippines
      </h2>

      <p class="intro">
        Search the official email addresses of public libraries
        affiliated with the National Library of the Philippines.
        Use this directory to connect with public libraries nationwide.
      </p>

      <section class="stats" id="statistics">
        <div class="stat-card">
          <div class="stat-number" id="totalEmails">—</div>
          <div class="stat-label">Official email addresses listed</div>
        </div>

        <div class="stat-card">
          <div class="stat-number">Nationwide</div>
          <div class="stat-label">Directory coverage</div>
        </div>
      </section>

      <section class="panel" id="directory">
        <div class="panel-heading">
          <div>
            <div class="eyebrow">Explore</div>
            <h2>Public Library Email Directory</h2>
          </div>

          <button class="btn" id="downloadBtn">
            Download CSV
          </button>
        </div>

        <label class="search-label" for="searchInput">
          Search email address
        </label>

        <input
          type="search"
          id="searchInput"
          class="search-input"
          placeholder="Enter an email address or keyword..."
        >

        <div class="results-line">
          <span id="resultCount">Loading directory...</span>
          <span id="lastUpdated">Source: Google Sheets</span>
        </div>

        <div class="email-list" id="emailList">
          <div class="empty-state">Loading official email addresses...</div>
        </div>
      </section>

      <section class="panel" id="about">
        <div class="eyebrow">About</div>
        <h2>About this directory</h2>

        <p class="about-text">
          The Philippine Public Libraries Directory is an online
          information resource intended to help users connect with
          public libraries in the Philippines through their official
          institutional email addresses.
        </p>

        <div class="notice">
          Please note that directory information is subject to
          verification and updating by the responsible office.
          For corrections or updates, please coordinate with the
          National Library of the Philippines.
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="footer-inner">
        <span>Philippine Public Libraries Directory</span>
        <span>National Library of the Philippines</span>
      </div>
    </footer>
  `;
}

/* =====================================================
   CSV READER
===================================================== */

function parseCSV(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"' && quoted && text[i + 1] === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      row.push(value.trim());

      if (row.some(cell => cell !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";

      if (char === "\r" && text[i + 1] === "\n") {
        i++;
      }
    } else {
      value += char;
    }
  }

  row.push(value.trim());

  if (row.some(cell => cell !== "")) {
    rows.push(row);
  }

  return rows;
}

/* =====================================================
   LOAD GOOGLE SHEETS DATA
===================================================== */

async function loadDirectory() {
  const list = document.getElementById("emailList");
  const count = document.getElementById("resultCount");

  try {
    const response = await fetch(DATA_URL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Google Sheets data could not be accessed.");
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);

    emails = rows
      .slice(1)
      .map(row => row[0]?.trim())
      .filter(email =>
        email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      );

    document.getElementById("totalEmails").textContent =
      emails.length.toLocaleString();

    document.getElementById("lastUpdated").textContent =
      "Live published Google Sheets source";

    count.textContent =
      `Showing ${emails.length.toLocaleString()} email addresses`;

    renderDirectory();

  } catch (error) {
    console.error(error);

    count.textContent = "Unable to load directory.";

    list.innerHTML = `
      <div class="empty-state">
        <strong>Directory data is currently unavailable.</strong>
        <br>
        Please check the published Google Sheets CSV link
        and ensure that the PUBLIC_EMAILS worksheet is published.
      </div>
    `;
  }
}

/* =====================================================
   SEARCH AND DISPLAY
===================================================== */

function getFilteredEmails() {
  const query = document
    .getElementById("searchInput")
    .value.toLowerCase()
    .trim();

  return emails.filter(email =>
    email.toLowerCase().includes(query)
  );
}

function renderDirectory() {
  const results = getFilteredEmails();

  document.getElementById("resultCount").textContent =
    `Showing ${results.length.toLocaleString()} of ${emails.length.toLocaleString()} email addresses`;

  const list = document.getElementById("emailList");

  if (results.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        No matching email addresses found.
        <br>
        Please try another search.
      </div>
    `;
    return;
  }

  list.innerHTML = results.map(email => `
    <article class="email-card">
      <div>
        <span class="email-tag">OFFICIAL LIBRARY EMAIL</span>
        <a
          class="email-address"
          href="mailto:${escapeHTML(email)}"
        >${escapeHTML(email)}</a>
      </div>

      <div class="email-actions">
        <a
          class="btn"
          href="mailto:${escapeHTML(email)}"
        >Send Email</a>

        <button
          class="btn btn-outline copy-btn"
          data-email="${escapeHTML(email)}"
        >Copy</button>
      </div>
    </article>
  `).join("");
}

/* =====================================================
   DOWNLOAD DIRECTORY AS CSV
===================================================== */

function downloadCSV() {
  const results = getFilteredEmails();

  const rows = [
    ["OFFICIAL EMAIL ADDRESS OF THE LIBRARY"],
    ...results.map(email => [email])
  ];

  const csv = rows
    .map(row => row.map(value =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(","))
    .join("\r\n");

  const blob = new Blob(["\ufeff" + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "philippine-public-library-email-directory.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

/* =====================================================
   EVENT LISTENERS
===================================================== */

createWebsite();

document
  .getElementById("searchInput")
  .addEventListener("input", renderDirectory);

document
  .getElementById("downloadBtn")
  .addEventListener("click", downloadCSV);

document
  .getElementById("emailList")
  .addEventListener("click", async event => {
    const button = event.target.closest(".copy-btn");

    if (!button) return;

    const email = button.dataset.email;

    try {
      await navigator.clipboard.writeText(email);
      button.textContent = "Copied!";
      setTimeout(() => {
        button.textContent = "Copy";
      }, 1500);
    } catch (error) {
      alert("Unable to copy. Please select the email address manually.");
    }
  });

loadDirectory();
