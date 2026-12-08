
const DATA_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ5wpHtZ5CKMIzshvM2GdygD5mGP0q41dfzwBWGFN1cjIosxqVbGPHgWkdZMSwep8YND_rMba2WH2-j/pub?gid=1246163137&single=true&output=csv";

let emails = [];

const $ = id => document.getElementById(id);

// Read CSV data, including quoted values.
function parseCSV(text) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"' && insideQuotes && text[i + 1] === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      row.push(value.trim());
      if (row.some(cell => cell !== "")) rows.push(row);
      row = [];
      value = "";
      if (char === "\r" && text[i + 1] === "\n") i++;
    } else {
      value += char;
    }
  }

  row.push(value.trim());
  if (row.some(cell => cell !== "")) rows.push(row);

  return rows;
}

async function loadDirectory() {
  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("Could not load Google Sheets data.");
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);

    // Skip the first row because it contains the column heading.
    emails = rows
      .slice(1)
      .map(row => row[0])
      .filter(email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));

    $("lastUpdated").textContent = "Google Sheets data";

    $("totalLibraries").textContent = emails.length.toLocaleString();

    // Hide statistics and filters not used in the email-only directory.
    $("regionsCount").parentElement.hidden = true;
    $("provincesCount").parentElement.hidden = true;

    $("regionFilter").parentElement.hidden = true;
    $("provinceFilter").parentElement.hidden = true;
    $("typeFilter").parentElement.hidden = true;

    $("searchInput").placeholder = "Search official library email address";

    renderDirectory();

  } catch (error) {
    $("resultCount").textContent = "Unable to load email directory.";
    $("emptyState").hidden = false;
    $("emptyState").textContent =
      "Please check the published Google Sheets CSV link and internet connection.";

    console.error(error);
  }
}

function filteredEmails() {
  const query = $("searchInput").value.toLowerCase().trim();

  return emails.filter(email =>
    email.toLowerCase().includes(query)
  );
}

function renderDirectory() {
  const results = filteredEmails();

  $("resultCount").textContent =
    `Showing ${results.length.toLocaleString()} of ${emails.length.toLocaleString()} email addresses`;

  $("emptyState").hidden = results.length !== 0;

  $("libraryGrid").innerHTML = results.map(email => `
    <article class="library-card">
      <span class="tag">OFFICIAL LIBRARY EMAIL</span>
      <h3>${escapeHTML(email)}</h3>
      <p><a href="mailto:${escapeHTML(email)}">Send an email</a></p>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function downloadCSV() {
  const results = filteredEmails();

  const csv = [
    ["OFFICIAL EMAIL ADDRESS OF THE LIBRARY"],
    ...results.map(email => [email])
  ]
    .map(row => row.map(value =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(","))
    .join("\r\n");

  const blob = new Blob(["\ufeff" + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = "philippine-public-library-emails.csv";
  link.click();

  URL.revokeObjectURL(url);
}

$("searchInput").addEventListener("input", renderDirectory);
$("downloadCsv").addEventListener("click", downloadCSV);

loadDirectory();
