import {api, clinicDate, visitTime} from "./nma-api.js";

const translations = {
    en: {
        menu: "Account", account: "My Account", signIn: "Sign In", register: "Register",
        name: "Full name", email: "Email", password: "Password", confirm: "Confirm password",
        mismatch: "The passwords do not match.", passwordRule: "Use at least 8 characters.",
        wait: "Please wait…", error: "The clinic service is unavailable. Please try again.",
        created: "Your account was created. Sign in to continue.",
        credentials: "The email or password is incorrect.", duplicate: "This email is already registered.",
        directory: "Find a doctor", search: "Name or specialty", specialty: "Specialty",
        all: "All specialties", find: "Search", noDoctors: "No doctors match your search.",
        archive: "Clinic profiles", view: "View availability and reviews", close: "Close",
        date: "Appointment date", time: "Time in Almaty (UTC+05)", choose: "Choose a time",
        unavailable: "No free appointments on this date.", taken: "Already booked",
        book: "Book appointment", signToBook: "Sign in to book", patientOnly: "Appointments can be booked from patient accounts.",
        success: "Your appointment is confirmed.", conflict: "That time is no longer available. Choose another time.",
        waitDay: "Join waitlist for this day", waitTime: "Join waitlist for this time",
        waiting: "You are on the waitlist. Check My Account for offers.",
        reviews: "Published reviews", noReviews: "No published reviews yet.",
    },
    ru: {
        menu: "Аккаунт", account: "Мой кабинет", signIn: "Войти", register: "Регистрация",
        name: "Имя и фамилия", email: "Электронная почта", password: "Пароль", confirm: "Повторите пароль",
        mismatch: "Пароли не совпадают.", passwordRule: "Не менее 8 символов.",
        wait: "Подождите…", error: "Сервис клиники недоступен. Попробуйте ещё раз.",
        created: "Аккаунт создан. Войдите, чтобы продолжить.",
        credentials: "Проверьте адрес почты и пароль.", duplicate: "Этот адрес уже зарегистрирован.",
        directory: "Найти врача", search: "Имя или специальность", specialty: "Специальность",
        all: "Все специальности", find: "Найти", noDoctors: "Врачи по вашему запросу не найдены.",
        archive: "Профили клиники", view: "Расписание и отзывы", close: "Закрыть",
        date: "Дата приёма", time: "Время в Алматы (UTC+05)", choose: "Выберите время",
        unavailable: "На эту дату нет свободного времени.", taken: "Занято",
        book: "Записаться", signToBook: "Войти для записи", patientOnly: "Записаться можно из аккаунта пациента.",
        success: "Запись на приём подтверждена.", conflict: "Время уже недоступно. Выберите другой вариант.",
        waitDay: "Встать в лист ожидания на этот день", waitTime: "Встать в лист ожидания на это время",
        waiting: "Вы в листе ожидания. Предложения появятся в кабинете.",
        reviews: "Опубликованные отзывы", noReviews: "Опубликованных отзывов пока нет.",
    },
    kk: {
        menu: "Тіркелгі", account: "Жеке кабинет", signIn: "Кіру", register: "Тіркелу",
        name: "Аты-жөні", email: "Электрондық пошта", password: "Құпия сөз", confirm: "Құпия сөзді растаңыз",
        mismatch: "Құпия сөздер бірдей емес.", passwordRule: "Кемінде 8 таңба.",
        wait: "Күте тұрыңыз…", error: "Клиника қызметі қолжетімсіз. Қайта көріңіз.",
        created: "Тіркелгі жасалды. Жалғастыру үшін кіріңіз.",
        credentials: "Электрондық поштаны және құпия сөзді тексеріңіз.", duplicate: "Бұл мекенжай тіркелген.",
        directory: "Дәрігерді табу", search: "Аты немесе мамандығы", specialty: "Мамандық",
        all: "Барлық мамандықтар", find: "Іздеу", noDoctors: "Сұрауыңыз бойынша дәрігер табылмады.",
        archive: "Клиника мамандары", view: "Кесте мен пікірлер", close: "Жабу",
        date: "Қабылдау күні", time: "Алматы уақыты (UTC+05)", choose: "Уақытты таңдаңыз",
        unavailable: "Бұл күнге бос уақыт жоқ.", taken: "Бос емес",
        book: "Қабылдауға жазылу", signToBook: "Жазылу үшін кіріңіз", patientOnly: "Қабылдауға пациент тіркелгісі арқылы жазылыңыз.",
        success: "Қабылдауға жазылуыңыз расталды.", conflict: "Бұл уақыт қолжетімсіз. Басқа уақытты таңдаңыз.",
        waitDay: "Күту тізіміне осы күнге қосылу", waitTime: "Күту тізіміне осы уақытқа қосылу",
        waiting: "Сіз күту тізіміндесіз. Ұсыныстар жеке кабинетте көрсетіледі.",
        reviews: "Жарияланған пікірлер", noReviews: "Әзірге жарияланған пікір жоқ.",
    },
    ko: {
        menu: "계정", account: "내 계정", signIn: "로그인", register: "가입하기",
        name: "이름", email: "이메일", password: "비밀번호", confirm: "비밀번호 확인",
        mismatch: "비밀번호가 일치하지 않습니다.", passwordRule: "8자 이상을 입력하세요.",
        wait: "잠시 기다려 주세요…", error: "서비스에 연결할 수 없습니다. 다시 시도해 주세요.",
        created: "계정이 생성되었습니다. 로그인하여 계속하세요.",
        credentials: "이메일과 비밀번호를 확인하세요.", duplicate: "이미 등록된 이메일입니다.",
        directory: "의료진 찾기", search: "이름 또는 진료과", specialty: "진료과",
        all: "전체 진료과", find: "검색", noDoctors: "검색 결과가 없습니다.",
        archive: "의료진 소개", view: "진료 일정 및 후기", close: "닫기",
        date: "진료 날짜", time: "알마티 시간 (UTC+05)", choose: "시간 선택",
        unavailable: "이 날짜에 예약할 수 있는 시간이 없습니다.", taken: "예약됨",
        book: "예약하기", signToBook: "예약하려면 로그인하세요", patientOnly: "환자 계정에서 진료를 예약할 수 있습니다.",
        success: "진료 예약이 완료되었습니다.", conflict: "이 시간은 예약할 수 없습니다. 다른 시간을 선택하세요.",
        waitDay: "이 날짜의 대기자 명단에 등록", waitTime: "이 시간의 대기자 명단에 등록",
        waiting: "대기자 명단에 등록되었습니다. 내 계정에서 알림을 확인하세요.",
        reviews: "공개된 진료 후기", noReviews: "등록된 후기가 없습니다.",
    },
};

