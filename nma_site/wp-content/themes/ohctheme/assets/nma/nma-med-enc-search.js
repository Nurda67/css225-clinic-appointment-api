const pageSize = 12;
const catalogueParameters = ["s_keyword", "s", "s_alp", "taxonomy", "term_id", "paged", "page"];
const hangulInitials = Array.from("ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ");
const baseInitials = { "ㄲ": "ㄱ", "ㄸ": "ㄷ", "ㅃ": "ㅂ", "ㅆ": "ㅅ", "ㅉ": "ㅈ" };
const translations = {
    en: {
        search: "Search diseases and conditions", clear: "Clear search", empty: "No matching conditions.",
        loading: "Searching the encyclopedia…", loadingArticles: "Loading articles…",
        error: "Search could not load. Please try again.",
        count: (number) => number === 1 ? "1 result" : number + " results",
        english: "Read in English", original: "OHKZ source", pages: "Result pages",
    },
    ru: {
        search: "Поиск заболеваний и состояний", clear: "Очистить поиск", empty: "Подходящих записей нет.",
        loading: "Поиск по энциклопедии…", loadingArticles: "Загрузка статей…",
        error: "Не удалось загрузить поиск. Попробуйте ещё раз.",
        count: (number) => "Найдено: " + number,
        english: "Статья на английском", original: "Источник OHKZ", pages: "Страницы результатов",
    },
    kk: {
        search: "Аурулар мен жағдайларды іздеу", clear: "Іздеуді тазарту", empty: "Сәйкес жазбалар табылмады.",
        loading: "Энциклопедиядан ізделуде…", loadingArticles: "Мақалалар жүктелуде…",
        error: "Іздеу жүктелмеді. Қайталап көріңіз.",
        count: (number) => "Нәтиже саны: " + number,
        english: "Мақала ағылшын тілінде", original: "OHKZ дереккөзі", pages: "Нәтиже беттері",
    },
    ko: {
        search: "질환 및 건강 상태 검색", clear: "검색어 지우기", empty: "일치하는 질환이 없습니다.",
        loading: "백과사전 검색 중…", loadingArticles: "글을 불러오는 중…",
        error: "검색을 불러오지 못했습니다. 다시 시도해 주세요.",
        count: (number) => "검색 결과 " + number + "건",
        english: "영어로 읽기", original: "OHKZ 출처", pages: "검색 결과 페이지",
    },
};

function normalize(value, locale) {
    return value.normalize("NFKC").toLocaleLowerCase(locale).replaceAll("ё", "е")
        .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function hasInitial(title, letter, locale) {
    const initial = title.trim().match(/[\p{L}\p{N}]/u)?.[0]?.toLocaleLowerCase(locale);
    if (!initial) return false;
    if (letter === "0-9") return /^\p{N}$/u.test(initial);
    if (letter === "αβγ") return /^\p{Script=Greek}$/u.test(initial);
    const syllable = initial.codePointAt(0) - 0xac00;
    if (syllable >= 0 && syllable <= 0xd7a3 - 0xac00) {
        const consonant = hangulInitials[Math.floor(syllable / 588)];
        return (baseInitials[consonant] || consonant) === letter;
    }
    return initial === letter;
}

function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
}

function resultCard(record, locale, text) {
    const link = element("a", "a-wrap entry-card-wrap cf");
    link.href = record.url;
    const article = element("article", "entry-card cf type-medenc");
    if (record.image) {
        const figure = element("figure", "entry-card-thumb card-thumb");
        const image = element("img", "entry-card-thumb-image card-thumb-image");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => figure.remove(), { once: true });
        image.src = record.image;
        figure.append(image);
        article.append(figure);
    }

    const body = element("div", "entry-card-content card-content");
    body.append(element("h2", "entry-card-title card-title", record.title));
    if (record.summary) {
        const snippet = element("div", "entry-card-snippet card-snippet");
        snippet.append(element("p", "", record.summary));
        body.append(snippet);
    }
    const source = record.url.startsWith("https:") ? text.original :
        locale !== "en" && record.url.startsWith("/post_medenc/") ? text.english : "";
    if (source) {
        const meta = element("div", "entry-card-meta card-meta under");
        meta.append(element("p", "meta__content", source));
        body.append(meta);
    }
    article.append(body);
    link.append(article);
    return link;
}

