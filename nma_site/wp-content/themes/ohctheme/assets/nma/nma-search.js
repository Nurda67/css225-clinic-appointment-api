const siteRoot = new URL("../../../../../", import.meta.url);
const locales = {
    en: {
        path: "", search: "Search", title: "Search results",
        loading: "Searching…", empty: "No pages found.", error: "Search is unavailable. Please try again.",
    },
    ru: {
        path: "ru/", search: "Поиск", title: "Результаты поиска",
        loading: "Поиск…", empty: "Страницы не найдены.", error: "Поиск недоступен. Попробуйте ещё раз.",
    },
    kk: {
        path: "kk-kz/", search: "Іздеу", title: "Іздеу нәтижелері",
        loading: "Іздеу…", empty: "Беттер табылмады.", error: "Іздеу қолжетімсіз. Қайта көріңіз.",
    },
    ko: {
        path: "ko/", search: "검색", title: "검색 결과",
        loading: "검색 중…", empty: "검색 결과가 없습니다.", error: "검색을 사용할 수 없습니다. 다시 시도해 주세요.",
    },
};

function wireForm(form, home, text, query) {
    const input = form.querySelector("input[name='s']");
    if (!input) return;

    form.action = home.href;
    input.placeholder = text.search;
    input.setAttribute("aria-label", text.search);
    if (query && !input.value) input.value = query;
    const label = form.querySelector("label[for]");
    if (label) {
        input.id = "nma-menu-search-query";
        label.htmlFor = input.id;
        label.textContent = text.search;
        const iconPath = form.querySelector(".search-icon path");
        if (iconPath) iconPath.setAttribute("d", "M13 5a6 6 0 0 0-4.7 9.7l-3.7 3.7 1 1 3.7-3.7A6 6 0 1 0 13 5zm0 1.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z");
    }
    form.querySelector("button[type='submit']")?.setAttribute("aria-label", text.search);
    form.addEventListener("submit", (event) => {
        input.value = input.value.trim();
        if (!input.value) {
            event.preventDefault();
            input.reportValidity();
        }
    });

    const details = form.closest("details");
    if (details) {
        details.querySelector("summary").setAttribute("aria-label", text.search);
        form.querySelector("button[type='submit']").textContent = text.search;
        details.addEventListener("toggle", () => {
            if (details.open) input.focus();
        });
    }
}

function normalize(value) {
    return value.normalize("NFKC").toLowerCase().replaceAll("ё", "е")
        .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function findPages(pages, query, locale) {
    const phrase = normalize(query);
    if (!phrase) return [];

    const words = phrase.split(" ");
    const matches = [];
    const paths = new Set();
    for (const page of pages) {
        if (page.lang !== locale) continue;
        const title = normalize(page.title);
        const content = title + " " + normalize(page.keywords || "");
        if (!words.every((word) => content.includes(word))) continue;
        const url = new URL(page.url, siteRoot);
        if (url.origin !== siteRoot.origin || paths.has(url.href)) continue;
        paths.add(url.href);
        let rank = 0;
        if (title === phrase) rank = 4;
        else if (title.startsWith(phrase)) rank = 3;
        else if (title.includes(phrase)) rank = 2;
        else if (words.every((word) => title.includes(word))) rank = 1;
        matches.push({ url, title: page.title, rank });
    }
    return matches.sort((first, second) => second.rank - first.rank).slice(0, 50);
}

async function showResults(main, query, locale, text) {
    const results = document.createElement("section");
    results.className = "container nma-search-results";
    const heading = document.createElement("h1");
    heading.textContent = text.title + " · " + query;
    const status = document.createElement("p");
    status.role = "status";
    status.textContent = text.loading;
    const list = document.createElement("ul");
    results.append(heading, status, list);
    main.replaceChildren(results);
    document.title = text.title + " · NMA";

    try {
        const response = await fetch(new URL("search.json", import.meta.url));
        if (!response.ok) throw new Error("Search index could not be loaded");
        const matches = findPages(await response.json(), query, locale);
        for (const match of matches) {
            const item = document.createElement("li");
            const link = document.createElement("a");
            link.href = match.url.href;
            link.textContent = match.title;
            item.append(link);
            list.append(item);
        }
        if (matches.length) status.remove();
        else status.textContent = text.empty;
    } catch {
        status.textContent = text.error;
    }
}

export function initSiteSearch(requestedLocale) {
    const locale = Object.hasOwn(locales, requestedLocale) ? requestedLocale : "en";
    const text = locales[locale];
    const home = new URL(text.path, siteRoot);
    const current = new URL(location.href);
    const isResultsPage = current.pathname === home.pathname || current.pathname === home.pathname + "index.html";
    const query = isResultsPage ? current.searchParams.get("s")?.trim() : "";

    document.querySelector(".ohc-header-search")?.setAttribute("aria-label", text.search);
    for (const form of document.querySelectorAll("#sbox form, #full-pop form[role='search'], .nma-account-search form")) {
        wireForm(form, home, text, query);
    }
    const main = document.querySelector("main");
    if (query && main) showResults(main, query, locale, text);
}