const localePrefixes = { en: "", ru: "ru/", kk: "kk-kz/", ko: "ko/" };
const accountRoutes = { login: "sign-in-email/", register: "sign-up/" };
const legacyPages = {
    "": { 110: "directory", 120: "directory", 20730: "login", 20732: "login", 20734: "register" },
    ru: { 3165: "directory", 2917: "directory", 21356: "login", 21367: "login", 21409: "register" },
    "kk-kz": { 3339: "directory", 3079: "directory", 28151: "login", 28154: "login", 28161: "register" },
    ko: { 405: "directory", 325: "directory", 21354: "login", 21365: "login", 21403: "register" },
};
const originalHosts = new Set(["ohc.kz", "www.ohc.kz", "standby.ohc.kz", "kz.ohc.global"]);

function element(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.append(...children);
    return node;
}

function wordpressPath(url) {
    return url.pathname.replace(/%40/gi, "@").replace(/%3d/gi, "=").toLowerCase();
}

function legacyPage(url) {
    const match = wordpressPath(url).match(/^\/(?:(ru|kk-kz|ko)\/)?(?:index\.html(?:@p=(\d+)(?:\.html)?)?)?$/);
    if (!match) return null;
    const [, prefix = "", filenameId] = match;
    const id = filenameId || url.searchParams.get("p");
    const kind = /^\d+$/.test(id) && legacyPages[prefix][id];
    return kind ? {kind, queryId: !filenameId} : null;
}

