const DATA_URL = "data/libraries.json"; // Replace with a published Google Sheets CSV URL when ready.
let libraries = [];
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function loadDirectory(){
  try{
    const response = await fetch(DATA_URL);
    if(!response.ok) throw new Error("Could not load directory data");
    const payload = await response.json();
    libraries = payload.libraries || [];
    $("lastUpdated").textContent = payload.lastUpdated || "To be confirmed";
    populateFilters(); updateStats(); render();
  }catch(error){
    $("resultCount").textContent = "Directory data could not be loaded.";
    $("emptyState").hidden = false;
    $("emptyState").textContent = "Please check that data/libraries.json exists and is valid.";
    console.error(error);
  }
}
function unique(field){return [...new Set(libraries.map(x=>x[field]).filter(Boolean))].sort((a,b)=>a.localeCompare(b));}
function fillSelect(id, values, label){const el=$(id); values.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;el.appendChild(o);});}
function populateFilters(){fillSelect("regionFilter",unique("region"));fillSelect("provinceFilter",unique("province"));fillSelect("typeFilter",unique("libraryType"));}
function updateStats(){$("totalLibraries").textContent=libraries.length.toLocaleString();$("regionsCount").textContent=unique("region").length;$("provincesCount").textContent=unique("province").length;}
function filtered(){const q=$("searchInput").value.toLowerCase().trim(),r=$("regionFilter").value,p=$("provinceFilter").value,t=$("typeFilter").value;return libraries.filter(x=>(!q||[x.libraryName,x.region,x.province,x.cityMunicipality,x.address].join(" ").toLowerCase().includes(q))&&(!r||x.region===r)&&(!p||x.province===p)&&(!t||x.libraryType===t));}
function render(){const list=filtered();$("resultCount").textContent=`Showing ${list.length.toLocaleString()} of ${libraries.length.toLocaleString()} libraries`; $("emptyState").hidden=list.length!==0;$("libraryGrid").innerHTML=list.map((x,i)=>`<article class="library-card"><span class="tag">${esc(x.libraryType||"Public Library")}</span><h3>${esc(x.libraryName)}</h3><p>${esc(x.cityMunicipality||"")}${x.province?", "+esc(x.province):""}</p><p>${esc(x.region||"")}</p><button data-index="${libraries.indexOf(x)}">View profile</button></article>`).join("");}
function showProfile(x){$("profileContent").innerHTML=`<p class="eyebrow">LIBRARY PROFILE</p><h2>${esc(x.libraryName)}</h2><p><strong>Type:</strong> ${esc(x.libraryType)}</p><p><strong>Region:</strong> ${esc(x.region)}</p><p><strong>Province:</strong> ${esc(x.province)}</p><p><strong>City/Municipality:</strong> ${esc(x.cityMunicipality)}</p><p><strong>Address:</strong> ${esc(x.address)}</p><p><strong>Contact:</strong> ${esc(x.contactNumber)}</p><p><strong>Email:</strong> ${esc(x.email)}</p><p><strong>Affiliation status:</strong> ${esc(x.affiliationStatus)}</p>${x.mapUrl?`<p><a href="${esc(x.mapUrl)}" target="_blank" rel="noopener">View map location</a></p>`:""}`;$("profileDialog").showModal();}
function downloadCsv(){const rows=[["Library ID","Library Name","Library Type","Region","Province","City/Municipality","Address","Contact Number","Email","Affiliation Status"],...filtered().map(x=>[x.libraryId,x.libraryName,x.libraryType,x.region,x.province,x.cityMunicipality,x.address,x.contactNumber,x.email,x.affiliationStatus])];const csv=rows.map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="philippine-public-libraries-directory.csv";a.click();URL.revokeObjectURL(a.href);}
["searchInput","regionFilter","provinceFilter","typeFilter"].forEach(id=>$(id).addEventListener("input",render));
$("libraryGrid").addEventListener("click",e=>{const b=e.target.closest("button[data-index]");if(b)showProfile(libraries[Number(b.dataset.index)]);});
$("downloadCsv").addEventListener("click",downloadCsv);$("closeDialog").addEventListener("click",()=>$("profileDialog").close());
loadDirectory();
