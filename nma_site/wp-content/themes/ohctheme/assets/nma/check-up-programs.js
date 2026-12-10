const translations = {
    en: {
        locale: "en-US",
        skip: "Skip to content", home: "NMA home", navigation: "NMA navigation", language: "Language",
        patient: "LAB for Patient", doctor: "LAB for Doctor", clinic: "Clinic", selfTest: "Self-Test",
        title: "Individual Check-Up Programs", programs: "Programs", filters: "Program filters",
        all: "All", women: "Women", men: "Men", shared: "Everyone",
        type: "Program type", audience: "Available to", price: "Price", duration: "Duration", age: "Age",
        estimate: "Estimated price", promotion: "Promotional price", originalPrice: "Regular price",
        studies: "Tests and examinations", choices: "Examinations to choose from",
        optional: "Optional tests and examinations", chooseUpTo: "Choose up to {count}",
        paidChoice: "Available with the paid two-site CT add-on", included: "Already included",
        source: "Catalog source", loading: "Loading programs…", empty: "No programs match this filter.",
        error: "The catalog could not be loaded. Reload the page to try again.",
        footer: "NMA · Educational demonstration",
    },
    ru: {
        locale: "ru-RU",
        skip: "К содержанию", home: "Главная NMA", navigation: "Навигация NMA", language: "Язык",
        patient: "Лаборатория для пациента", doctor: "Лаборатория для врача", clinic: "Клиника", selfTest: "Набор для сбора проб",
        title: "Индивидуальные чек-ап программы", programs: "Программы", filters: "Фильтры программ",
        all: "Все", women: "Женщины", men: "Мужчины", shared: "Для всех",
        type: "Категория", audience: "Для кого", price: "Стоимость", duration: "Длительность", age: "Возраст",
        estimate: "Ориентировочная стоимость", promotion: "Акционная цена", originalPrice: "Обычная цена",
        studies: "Анализы и обследования", choices: "Обследования на выбор",
        optional: "Дополнительные анализы и обследования", chooseUpTo: "Можно выбрать до {count}",
        paidChoice: "Доступно при добавлении платного КТ двух зон", included: "Уже включено",
        source: "Источник каталога", loading: "Загрузка программ…", empty: "Для этого фильтра нет программ.",
        error: "Не удалось загрузить каталог. Обновите страницу и попробуйте ещё раз.",
        footer: "NMA · Учебная демонстрация",
    },
    kk: {
        locale: "kk-KZ",
        skip: "Мазмұнға өту", home: "NMA басты беті", navigation: "NMA мәзірі", language: "Тіл",
        patient: "Пациенттерге", doctor: "Мед қызметкерлерге", clinic: "Клиника", selfTest: "Талдау жинағы",
        title: "Жеке тексеру бағдарламалары", programs: "Бағдарламалар", filters: "Бағдарлама сүзгілері",
        all: "Барлығы", women: "Әйелдер", men: "Ерлер", shared: "Барлығына",
        type: "Санат", audience: "Кімге арналған", price: "Бағасы", duration: "Ұзақтығы", age: "Жасы",
        estimate: "Шамамен алынған баға", promotion: "Акциялық баға", originalPrice: "Әдеттегі баға",
        studies: "Талдаулар мен тексерулер", choices: "Таңдауға болатын тексерулер",
        optional: "Қосымша талдаулар мен тексерулер", chooseUpTo: "{count} түріне дейін таңдауға болады",
        paidChoice: "Екі аймақтың ақылы КТ тексеруін қосқанда қолжетімді", included: "Енгізілген",
        source: "Каталог дереккөзі", loading: "Бағдарламалар жүктелуде…", empty: "Осы сүзгіге сәйкес бағдарлама табылмады.",
        error: "Каталог жүктелмеді. Бетті жаңартып, қайталап көріңіз.",
        footer: "NMA · Оқу жобасы",
    },
    ko: {
        locale: "ko-KR",
        skip: "본문으로 이동", home: "NMA 홈", navigation: "NMA 메뉴", language: "언어",
        patient: "환자용 검사실", doctor: "의료진용 검사실", clinic: "클리닉", selfTest: "셀프 테스트",
        title: "개인 건강검진 프로그램", programs: "프로그램", filters: "프로그램 필터",
        all: "전체", women: "여성", men: "남성", shared: "공통",
        type: "프로그램 유형", audience: "검진 대상", price: "비용", duration: "소요 시간", age: "연령",
        estimate: "예상 비용", promotion: "프로모션 가격", originalPrice: "정상 가격",
        studies: "검사 및 검진 항목", choices: "선택 검진 항목",
        optional: "추가 검사 및 검진 항목", chooseUpTo: "최대 {count}개 선택 가능",
        paidChoice: "유료 2부위 CT 검사를 추가하면 선택 가능", included: "기본 포함",
        source: "카탈로그 출처", loading: "프로그램을 불러오는 중…", empty: "필터에 해당하는 프로그램이 없습니다.",
        error: "카탈로그를 불러올 수 없습니다. 페이지를 새로 고치고 다시 시도하세요.",
        footer: "NMA · 교육용 프로젝트",
    },
};