function accountPage(url) {
    const path = wordpressPath(url);
    if (/^\/(?:(?:ru|kk-kz|ko)\/)?sign-up(?:\.1)?(?:\.html|\/index\.html|\/)?$/.test(path)) return "register";
    if (/^\/(?:(?:ru|kk-kz|ko)\/)?sign-in(?:-email)?(?:\.1)?(?:\.html|\/index\.html(?:@[^/]*)?|\/)?$/.test(path)) return "login";
    const kind = legacyPage(url)?.kind;
    return kind === "login" || kind === "register" ? kind : null;
}

function accountDestination(url, kind, siteRoot) {
    const prefix = wordpressPath(url).match(/^\/(ru|kk-kz|ko)\//)?.[1];
    const destination = new URL((prefix ? prefix + "/" : "") + accountRoutes[kind], siteRoot);
    destination.search = url.search;
    destination.hash = url.hash;
    if (legacyPage(url)?.queryId) {
        const parameters = url.search.slice(1).split("&");
        destination.search = parameters.filter((parameter) => !new URLSearchParams("?" + parameter).has("p")).join("&");
    }
    return destination;
}

function directoryPage(url) {
    return legacyPage(url)?.kind === "directory" ||
        /^\/(?:(?:ru|kk-kz|ko)\/)?clinic\/(?:staff|clinic-reservation)(?:\/index\.html(?:@[^/]*)?|\/)?$/.test(wordpressPath(url));
}

function returnDestination(routes) {
    const requested = new URLSearchParams(location.search).get("next");
    if (requested) {
        try {
            const url = new URL(requested, location.origin);
            if (url.origin === location.origin && directoryPage(url)) return url;
        } catch {
            // Malformed links still lead to the user's account.
        }
    }
    return routes.account;
}

function loginFor(routes, destination) {
    const url = new URL(routes.login);
    url.searchParams.set("next", destination.pathname + destination.search + destination.hash);
    return url;
}

function issue(status, text, isError = false) {
    status.textContent = text;
    status.dataset.error = String(isError);
}

function messageFor(error, text) {
    if (error.code === "invalid_credentials") return text.credentials;
    if (error.code === "email_taken") return text.duplicate;
    if (error.code === "slot_taken") return text.conflict;
    return error.status ? error.message : text.error;
}

function setupAccountMenus(routes, text) {
    const updates = [];
    document.querySelectorAll(".mysignin").forEach((menu, index) => {
        const loginItem = menu.querySelector("li");
        const signIn = loginItem?.querySelector("a");
        if (!signIn) return;
        const entryLink = new URL(signIn.href);
        if (entryLink.origin !== routes.login.origin || entryLink.pathname !== routes.login.pathname) {
            signIn.href = routes.login;
        }
        signIn.textContent = text.signIn;
        const registerItem = element("li", {class: "item-menu"}, element("a", {href: routes.register}, text.register));
        const accountLink = element("a", {href: routes.account}, text.account);
        const accountItem = element("li", {class: "item-menu", hidden: ""}, accountLink);
        loginItem.after(registerItem, accountItem);
        updates.push((active) => {
            loginItem.hidden = Boolean(active);
            registerItem.hidden = Boolean(active);
            accountItem.hidden = !active;
            accountLink.title = active?.name || "";
        });

        const container = menu.closest(".signin-inner");
        const trigger = container?.querySelector(".ohc-header-signin");
        if (!trigger) return;
        menu.id = "nma-account-menu-" + index;
        trigger.tabIndex = 0;
        trigger.setAttribute("role", "button");
        trigger.setAttribute("aria-controls", menu.id);
        trigger.setAttribute("aria-label", text.menu);

        function show(open) {
            trigger.setAttribute("aria-expanded", String(open));
            menu.style.display = open ? "block" : "none";
        }

        show(false);
        trigger.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            show(trigger.getAttribute("aria-expanded") !== "true");
        });
        trigger.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                trigger.click();
            }
        });
        container.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || trigger.getAttribute("aria-expanded") !== "true") return;
            show(false);
            trigger.focus();
        });
        document.addEventListener("click", (event) => {
            if (!container.contains(event.target)) show(false);
        });
    });
    return (active) => updates.forEach((update) => update(active));
}