export function mountMedicalEncyclopediaSearch(form) {
    const input = form.querySelector('input[name="s"]');
    const archive = form.parentElement?.querySelector(".list-wrapper");
    if (!input || !archive || form.hasAttribute("data-nma-med-enc-search")) return;
    form.setAttribute("data-nma-med-enc-search", "");

    const locale = document.documentElement.lang.toLowerCase().split("-")[0] || "en";
    const text = translations[locale] || translations.en;
    const browseIndex = form.hasAttribute("data-nma-browse-index");
    const tagSuffix = { ru: "-ru", kk: "-kk-kz", ko: "-ko" }[locale] || "";
    const toggle = form.querySelector(".expaded-toggler");
    toggle?.setAttribute("aria-expanded", form.getAttribute("aria-expanded") || "false");
    const options = [...form.querySelectorAll('.filter__content input[type="checkbox"]:not(.select-all)')]
        .flatMap((control) => {
            const icon = Array.from(control.labels?.[0]?.querySelector("i")?.classList || [])
                .find((name) => name.startsWith("ic-"));
            return icon ? [{ control, tag: icon.slice(3).replace("-", "_") + tagSuffix }] : [];
        });
    const selectAllGroups = new Map([...form.querySelectorAll("input.select-all")].map((selectAll) => [
        selectAll,
        options.map(({ control }) => control).filter((control) => control.name === selectAll.name.replace(/-all$/, "[]")),
    ]));
    const letters = [...form.querySelectorAll('input[name="filter-item-keys"]')];
    const readCriteria = (url) => ({
        keyword: (url.searchParams.get("s_keyword") || url.searchParams.get("s") || "").trim(),
        letter: url.searchParams.get("s_alp") || "",
        terms: (url.searchParams.get("term_id") || "").split(",").filter(Boolean),
    });
    const hasCriteria = ({ keyword, letter, terms }) => Boolean(keyword || letter || terms.length);
    const browseURL = new URL(location.href);
    const loadedWithCriteria = hasCriteria(readCriteria(browseURL));
    if (loadedWithCriteria || browseIndex) {
        catalogueParameters.forEach((name) => browseURL.searchParams.delete(name));
    }

    input.type = "search";
    input.setAttribute("aria-label", text.search);
    const resultSection = element("section", "list-wrapper nma-med-enc-results");
    const status = element("p", "mb-3");
    status.setAttribute("role", "status");
    status.tabIndex = -1;
    const clear = element("button", "btn btn-sm btn-outline-primary mb-3", text.clear);
    clear.type = "button";
    const listClass = archive.querySelector(".list-entry")?.className ||
        "list list-entry list-entry-post list-type-" + form.dataset.type + " post-type-post_medenc";
    const grid = element("div", listClass);
    const pagination = element("nav", "pagination");
    pagination.setAttribute("aria-label", text.pages);
    resultSection.hidden = true;
    resultSection.append(status, clear, grid, pagination);
    archive.before(resultSection);

    let indexPromise;
    let operation = 0;
    let activeKeyword = "";

    function loadIndex() {
        indexPromise ??= fetch(new URL(`med-enc-index-${locale}.json`, import.meta.url))
            .then((response) => {
                if (!response.ok) throw new Error("Medical encyclopedia index unavailable");
                return response.json();
            })
            .catch((error) => {
                indexPromise = undefined;
                throw error;
            });
        return indexPromise;
    }

    function setControls({ keyword, letter, terms }) {
        input.value = keyword;
        options.forEach(({ control }) => { control.checked = terms.includes(control.value); });
        letters.forEach((control) => { control.checked = control.value === letter; });
        for (const [selectAll, group] of selectAllGroups) {
            selectAll.checked = group.length > 0 && group.every((control) => control.checked);
        }
    }

    function resultPageURL(url, page) {
        const result = new URL(url);
        result.searchParams.delete("page");
        if (page > 1) result.searchParams.set("paged", page);
        else result.searchParams.delete("paged");
        return result;
    }

    async function render(url, focusStatus = false) {
        const id = ++operation;
        const params = readCriteria(url);
        activeKeyword = params.keyword;
        setControls(params);
        const filtered = hasCriteria(params);
        if (!filtered && !browseIndex) {
            resultSection.hidden = true;
            archive.hidden = false;
            return;
        }

        archive.hidden = true;
        resultSection.hidden = false;
        clear.hidden = !params.keyword;
        pagination.hidden = true;
        grid.replaceChildren();
        status.textContent = filtered ? text.loading : text.loadingArticles;

        const words = normalize(params.keyword, locale).split(" ").filter(Boolean);
        const groups = new Map();
        for (const option of options) {
            if (!params.terms.includes(option.control.value)) continue;
            const tags = groups.get(option.control.name) || [];
            tags.push(option.tag);
            groups.set(option.control.name, tags);
        }
        const categories = [...groups.values()];

        try {
            const cards = await loadIndex();
            if (id !== operation) return;
            const results = cards.filter((card) => {
                const searchable = normalize(card.title + " " + card.summary, locale);
                return (!params.keyword || words.length > 0 && words.every((word) => searchable.includes(word)))
                    && (!params.letter || hasInitial(card.title, params.letter, locale))
                    && categories.every((tags) => tags.some((tag) => card.tags.includes(tag)));
            });
            status.textContent = results.length ? text.count(results.length) : text.empty;
            const lastPage = Math.max(1, Math.ceil(results.length / pageSize));
            const page = Math.max(1, Math.min(lastPage, parseInt(url.searchParams.get("paged"), 10) || 1));
            const offset = (page - 1) * pageSize;
            grid.replaceChildren(...results.slice(offset, offset + pageSize).map((record) => resultCard(record, locale, text)));
            pagination.hidden = lastPage === 1;
            pagination.replaceChildren();
            for (let number = 1; number <= lastPage; number++) {
                if (number === page) {
                    const current = element("span", "page-numbers current", number);
                    current.setAttribute("aria-current", "page");
                    pagination.append(current);
                } else {
                    const link = element("a", "page-numbers", number);
                    link.href = resultPageURL(url, number);
                    pagination.append(link);
                }
            }
        } catch {
            if (id !== operation) return;
            status.textContent = text.error;
        }
        if (focusStatus) status.focus();
    }

    function submit() {
        const criteria = {
            keyword: input.value.trim(),
            letter: letters.find((control) => control.checked)?.value || "",
            terms: options.filter(({ control }) => control.checked).map(({ control }) => control.value),
        };
        const target = new URL(browseURL);
        if (hasCriteria(criteria)) {
            catalogueParameters.forEach((name) => target.searchParams.delete(name));
            if (criteria.keyword) target.searchParams.set("s_keyword", criteria.keyword);
            if (criteria.letter) target.searchParams.set("s_alp", criteria.letter);
            if (criteria.terms.length) {
                target.searchParams.set("taxonomy", "category");
                target.searchParams.set("term_id", criteria.terms.join(","));
            }
        } else if (loadedWithCriteria && !browseIndex) {
            location.assign(target);
            return;
        }
        if (target.href !== location.href) history.pushState(null, "", target);
        void render(target);
    }

    // Handle these controls even when the mirrored WordPress scripts are unavailable.
    form.addEventListener("click", (event) => {
        const button = event.target.closest?.('button.expaded-toggler, button[type="submit"]');
        if (!button) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (button === toggle) {
            const expanded = String(form.getAttribute("aria-expanded") !== "true");
            form.setAttribute("aria-expanded", expanded);
            toggle.setAttribute("aria-expanded", expanded);
            return;
        }
        form.requestSubmit(button);
    }, true);
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        submit();
    });
    form.addEventListener("change", (event) => {
        const group = selectAllGroups.get(event.target);
        if (group) {
            event.stopImmediatePropagation();
            group.forEach((control) => { control.checked = event.target.checked; });
            return;
        }
        if (!letters.includes(event.target)) return;
        event.stopImmediatePropagation();
        form.requestSubmit();
    }, true);
    input.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" || event.isComposing) return;
        event.preventDefault();
        form.requestSubmit();
    });
    input.addEventListener("input", () => {
        if (activeKeyword && !input.value.trim()) form.requestSubmit();
    });
    clear.addEventListener("click", () => {
        input.value = "";
        input.focus();
        form.requestSubmit();
    });
    pagination.addEventListener("click", (event) => {
        const link = event.target.closest?.("a.page-numbers");
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        history.pushState(null, "", link.href);
        void render(new URL(link.href), true);
    });
    window.addEventListener("popstate", () => { void render(new URL(location.href)); });
    void render(new URL(location.href));
}