const localeRoots = { en: "/", ru: "/ru/", kk: "/kk-kz/", ko: "/ko/" };
const routes = {
    home: "",
    patient: "laboratory/patients/",
    doctor: "laboratory/healthcare-professionals/",
    clinic: "clinic/",
    selfTest: "laboratory/patients/self-test/",
};

const pageUrl = new URL(window.location.href);
const requestedLanguage = pageUrl.searchParams.get("lang")?.toLowerCase().split("-")[0];
const language = Object.hasOwn(translations, requestedLanguage) ? requestedLanguage : "en";
const copy = translations[language];
const numberFormat = new Intl.NumberFormat(copy.locale);
const currency = (value) => `${numberFormat.format(value)}\u00a0₸`;
const byId = (id) => document.getElementById(id);

document.documentElement.lang = copy.locale;
document.title = `${copy.title} · NMA`;
document.querySelectorAll("[data-copy]").forEach((node) => { node.textContent = copy[node.dataset.copy]; });
document.querySelectorAll("[data-copy-label]").forEach((node) => node.setAttribute("aria-label", copy[node.dataset.copyLabel]));
document.querySelectorAll("[data-route]").forEach((node) => { node.href = localeRoots[language] + routes[node.dataset.route]; });

const languageControl = byId("checkup-language");
languageControl.value = language;
languageControl.addEventListener("change", (event) => {
    pageUrl.searchParams.set("lang", event.target.value);
    window.location.assign(pageUrl);
});

function localText(value) {
    if (value === undefined || value === null) return "";
    if (typeof value === "object") return value[language] || value.ru || value.en || "";
    return String(value);
}

function optionalText(id, value) {
    const node = byId(id);
    node.textContent = value;
    node.hidden = !value;
}

function element(tag, content) {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    return node;
}

function renderPrice(price) {
    const output = byId("checkup-price");
    output.replaceChildren();
    if (!Number.isFinite(price?.amount)) return;

    output.append(element("strong", currency(price.amount)));
    if (Number.isFinite(price.regularAmount)) {
        const regular = element("s", currency(price.regularAmount));
        const original = element("small", `${copy.originalPrice} `);
        original.append(regular);
        output.append(original);
    }
    if (price.kind === "estimate" || price.kind === "promotion") {
        output.append(element("small", copy[price.kind]));
    }
}