function accountField(name, label, type, autocomplete, constraints = {}) {
    const id = "nma-auth-" + name;
    return element("div", {class: "form-group"},
        element("div", {class: "input-group"},
            element("input", {id, name, type, autocomplete, class: "input-signin", placeholder: " ", required: "", ...constraints}),
            element("label", {for: id, class: "comet-input-label"}, label)));
}

function mountAccountForm(form, kind, routes, text, user) {
    const register = kind === "register";
    const wrapper = form.closest(".signin");
    if (!register) wrapper?.querySelector(".d-flex.justify-content-between")?.remove();
    const next = returnDestination(routes);
    const email = accountField("email", text.email, "email", "email", {maxlength: 254});
    const password = accountField("password", text.password, "password",
        register ? "new-password" : "current-password", register ? {minlength: 8, maxlength: 128} : {maxlength: 128});
    const fields = element("div", {class: "form-box"});
    if (register) fields.append(accountField("name", text.name, "text", "name", {minlength: 2, maxlength: 120}));
    fields.append(email, password);
    if (register) {
        fields.append(accountField("confirm", text.confirm, "password", "new-password", {maxlength: 128}));
        fields.append(element("p", {class: "text-muted"}, text.passwordRule));
    }
    const status = element("p", {class: "form-text nma-entry-status", role: "status"});
    const submit = element("button", {type: "submit", class: "btn btn-continue"}, register ? text.register : text.signIn);
    const alternate = new URL(register ? routes.login : routes.register);
    if (next !== routes.account) alternate.searchParams.set("next", next.pathname + next.search + next.hash);
    const newForm = element("form", {method: "post", class: "nma-entry-form", "data-nma-api": ""}, fields, status,
        element("div", {class: "btn-box"}, submit),
        element("div", {class: "link-group"}, element("a", {class: "txt", href: alternate}, register ? text.signIn : text.register)));
    newForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (submit.disabled) return;
        const data = new FormData(newForm);
        if (register && data.get("password") !== data.get("confirm")) {
            issue(status, text.mismatch, true);
            newForm.elements.confirm.focus();
            return;
        }
        submit.disabled = true;
        issue(status, text.wait);
        const credentials = {email: data.get("email").trim(), password: data.get("password")};
        let created = false;
        try {
            if (register) {
                await api("/auth/register", {method: "POST", body: {...credentials, name: data.get("name").trim()}});
                created = true;
            }
            await api("/auth/session", {method: "POST", body: credentials});
            location.assign(next);
        } catch (error) {
            if (created) {
                status.replaceChildren(text.created + " ", element("a", {href: alternate}, text.signIn));
                status.dataset.error = "false";
                newForm.reset();
            } else {
                issue(status, messageFor(error, text), true);
                submit.disabled = false;
            }
        }
    });
    form.replaceWith(newForm);
    user.then((active) => {
        if (!active || document.activeElement?.closest(".nma-entry-form")) return;
        newForm.replaceWith(element("p", {class: "btn-box"},
            element("a", {class: "btn btn-continue", href: next}, text.account)));
    });
}

function labeledControl(id, title, control) {
    return element("label", {for: id, class: "nma-entry-field"}, title, control);
}

