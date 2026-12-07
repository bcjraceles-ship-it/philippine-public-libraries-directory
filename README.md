# Philippine Public Libraries Directory

Static website starter for GitHub Pages.

## Files
- `index.html` — website structure
- `styles.css` — government-style visual design
- `app.js` — search, filters, profiles, statistics and CSV export
- `data/libraries.json` — sample data only

## Publish with GitHub Pages
1. Create a GitHub repository named `philippine-public-libraries-directory`.
2. Upload all files and folders in this starter kit to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then Save.
6. Wait for deployment and open the URL shown in Settings → Pages.

## Important before public launch
- Replace all sample records with validated, approved institutional data.
- Confirm which fields are approved for public disclosure.
- Do not place passwords, API keys, private contact details, or internal monitoring data in this repository.
- This starter's admin workflow is intentionally not a public write interface. Use a permission-controlled Google Sheet as the editing source. Publish only approved public fields to the website.
- For a Google Sheets feed, replace `DATA_URL` in `app.js` with a read-only published CSV/JSON endpoint and update the loader accordingly. Do not put service-account credentials or secret API keys in browser JavaScript.