function studyGroup(group) {
    const row = element("li");
    row.className = "nma-checkups-study";
    const name = localText(group.name);
    if (!group.items?.length) {
        row.append(element("p", name));
        return row;
    }

    const detail = element("details");
    detail.open = true;
    const summary = element("summary", name);
    if (group.limit !== undefined && group.limit !== null) {
        const limit = Number.isFinite(group.limit)
            ? copy.chooseUpTo.replace("{count}", numberFormat.format(group.limit))
            : localText(group.limit);
        const hint = element("span", limit);
        hint.className = "nma-checkups-choice-limit";
        summary.append(" · ", hint);
    }
    if (group.requiresOptional) {
        const price = Number.isFinite(group.optionalPrice) ? ` (${currency(group.optionalPrice)})` : "";
        const condition = element("span", `${copy.paidChoice}${price}`);
        condition.className = "nma-checkups-choice-condition";
        summary.append(condition);
    }

    const list = element("ul");
    for (const item of group.items) {
        const result = element("li", localText(item?.name ?? item));
        if (Number.isFinite(item?.additionalPrice) && item.additionalPrice > 0) {
            const supplement = element("span", `+${currency(item.additionalPrice)}`);
            supplement.className = "nma-checkups-extra-price";
            result.append(" · ", supplement);
        }
        if (item?.included) {
            const included = element("span", copy.included);
            included.className = "nma-checkups-included";
            result.append(" · ", included);
        }
        list.append(result);
    }
    detail.append(summary, list);
    row.append(detail);
    return row;
}

function renderGroups(sectionId, listId, groups = []) {
    byId(sectionId).hidden = !groups?.length;
    byId(listId).replaceChildren(...(groups || []).map(studyGroup));
}

async function init() {
    const response = await fetch(new URL("./check-up-programs.json", import.meta.url));
    if (!response.ok) throw new Error("Catalog request failed");
    const { programs, source } = await response.json();
    const chooser = byId("checkups-programs");
    const detail = byId("checkup-detail");
    const filters = document.querySelectorAll("[data-category]");
    const sourceLink = byId("checkups-source-link");
    sourceLink.textContent = localText(source.name);
    sourceLink.href = source.url;
    let selected = null;

    function selectProgram(program, announce = false) {
        selected = program;
        detail.hidden = !program;
        byId("checkups-empty").hidden = !!program;
        if (!program) return;

        const name = localText(program.name);
        byId("checkup-name").textContent = name;
        byId("checkup-type").textContent = localText(program.categoryLabel);
        byId("checkup-type-row").hidden = !localText(program.categoryLabel);
        const audience = program.category === "all" ? copy.shared : copy[program.category];
        byId("checkup-audience").textContent = audience || "";
        byId("checkup-audience-row").hidden = !audience;
        optionalText("checkup-description", localText(program.description));
        renderPrice(program.price);
        byId("checkup-duration").textContent = localText(program.duration);
        byId("checkup-age").textContent = localText(program.age);
        const priceNotes = [program.price?.note, source.notes].map(localText).filter(Boolean);
        optionalText("checkup-price-note", [...new Set(priceNotes)].join(" "));
        renderGroups("checkup-studies", "checkup-groups", program.groups);
        renderGroups("checkup-choices", "checkup-choice-groups", program.choices);
        renderGroups("checkup-optional", "checkup-optional-groups", program.optionalGroups);
        optionalText("checkup-program-note", localText(program.notes));
        optionalText("checkup-additional-note", localText(source.additionalNotes));
        sourceLink.href = program.sourceUrl || source.url;
        chooser.querySelectorAll("button").forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.program === program.id));
        });
        if (announce) byId("checkups-announce").textContent = name;
    }

    function filterPrograms(category, announce = false) {
        filters.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.category === category)));
        const visible = programs.filter((program) => category === "all" || program.category === "all" || program.category === category);
        chooser.replaceChildren();
        for (const program of visible) {
            const item = element("li");
            const button = element("button", localText(program.name));
            button.type = "button";
            button.dataset.program = program.id;
            button.setAttribute("aria-pressed", "false");
            button.setAttribute("aria-controls", detail.id);
            button.addEventListener("click", () => selectProgram(program, true));
            item.append(button);
            chooser.append(item);
        }
        const next = visible.includes(selected) ? selected : visible.find((program) => program.id === "basic") || visible[0];
        selectProgram(next, announce);
    }

    filters.forEach((button) => button.addEventListener("click", () => filterPrograms(button.dataset.category, true)));
    filterPrograms("all");
    byId("checkups-status").hidden = true;
    byId("checkups-grid").hidden = false;
    byId("checkups-source").hidden = false;
}

init().catch(() => { byId("checkups-status").textContent = copy.error; });