function showDoctor(doctor, defaults, context) {
    const {routes, text, session} = context;
    const today = clinicDate();
    const initialDate = /^\d{4}-\d{2}-\d{2}$/.test(defaults.date) && defaults.date >= today ? defaults.date : today;
    const date = element("input", {class: "form-control", type: "date", id: "nma-visit-date",
        required: "", min: today, value: initialDate});
    const time = element("select", {class: "form-control", id: "nma-visit-time"});
    const slotsStatus = element("p", {class: "nma-entry-status", role: "status"});
    const feedback = element("p", {class: "nma-entry-status", role: "status"});
    const reviews = element("div", {class: "nma-booking-reviews"});
    const actions = element("div", {class: "nma-booking-actions"});
    const dateForm = element("form", {class: "nma-booking-form", method: "post", "data-nma-api": ""},
        labeledControl(date.id, text.date, date), labeledControl(time.id, text.time, time), slotsStatus, actions, feedback);
    const close = element("button", {type: "button", class: "btn btn-sm"}, text.close);
    const dialog = element("dialog", {class: "nma-booking-dialog", "aria-labelledby": "nma-booking-title"},
        element("div", {class: "nma-booking-heading"},
            element("h2", {id: "nma-booking-title"}, doctor.name), close),
        element("p", {class: "nma-booking-specialty"}, doctor.specialty_name),
        dateForm, element("h3", {}, text.reviews), reviews);
    document.body.append(dialog);
    dialog.showModal();

    const book = element("button", {type: "submit", class: "btn btn-sm btn-default"}, text.book);
    const wait = element("button", {type: "button", class: "btn btn-sm btn-round-sm"}, text.waitDay);
    const account = element("a", {class: "btn btn-sm", href: routes.account, hidden: ""}, text.account);
    const signIn = element("a", {class: "btn btn-sm btn-default", href: routes.login}, text.signToBook);
    let active = null;
    let searching;
    let slots = [];
    let submitting = false;

    function selectedSlot() {
        return slots.find((slot) => slot.starts_at === time.value);
    }

    function update() {
        const selected = selectedSlot();
        book.disabled = submitting || !selected || selected.is_booked;
        wait.disabled = submitting || !date.value;
        wait.textContent = selected?.is_booked ? text.waitTime : text.waitDay;
        const bookedPage = new URL(location.href);
        bookedPage.searchParams.set("doctor", doctor.id);
        bookedPage.searchParams.set("date", date.value);
        signIn.href = loginFor(routes, bookedPage);
    }

    async function loadSlots() {
        searching?.abort();
        searching = new AbortController();
        const {signal} = searching;
        slots = [];
        time.replaceChildren(element("option", {value: ""}, text.choose));
        time.disabled = true;
        update();
        if (!date.value || !date.validity.valid) return;
        issue(slotsStatus, text.wait);
        const endpoint = active?.role === "patient" ? "availability" : "slots";
        try {
            const openSlots = await api("/doctors/" + doctor.id + "/" + endpoint + "?date=" + encodeURIComponent(date.value), {signal});
            if (signal.aborted) return;
            slots = openSlots;
            for (const slot of slots) {
                const label = visitTime(slot.starts_at) + (slot.is_booked ? " • " + text.taken : "");
                time.append(element("option", {value: slot.starts_at}, label));
            }
            time.disabled = !slots.length;
            issue(slotsStatus, slots.some((slot) => !slot.is_booked) ? "" : text.unavailable);
        } catch (error) {
            if (signal.aborted) return;
            if (error.status === 401) {
                active = null;
                actions.replaceChildren(signIn);
                return loadSlots();
            }
            issue(slotsStatus, messageFor(error, text), true);
        }
        update();
    }

    async function submitVisit(useWaitlist) {
        if (submitting || !dateForm.reportValidity()) return;
        const slot = selectedSlot();
        if (!useWaitlist && (!slot || slot.is_booked)) return;
        submitting = true;
        issue(feedback, text.wait);
        update();
        const body = useWaitlist ? {doctor_id: doctor.id, date: date.value} :
            {doctor_id: doctor.id, starts_at: slot.starts_at};
        if (useWaitlist && slot?.is_booked) body.requested_start = slot.starts_at;
        try {
            await api(useWaitlist ? "/waitlist" : "/appointments", {method: "POST", body});
            issue(feedback, useWaitlist ? text.waiting : text.success);
            account.hidden = false;
            await loadSlots();
        } catch (error) {
            if (error.status === 401) {
                active = null;
                actions.replaceChildren(signIn);
            }
            issue(feedback, messageFor(error, text), true);
            if (error.status === 409 || error.status === 401) await loadSlots();
        } finally {
            submitting = false;
            update();
        }
    }

    dateForm.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (active?.role === "patient") submitVisit(false);
    });
    wait.addEventListener("click", () => submitVisit(true));
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
        searching?.abort();
        dialog.remove();
    });
    date.addEventListener("change", () => {
        issue(feedback, "");
        loadSlots();
    });
    time.addEventListener("change", update);

    session.user.then((visitor) => {
        if (!dialog.open) return;
        active = visitor;
        if (active?.role === "patient") actions.append(book, wait, account);
        else if (active) actions.append(element("p", {}, text.patientOnly));
        else actions.append(signIn);
        loadSlots();
    });
    reviews.append(element("p", {role: "status"}, text.wait));
    api("/doctors/" + doctor.id + "/reviews").then((results) => {
        if (!results.reviews.length) {
            reviews.replaceChildren(element("p", {}, text.noReviews));
            return;
        }
        const list = element("ul");
        for (const review of results.reviews) {
            list.append(element("li", {}, element("strong", {}, review.rating + " / 5"), " " + review.comment));
        }
        reviews.replaceChildren(element("p", {class: "nma-review-rating"}, results.average_rating + " / 5"), list);
    }).catch((error) => reviews.replaceChildren(element("p", {role: "status"}, messageFor(error, text))));
}

