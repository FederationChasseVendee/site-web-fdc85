const root = document.querySelector("[data-site-search]");
const form = root.querySelector("form");
const input = root.querySelector("#site-query");
const toggle = form.querySelector("button");
const panel = root.querySelector("#site-search-panel");
const status = panel.querySelector(".search-status");
const results = panel.querySelector(".search-results");
const more = panel.querySelector("#more-results");
const validation = root.querySelector("#validation-result");
const base = `${root.dataset.base.replace(/\/+$/, "")}/`;
const pageSize = 5;
const searchDelay = 300;

let engine;
let activeSearch = 0;
let searchTimer;
let hits = [];
let shown = 0;

async function loadEngine() {
  const pagefind = await import(`${base}pagefind/pagefind.js`);
  await pagefind.options({ baseUrl: base, excerptEllipsis: "…" });
  return pagefind;
}

function renderHit({ url, excerpt, meta }) {
  const entry = document.createElement("li");
  const section = document.createElement("p");
  section.className = "meta";
  section.textContent = [meta.section ?? "Site de la Fédération", meta.status].filter(Boolean).join(" · ");
  const link = document.createElement("a");
  link.href = url;
  link.textContent = meta.title;
  const summary = document.createElement("p");
  // Pagefind HTML-escapes excerpts before inserting its <mark> tags.
  summary.innerHTML = excerpt;
  entry.append(section, link, summary);
  return entry;
}

function showFailure(error) {
  console.error("La recherche Pagefind a échoué.", error);
  status.textContent = "La recherche est indisponible. Réessayez.";
}

function setOpen(open) {
  panel.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
}

function cancelScheduledSearch() {
  window.clearTimeout(searchTimer);
  searchTimer = undefined;
}

function close() {
  cancelScheduledSearch();
  if (panel.hidden) return;
  activeSearch += 1;
  setOpen(false);
}

async function showNext(search, focus) {
  const batch = await Promise.all(hits.slice(shown, shown + pageSize).map((hit) => hit.data()));
  if (search !== activeSearch) return;
  const items = batch.map(renderHit);
  results.append(...items);
  shown += items.length;
  results.hidden = results.childElementCount === 0;
  more.hidden = shown >= hits.length;
  if (focus) items[0]?.querySelector("a")?.focus();
}

async function runSearch() {
  cancelScheduledSearch();
  const search = ++activeSearch;
  const query = input.value.trim();
  results.replaceChildren();
  results.hidden = true;
  more.hidden = true;
  hits = [];
  shown = 0;
  setOpen(true);
  if (!query) {
    status.textContent = "Saisissez un mot-clé.";
    input.focus();
    return;
  }

  status.textContent = "Recherche en cours…";
  const permitQuery = /\bpermis\b/i.test(query) && /\bvalid(?:er|ation)\b/i.test(query);
  if (permitQuery) {
    results.append(validation.content.cloneNode(true));
    results.hidden = false;
  }
  try {
    engine ??= loadEngine().catch((error) => {
      engine = undefined;
      throw error;
    });
    const pagefind = await engine;
    const found = await pagefind.search(query);
    const archived = await pagefind.search(query, { filters: { status: "Archive" } });
    if (search !== activeSearch) return;
    const archiveIds = new Set(archived.results.map(({ id }) => id));
    hits = [...found.results.filter(({ id }) => !archiveIds.has(id)), ...archived.results];
    await showNext(search, false);
    if (search !== activeSearch) return;
    const total = hits.length + Number(permitQuery);
    status.textContent = total === 0
      ? "Aucun résultat. Essayez un autre mot-clé."
      : total === 1 ? "1 résultat" : `${total} résultats`;
  } catch (error) {
    if (search === activeSearch) showFailure(error);
  }
}

root.hidden = false;
form.addEventListener("submit", (event) => {
  event.preventDefault();
  void runSearch();
});

more.addEventListener("click", async () => {
  const search = activeSearch;
  more.disabled = true;
  try {
    await showNext(search, true);
  } catch (error) {
    if (search === activeSearch) showFailure(error);
  } finally {
    more.disabled = false;
  }
});

function scheduleSearch(event) {
  close();
  if (!event.isComposing && input.value.trim().length > 3) {
    searchTimer = window.setTimeout(runSearch, searchDelay);
  }
}

input.addEventListener("input", scheduleSearch);
input.addEventListener("compositionend", scheduleSearch);
root.addEventListener("focusout", (event) => {
  if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget)) close();
});
document.addEventListener("pointerdown", (event) => {
  if (!root.contains(event.target)) close();
});
root.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && (!panel.hidden || searchTimer !== undefined)) {
    event.preventDefault();
    close();
    input.focus();
  }
});
