const form = document.querySelector('form.filter[data-type="test-list"]');
const route = location.pathname.match(/^((?:\/(?:ru|kk-kz|ko))?\/laboratory\/(patients|healthcare-professionals)\/test-list)(?:\/|$)/);

if (form && route) mountDirectory(form, route[1] + "/", route[2]);

function mountDirectory(form, path, audience) {
    const input = form.querySelector('input[name="s"]');
    const list = form.parentElement.querySelector(".list-type-test-list");
    if (!input || !list) return;

    const locale = (document.documentElement.lang || "en").toLowerCase().split("-")[0];
    const translations = {
        en: {
            empty: "No tests found. Try a different name or clear the filters.",
            loading: "Loading tests…",
            unavailable: "The test directory could not load.",
            summary: "Catalog summary", back: "Back to results", details: "View more",
            english: "English", previous: "Previous page", next: "Next page", pagination: "Test directory pages",
        },
        ru: {
            empty: "Анализы не найдены. Измените запрос или сбросьте фильтры.",
            loading: "Загрузка анализов…",
            unavailable: "Не удалось загрузить список анализов.",
            summary: "Сведения из каталога", back: "Вернуться к результатам", details: "Подробнее",
            english: "на английском", previous: "Предыдущая страница", next: "Следующая страница", pagination: "Страницы списка анализов",
        },
        kk: {
            empty: "Талдаулар табылмады. Басқа атауды енгізіңіз немесе сүзгілерді тазалаңыз.",
            loading: "Талдаулар жүктелуде…",
            unavailable: "Талдаулар тізімін жүктеу мүмкін болмады.",
            summary: "Каталогтағы мәліметтер", back: "Нәтижелерге оралу", details: "Толығырақ",
            english: "ағылшын тілінде", previous: "Алдыңғы бет", next: "Келесі бет", pagination: "Талдаулар тізімінің беттері",
        },
        ko: {
            empty: "검색 결과가 없습니다. 다른 이름으로 검색하거나 필터를 해제하세요.",
            loading: "검사 목록을 불러오는 중…",
            unavailable: "검사 목록을 불러오지 못했습니다.",
            summary: "검사 목록 정보", back: "검색 결과로 돌아가기", details: "자세히 보기",
            english: "영어", previous: "이전 페이지", next: "다음 페이지", pagination: "검사 목록 페이지",
        },
    };
    const text = translations[locale] || translations.en;
    const wrapper = list.closest(".list-wrapper");
    const summary = wrapper.querySelector(".list-head");
    const [queryLabel, countLabel] = summary?.querySelectorAll(".list-head-item b") || [];
    const pagination = wrapper.querySelector(".pagination") || document.createElement("div");
    const terms = [...form.querySelectorAll('input[name="filter-item-disease[]"]')];
    const initials = [...form.querySelectorAll('input[name="filter-item-keys"]')];
    const selectAll = form.querySelector(".filter-item-disease input.select-all");
    const toggle = form.querySelector(".expaded-toggler");
    const categoryLabels = new Map(terms.map((term) => [
        term.value,
        term.closest("label")?.querySelector("span")?.textContent.trim() || "",
    ]));
    const pageSize = 10;
    const placeholder = input.getAttribute("placeholder");
    const cover = new URL("news-cover.svg", import.meta.url).pathname;
    const status = document.createElement("p");
    const cardTemplate = document.createElement("template");

    cardTemplate.innerHTML = `
        <div class="a-wrap entry-card-wrap cf">
            <article class="entry-card cf type-test_item post_test_item">
                <figure class="entry-card-thumb card-thumb">
                    <img class="entry-card-thumb-image card-thumb-image" alt="" loading="lazy">
                </figure>
                <div class="entry-card-content card-content">
                    <div class="entry-card-meta card-meta top">
                        <div class="meta meta-category"><div class="meta-in">
                            <p class="meta__content mb-0"></p>
                        </div></div>
                    </div>
                    <h2 class="entry-card-title card-title"><a></a></h2>
                    <div class="entry-card-meta card-meta under">
                        <div class="meta meta-combo meta-postmeta">
                            <div class="meta meta-postmeta-inspection_date"><div class="meta-in">
                                <span class="meta__title" aria-hidden="true"><i class="ohc-ic ic-calendar"></i></span>
                                <p class="meta__content mb-0"></p>
                            </div></div>
                            <div class="meta meta-postmeta-duration ps-0"><div class="meta-in">
                                <span class="meta__title" aria-hidden="true"><i class="ohc-ic ic-calendar-day"></i></span>
                                <p class="meta__content mb-0"></p>
                            </div></div>
                        </div>
                        <div class="meta meta-combo meta-postmeta">
                            <div class="meta meta-postmeta-inspection_field"><div class="meta-in">
                                <p class="meta__content"><span class="meta__content-item"></span></p>
                            </div></div>
                        </div>
                    </div>
                </div>
                <div class="entry-card-footer"><a class="btn btn-round btn-mid btn-primary"></a></div>
            </article>
        </div>`;

    if (placeholder && !input.hasAttribute("aria-label")) input.setAttribute("aria-label", placeholder);
    summary?.setAttribute("aria-live", "polite");
    status.setAttribute("role", "status");
    status.hidden = true;
    list.before(status);
    pagination.className = "pagination";
    pagination.setAttribute("role", "navigation");
    pagination.setAttribute("aria-label", text.pagination);
    if (!pagination.isConnected) list.after(pagination);

    const initialParams = new URLSearchParams(location.search);
    const initialInput = input.value;
    const inputEditedBeforeMount = initialInput !== input.defaultValue;
    let state = readLocation(initialParams);
    let items;
    let editing = false;
    let loadFailed = false;

    function readLocation(params = new URLSearchParams(location.search)) {
        const letters = params.get("s_alp") ?? params.get("filter-item-keys");
        const page = Number(params.get("paged") ?? params.get("page"));
        const category = new Set([...params.getAll("term_id").flatMap((value) => value.split(",")), ...params.getAll("filter-item-disease[]")]);
        return {
            query: (params.get("s_keyword") ?? params.get("s") ?? "").trim(),
            initial: initials.some((input) => input.value === letters) ? letters : "",
            categories: terms.filter((term) => category.has(term.value)).map((term) => term.value),
            page: Number.isSafeInteger(page) && page > 0 ? page : 1,
            test: params.get("test") || "",
        };
    }

    function syncForm() {
        input.value = state.query;
        for (const radio of initials) radio.checked = radio.value === state.initial;
        for (const term of terms) term.checked = state.categories.includes(term.value);
        if (selectAll) {
            selectAll.checked = state.categories.length === terms.length;
            selectAll.indeterminate = state.categories.length > 0 && !selectAll.checked;
        }
    }

    function href(next) {
        const params = new URLSearchParams();
        if (next.query) params.set("s_keyword", next.query);
        if (next.initial) params.set("s_alp", next.initial);
        if (next.categories.length) {
            params.set("taxonomy", "category");
            params.set("term_id", next.categories.join(","));
        }
        if (next.page > 1) params.set("paged", next.page);
        if (next.test) params.set("test", next.test);
        return path + (params.size ? "?" + params : "");
    }

    function update(next, replace = false) {
        state = next;
        render();
        const url = href(state);
        if (location.pathname + location.search !== url) {
            const method = replace ? "replaceState" : "pushState";
            history[method](history.state, "", url);
        }
    }

    function applyFilters() {
        editing = false;
        update({
            query: input.value.trim(),
            initial: initials.find((radio) => radio.checked)?.value || "",
            categories: terms.filter((term) => term.checked).map((term) => term.value),
            page: 1,
            test: "",
        });
        syncForm();
    }

    function setExpanded(expanded) {
        form.setAttribute("aria-expanded", String(expanded));
        toggle?.setAttribute("aria-expanded", String(expanded));
    }

    setExpanded(form.getAttribute("aria-expanded") === "true");
    if (inputEditedBeforeMount) {
        update({ ...state, query: initialInput.trim(), page: 1, test: "" });
        editing = true;
    } else if (["s", "filter-item-keys", "filter-item-disease[]"].some((key) => initialParams.has(key))) {
        // The GET form can submit before the catalog script has loaded.
        update(state, true);
    } else {
        render();
    }
    syncForm();
    if (inputEditedBeforeMount) input.value = initialInput;

    input.addEventListener("input", (event) => {
        if (event.isComposing) return;
        const query = input.value.trim();
        if (query === state.query && !state.test) return;
        update({ ...state, query, page: 1, test: "" }, editing);
        editing = true;
    });
    input.addEventListener("compositionend", () => {
        if (input.value.trim() !== state.query) input.dispatchEvent(new Event("input"));
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        applyFilters();
    }, true);
    form.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button || (button !== toggle && button.type !== "submit" && button.value !== "reset")) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (button === toggle) {
            setExpanded(form.getAttribute("aria-expanded") !== "true");
        } else if (button.value === "reset") {
            editing = false;
            update({ query: "", initial: "", categories: [], page: 1, test: "" });
            syncForm();
        } else {
            applyFilters();
        }
    }, true);
    form.addEventListener("change", (event) => {
        const field = event.target;
        if (!initials.includes(field) && !terms.includes(field) && field !== selectAll) return;
        event.stopImmediatePropagation();
        if (field === selectAll) {
            for (const term of terms) term.checked = selectAll.checked;
        }
        applyFilters();
    }, true);

    wrapper.addEventListener("click", (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest("a[data-directory-page], a[data-directory-test]");
        if (!link) return;
        event.preventDefault();
        editing = false;
        if (link.hasAttribute("data-directory-page")) {
            update({ ...state, page: Number(link.dataset.directoryPage), test: "" });
        } else {
            update({ ...state, test: link.dataset.directoryTest });
        }
        wrapper.querySelector("h2, .list-head")?.scrollIntoView({ block: "nearest" });
    }, true);
    window.addEventListener("popstate", () => {
        editing = false;
        state = readLocation();
        syncForm();
        render();
    });

    function createCard(test, preview = false) {
        const card = cardTemplate.content.firstElementChild.cloneNode(true);
        const title = card.querySelector(".entry-card-title a");
        const detail = card.querySelector(".entry-card-footer a");
        title.textContent = test.title;
        card.querySelector("img").src = cover;
        const categories = card.querySelector(".meta-category .meta__content");
        for (const term of test.terms) {
            const label = categoryLabels.get(term);
            if (!label) continue;
            const badge = document.createElement("span");
            badge.className = "meta__content-item";
            badge.textContent = label;
            categories.append(badge);
        }
        if (!categories.childElementCount) categories.closest(".card-meta").hidden = true;
        for (const [selector, value] of [
            [".meta-postmeta-inspection_date p", test.schedule],
            [".meta-postmeta-duration p", test.turnaround],
            [".meta-postmeta-inspection_field span", test.field],
        ]) {
            card.querySelector(selector).textContent = value || "–";
        }

        if (preview) {
            title.replaceWith(document.createTextNode(test.title));
            detail.href = href({ ...state, test: "" });
            detail.dataset.directoryTest = "";
            detail.textContent = text.back;
        } else {
            const url = test.href || href({ ...state, test: test.id });
            title.href = detail.href = url;
            detail.textContent = text.details;
            if (test.hrefLang) {
                title.hreflang = detail.hreflang = test.hrefLang;
                detail.textContent += " (" + text.english + ")";
            }
            if (!test.href) {
                title.dataset.directoryTest = detail.dataset.directoryTest = test.id;
            }
        }
        return card;
    }

    function makePage(page, label, extraClass = "") {
        const link = document.createElement("a");
        link.className = ("page-numbers " + extraClass).trim();
        link.href = href({ ...state, page, test: "" });
        link.dataset.directoryPage = page;
        link.textContent = label;
        return link;
    }

    function renderPageLinks(pages) {
        pagination.replaceChildren();
        if (pages <= 1) return;
        if (state.page > 1) {
            const previous = makePage(state.page - 1, "‹", "prev");
            previous.setAttribute("aria-label", text.previous);
            pagination.append(previous);
        }
        const visible = [...new Set([1, state.page - 1, state.page, state.page + 1, pages])]
            .filter((page) => page >= 1 && page <= pages).sort((first, second) => first - second);
        let previous = 0;
        for (const page of visible) {
            if (page - previous > 1) {
                const dots = document.createElement("span");
                dots.className = "page-numbers dots";
                dots.textContent = "…";
                pagination.append(dots);
            }
            if (page === state.page) {
                const current = document.createElement("span");
                current.className = "page-numbers current";
                current.setAttribute("aria-current", "page");
                current.textContent = page;
                pagination.append(current);
            } else {
                pagination.append(makePage(page, page));
            }
            previous = page;
        }
        if (state.page < pages) {
            const next = makePage(state.page + 1, "›", "next");
            next.setAttribute("aria-label", text.next);
            pagination.append(next);
        }
    }

    function render() {
        const hasCriteria = Boolean(state.query || state.initial || state.categories.length || state.test);
        const hideArchive = !items && hasCriteria;
        list.style.display = hideArchive ? "none" : "";
        pagination.style.display = hideArchive ? "none" : "";
        if (queryLabel) queryLabel.textContent = state.query;

        if (loadFailed) {
            status.textContent = text.unavailable;
            status.hidden = false;
            return;
        }
        if (!items) {
            status.textContent = hasCriteria ? text.loading : "";
            status.hidden = !hasCriteria;
            return;
        }
        const query = normalize(state.query);
        const words = query ? query.split(" ") : [];
        const ranked = [];

        for (const test of items) {
            if (state.initial && !matchesInitial(test.title, state.initial)) continue;
            if (state.categories.length && state.categories.length !== terms.length &&
                !state.categories.some((term) => test.terms.includes(term))) continue;
            if (!words.every((word) => test.searchText.includes(word))) continue;
            const score = !query ? 0 : test.searchTitle === query ? 3
                : test.searchTitle.startsWith(query) ? 2 : test.searchTitle.includes(query) ? 1 : 0;
            ranked.push({ test, score });
        }
        ranked.sort((first, second) => second.score - first.score);
        if (countLabel) countLabel.textContent = ranked.length.toLocaleString(locale);
        const pages = Math.max(1, Math.ceil(ranked.length / pageSize));
        state.page = Math.min(state.page, pages);
        const first = (state.page - 1) * pageSize;
        const preview = state.test ? items.find((record) => record.id === state.test && !record.href) : null;

        status.textContent = preview ? text.summary : ranked.length ? "" : text.empty;
        status.hidden = !status.textContent;
        if (preview) {
            list.replaceChildren(createCard(preview, true));
            pagination.replaceChildren();
        } else {
            list.replaceChildren(...ranked.slice(first, first + pageSize).map(({ test }) => createCard(test)));
            renderPageLinks(pages);
        }
    }

    fetch(new URL("test-directory.json", import.meta.url))
        .then((response) => {
            if (!response.ok) throw new Error("Test directory index unavailable");
            return response.json();
        })
        .then((catalog) => {
            const data = catalog[locale] || catalog.en;
            const order = new Set([...data.order[audience], ...data.items.keys()]);
            items = [...order].map((index) => {
                const item = data.items[index];
                return {
                    ...item,
                    searchTitle: normalize(item.title),
                    searchText: normalize([item.title, item.nameEn, item.code, item.classification].join(" ")),
                };
            });
            render();
        })
        .catch(() => {
            loadFailed = true;
            render();
        });
}

function normalize(value) {
    return value.normalize("NFKC").toLowerCase().replaceAll("ё", "е")
        .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function matchesInitial(title, initial) {
    const first = title.match(/[\p{L}\p{N}]/u)?.[0];
    if (!first) return false;
    if (initial === "0-9") return /\p{N}/u.test(first);
    if (initial === "αβγ") return /\p{Script=Greek}/u.test(first);
    if (/^[ㄱ-ㅎ]$/u.test(initial)) return first.normalize("NFD")[0] === initial.normalize("NFKC");
    return first.toLowerCase() === initial;
}