const directorySpecialties = {
    "anesthesiology": {
        en: ["Anaesthesiology", "Anesthesiologist"], ru: ["Анестезиология"], kk: ["Анестезиология"], ko: ["마취과", "마취통증의학과"],
    },
    "cardiology": {
        en: ["Cardiologist"], ru: ["Кардиология"], kk: ["Кардиология", "Жүрек дәрігері"], ko: ["심장내과", "순환기내과"],
    },
    "dermatology": {
        en: ["Dermatologist"], ru: ["Дерматология"], kk: ["Дерматология"], ko: ["피부과"],
    },
    "endocrinology": {
        en: ["Endocrinologist"], ru: ["Эндокринология"], kk: ["Эндокринология"], ko: ["내분비내과"],
    },
    "endoscopy": {
        en: ["Endoscopist"], ru: ["Эндоскопия", "Эндоскопист"], kk: ["Эндоскопия", "Эндоскопист"], ko: ["내시경과"],
    },
    "family medicine": {
        en: ["Family physician", "Family doctor"], ru: ["Семейная медицина", "Семейный врач"],
        kk: ["Отбасылық медицина", "Отбасылық дәрігер"], ko: ["가정의학과"],
    },
    "gastroenterology": {
        en: ["Gastroenterologist"], ru: ["Гастроэнтерология"], kk: ["Гастроэнтерология"], ko: ["소화기내과"],
    },
    "general practice": {
        en: ["General practitioner"], ru: ["Общая врачебная практика", "Терапевт", "Врач общей практики"],
        kk: ["Жалпы дәрігерлік практика", "Жалпы практика дәрігері", "Терапевт"], ko: ["일반진료", "일반의"],
    },
    "neurology": {
        en: ["Neurologist"], ru: ["Неврология", "Невропатолог"], kk: ["Невропатология", "Неврология"], ko: ["신경내과"],
    },
    "obstetrics and gynecology": {
        en: ["Obstetrician", "Gynecologist", "Gynaecology"], ru: ["Акушерство и гинекология", "Гинеколог"],
        kk: ["Акушерлік және гинекология", "Гинеколог"], ko: ["산부인과"],
    },
    "oncology": {
        en: ["Oncologist"], ru: ["Онкология"], kk: ["Онкология"], ko: ["종양내과"],
    },
    "ophthalmology": {
        en: ["Ophthalmologist"], ru: ["Офтальмология", "Окулист"], kk: ["Офтальмология", "Көз дәрігері"], ko: ["안과"],
    },
    "orthopaedic surgery": {
        en: ["Orthopedic surgery", "Orthopaedist", "Orthopedist"],
        ru: ["Ортопедия", "Ортопедическая хирургия"], kk: ["Ортопедия", "Ортопедиялық хирургия"], ko: ["정형외과"],
    },
    "otolaryngology": {
        en: ["Otolaryngologist", "ENT"], ru: ["Отоларингология", "Оториноларингология", "ЛОР"],
        kk: ["Оториноларингология", "Отоларингология", "ЛОР"], ko: ["이비인후과"],
    },
    "pediatrics": {
        en: ["Paediatrics", "Pediatrician"], ru: ["Педиатрия"], kk: ["Педиатрия", "Балалар дәрігері"], ko: ["소아청소년과", "소아과"],
    },
    "physical therapy": {
        en: ["Physical therapist", "Physiotherapy", "Physiotherapist"], ru: ["Физиотерапия", "Физиотерапевт"],
        kk: ["Физиотерапия", "Физиотерапевт"], ko: ["물리치료과"],
    },
    "pulmonology": {
        en: ["Pulmonologist"], ru: ["Пульмонология"], kk: ["Пульмонология"], ko: ["호흡기내과"],
    },
    "radiology": {
        en: ["Radiologist"], ru: ["Радиология", "Рентгенолог"], kk: ["Радиология", "Рентгенолог"], ko: ["영상의학과"],
    },
    "urology": {
        en: ["Urologist"], ru: ["Урология"], kk: ["Урология"], ko: ["비뇨의학과", "비뇨기과"],
    },
};

function normalizeDirectoryQuery(value) {
    return value.normalize("NFKC").toLowerCase().replaceAll("ё", "е").trim().replace(/\s+/g, " ");
}

function mountDirectory(container, context) {
    const {locale, text} = context;
    const search = element("input", {type: "search", id: "nma-doctor-search", class: "form-control", maxlength: 120});
    const specialty = element("select", {id: "nma-specialty", class: "form-control"},
        element("option", {value: ""}, text.all));
    const find = element("button", {type: "submit", class: "btn btn-sm btn-default"}, text.find);
    const filter = element("form", {class: "nma-directory-filter"}, labeledControl(search.id, text.search, search),
        labeledControl(specialty.id, text.specialty, specialty), find);
    const status = element("p", {class: "nma-entry-status", role: "status"});
    const results = element("div", {class: "nma-directory-list"});
    const catalog = element("section", {id: "nma-doctor-directory", class: "nma-live-catalog", "aria-labelledby": "nma-directory-title"},
        element("h2", {id: "nma-directory-title", class: "ohc-hs-3"}, text.directory), filter, status, results);
    const poster = new URL("staff.webp", import.meta.url);
    const roster = api(new URL("doctor-roster.json", import.meta.url))
        .then((profiles) => new Map(profiles.map((profile) => [profile.name, profile])))
        .catch(() => new Map());
    const params = new URLSearchParams(location.search);
    const requestedDoctor = Number(params.get("doctor"));
    let reopen = requestedDoctor > 0;
    let loading;
    let activeDoctors = [];

    function specialtyNames(name) {
        const titles = directorySpecialties[normalizeDirectoryQuery(name)];
        const localized = locale === "en" ? [] : titles?.[locale] || [];
        return [...localized, name, ...(titles?.en || [])];
    }

    function card(doctor) {
        const view = element("button", {type: "button", class: "btn btn-sm btn-round-sm"}, text.view);
        view.addEventListener("click", () => showDoctor(doctor, {}, context));
        return element("article", {class: "nma-directory-card"},
            element("figure", {class: "nma-directory-thumb"},
                element("img", {src: doctor.photo || poster, alt: "", loading: "lazy", width: 320, height: 320})),
            element("div", {class: "nma-directory-content"},
                element("h3", {class: "ohc-hs-4"}, doctor.name),
                element("p", {}, doctor.specialty_name), view));
    }

    async function loadDoctors() {
        loading?.abort();
        loading = new AbortController();
        const {signal} = loading;
        const query = normalizeDirectoryQuery(search.value);
        const specialtyId = Number(specialty.value);
        issue(status, text.wait);
        try {
            const [doctors, profiles] = await Promise.all([api("/doctors", {signal}), roster]);
            if (signal.aborted) return;
            activeDoctors = doctors.map((doctor) => {
                const profile = profiles.get(doctor.name);
                const name = profile?.names[locale] || doctor.name;
                const specialties = specialtyNames(doctor.specialty_name);
                return {
                    ...doctor, name, specialty_name: specialties[0],
                    originalName: doctor.name, photo: profile?.photo,
                    searchTerms: [name, doctor.name, ...specialties].map(normalizeDirectoryQuery),
                };
            });
            const matches = activeDoctors.filter((doctor) =>
                (!specialtyId || doctor.specialty_id === specialtyId) &&
                doctor.searchTerms.some((term) => term.includes(query)));
            results.replaceChildren(...matches.map(card));
            issue(status, matches.length ? "" : text.noDoctors);
            if (reopen) {
                reopen = false;
                const doctor = activeDoctors.find((record) => record.id === requestedDoctor);
                if (doctor) showDoctor(doctor, {date: params.get("date") || ""}, context);
            }
        } catch (error) {
            if (signal.aborted) return;
            activeDoctors = [];
            results.replaceChildren();
            issue(status, messageFor(error, text), true);
        }
    }

    filter.addEventListener("submit", (event) => {
        event.preventDefault();
        loadDoctors();
    });
    search.addEventListener("input", () => {
        if (!search.value.trim()) loadDoctors();
    });
    specialty.addEventListener("change", loadDoctors);
    const archive = container.querySelector(".list-type-clinic-reservation, .list-type-staff, .filter-type-term");
    if (archive) {
        archive.before(catalog, element("h2", {class: "ohc-hs-4 nma-directory-archive"}, text.archive));
    } else {
        container.prepend(catalog);
    }
    container.querySelectorAll(".list-type-clinic-reservation .meta-reservation a").forEach((link) => {
        link.href = "#nma-doctor-directory";
        link.addEventListener("click", (event) => {
            const name = link.closest("article")?.querySelector(".entry-card-title")?.textContent.trim();
            const doctor = activeDoctors.find((entry) => entry.name === name || entry.originalName === name);
            if (!doctor) return;
            event.preventDefault();
            showDoctor(doctor, {}, context);
        });
    });

    api("/specialties").then((specialties) => {
        const options = specialties.map(({id, name}) => ({id, label: specialtyNames(name)[0]}));
        options.sort((left, right) => left.label.localeCompare(right.label, locale));
        for (const {id, label} of options) {
            specialty.append(element("option", {value: id}, label));
        }
    }).catch(() => {
        // Searching by name remains available while the specialty service is unreachable.
        specialty.disabled = true;
    });
    loadDoctors();
}

export function initEntry(siteRoot, locale) {
    const text = translations[locale] || translations.en;
    const prefix = localePrefixes[locale] || "";
    const account = new URL("account/", siteRoot);
    if (prefix) account.searchParams.set("lang", locale);
    const routes = {
        login: new URL(prefix + accountRoutes.login, siteRoot),
        register: new URL(prefix + accountRoutes.register, siteRoot),
        account,
    };
    const current = new URL(location.href);
    const kind = accountPage(current);
    const main = document.querySelector("main");
    const form = kind === "register" ? main?.querySelector("form.form-signup") :
        main?.querySelector("form.form-signin.type-email");
    if (kind && !form) {
        const destination = accountDestination(current, kind, siteRoot);
        if (current.href !== destination.href) location.replace(destination);
        return;
    }

    for (const link of document.querySelectorAll("a[href]")) {
        let url;
        try {
            url = new URL(link.href, siteRoot);
        } catch {
            continue;
        }
        if (url.origin !== location.origin && !originalHosts.has(url.hostname)) continue;
        const kind = accountPage(url);
        if (kind) link.href = accountDestination(url, kind, siteRoot);
    }

    const session = {};
    const updateMenus = setupAccountMenus(routes, text);
    function refreshSession() {
        const request = api("/auth/me").catch(() => null);
        session.user = request;
        request.then((active) => {
            if (session.user === request) updateMenus(active);
        });
    }
    document.addEventListener("nma:sign-in-required", () => {
        session.user = Promise.resolve(null);
        updateMenus(null);
    });
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) refreshSession();
    });
    refreshSession();
    if (kind && form) mountAccountForm(form, kind, routes, text, session.user);
    const directory = main?.querySelector("article .wp-block-post-content");
    if (directory && directoryPage(current)) mountDirectory(directory, {routes, locale, text, session});
}
