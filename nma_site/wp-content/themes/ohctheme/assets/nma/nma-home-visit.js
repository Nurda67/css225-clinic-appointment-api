import { api, clinicDate } from "./nma-api.js";
import { el, setStatus } from "./nma-account-ui.js";

const translations = {
    en: {
        title: "Request a home visit", close: "Close", submit: "Send request",
        name: "Full name", address: "Visit address", doctor: "Preferred doctor",
        date: "Preferred date", time: "Preferred time", contact: "Phone or email",
        fallback: "Backup contact (optional)", pick: "Choose a doctor",
        hours: "Clinic time (UTC+05:00). Pick a time between 08:00 and 12:00 from tomorrow onward.",
        consent: "I agree to the", privacy: "Privacy Policy", and: "and", terms: "Terms of Use",
        loading: "Loading doctors…", unavailable: "No doctors are currently available for requests.",
        doctorError: "The doctor list could not be loaded.", retry: "Retry", sending: "Sending your request…",
        submitted: "Request received. The time is awaiting clinic confirmation.",
        error: "Your request could not be sent. Check the form and try again.",
        doctorChanged: "This doctor is no longer available. Choose another doctor.",
    },
    ru: {
        title: "Заявка на выезд врача на дом", close: "Закрыть", submit: "Отправить заявку",
        name: "Имя и фамилия", address: "Адрес выезда", doctor: "Желаемый врач",
        date: "Желаемая дата", time: "Желаемое время", contact: "Телефон или электронная почта",
        fallback: "Запасной контакт (необязательно)", pick: "Выберите врача",
        hours: "Время клиники (UTC+05:00). Выберите время с 08:00 до 12:00, начиная с завтрашнего дня.",
        consent: "Я принимаю", privacy: "политику конфиденциальности", and: "и", terms: "условия использования",
        loading: "Загружаем список врачей…", unavailable: "Сейчас нет врачей, доступных для заявки.",
        doctorError: "Не удалось загрузить список врачей.", retry: "Повторить", sending: "Отправляем заявку…",
        submitted: "Заявка принята. Время выезда ожидает подтверждения клиники.",
        error: "Не удалось отправить заявку. Проверьте данные и повторите попытку.",
        doctorChanged: "Этот врач больше недоступен. Выберите другого врача.",
    },
    kk: {
        title: "Үйге дәрігер шақыру", close: "Жабу", submit: "Өтінімді жіберу",
        name: "Аты-жөні", address: "Мекенжай", doctor: "Қалаған дәрігер",
        date: "Қалаған күн", time: "Қалаған уақыт", contact: "Телефон немесе электрондық пошта",
        fallback: "Қосымша байланыс (міндетті емес)", pick: "Дәрігерді таңдаңыз",
        hours: "Емхана уақыты (UTC+05:00). Ертеңнен бастап 08:00–12:00 аралығындағы уақытты таңдаңыз.",
        consent: "Мен", privacy: "құпиялылық саясатымен", and: "және", terms: "қызмет көрсету шарттарымен келісемін",
        loading: "Дәрігерлер тізімі жүктелуде…", unavailable: "Қазір өтінімге қолжетімді дәрігерлер жоқ.",
        doctorError: "Дәрігерлер тізімін жүктеу мүмкін болмады.", retry: "Қайталау", sending: "Өтінім жіберілуде…",
        submitted: "Өтінім қабылданды. Емхана келу уақытын әлі растауы керек.",
        error: "Өтінімді жіберу мүмкін болмады. Деректерді тексеріп, қайта көріңіз.",
        doctorChanged: "Бұл дәрігер қолжетімсіз. Басқа дәрігерді таңдаңыз.",
    },
    ko: {
        title: "방문 진료 신청", close: "닫기", submit: "신청하기",
        name: "성명", address: "방문 주소", doctor: "희망 의사",
        date: "희망 날짜", time: "희망 시간", contact: "전화번호 또는 이메일",
        fallback: "예비 연락처(선택)", pick: "의사를 선택하세요",
        hours: "클리닉 시간(UTC+05:00) 기준으로 내일부터 08:00~12:00 사이의 시간을 선택하세요.",
        consent: "", privacy: "개인정보 처리방침", and: "및", terms: "이용약관에 동의합니다",
        loading: "의사 목록을 불러오는 중…", unavailable: "현재 신청할 수 있는 의사가 없습니다.",
        doctorError: "의사 목록을 불러올 수 없습니다.", retry: "다시 시도", sending: "신청을 보내는 중…",
        submitted: "신청이 접수되었습니다. 방문 시간은 클리닉의 확인을 기다리고 있습니다.",
        error: "신청을 보내지 못했습니다. 입력 내용을 확인하고 다시 시도하세요.",
        doctorChanged: "이 의사는 현재 신청할 수 없습니다. 다른 의사를 선택하세요.",
    },
};

export function mountHomeVisitDialog(trigger, {
    locale = document.documentElement.lang.split("-")[0].toLowerCase(), getName = () => "",
} = {}) {
    const copy = translations[locale] || translations.en;
    const prefix = { ru: "/ru", kk: "/kk-kz", ko: "/ko" }[locale] || "";
    const labelled = (label, control) => el("label", { class: "nma-home-visit-field" }, label, control);
    const input = (name, attrs) => el("input", { name, ...attrs });
    const close = el("button", { type: "button", class: "nma-home-visit-secondary", autofocus: true }, copy.close);
    const name = input("name", { type: "text", autocomplete: "name", required: true, minlength: 2, maxlength: 120 });
    const doctor = el("select", { name: "doctor_id", required: true });
    const date = input("preferred_date", { type: "date", required: true, "aria-describedby": "home-visit-hours" });
    const time = input("preferred_time", {
        type: "time", min: "08:00", max: "12:00", required: true, "aria-describedby": "home-visit-hours",
    });
    const feedback = el("p", { class: "nma-home-visit-status", role: "status", "aria-live": "polite" });
    const retry = el("button", { type: "button", class: "nma-home-visit-secondary", hidden: true }, copy.retry);
    const submit = el("button", { type: "submit", class: "nma-home-visit-primary", disabled: true }, copy.submit);
    const consent = el("label", { class: "nma-home-visit-consent" },
        input("consent", { type: "checkbox", required: true }),
        el("span", {}, copy.consent, copy.consent ? " " : "", el("a", { href: prefix + "/privacy-policy/" }, copy.privacy),
            " " + copy.and + " ", el("a", { href: prefix + "/terms-of-service/" }, copy.terms), "."));
    const form = el("form", { class: "nma-home-visit-form", method: "post", action: "/home-visit-requests", "data-nma-api": true },
        labelled(copy.name, name),
        labelled(copy.address, el("textarea", { name: "address", autocomplete: "street-address", rows: 2, required: true, minlength: 3, maxlength: 500 })),
        labelled(copy.doctor, doctor),
        el("div", { class: "nma-home-visit-when" }, labelled(copy.date, date), labelled(copy.time, time)),
        el("p", { id: "home-visit-hours", class: "nma-home-visit-hint" }, copy.hours),
        labelled(copy.contact, input("primary_contact", { type: "text", required: true, minlength: 3, maxlength: 120 })),
        labelled(copy.fallback, input("fallback_contact", { type: "text", minlength: 3, maxlength: 120 })),
        consent,
        el("div", { class: "nma-home-visit-actions" }, submit),
    );
    const dialog = el("dialog", {
        id: "nma-home-visit-dialog", class: "nma-home-visit-dialog", lang: locale, "aria-labelledby": "nma-home-visit-title",
    }, el("div", { class: "nma-home-visit-heading" }, el("h2", { id: "nma-home-visit-title" }, copy.title), close),
    el("div", { class: "nma-home-visit-content" }, feedback, retry, form));
    document.body.append(dialog);

    let sending = false;
    let directoryRequest;
    let names;

    async function loadDoctors() {
        directoryRequest?.abort();
        const request = new AbortController();
        directoryRequest = request;
        const lastDoctor = doctor.value;
        doctor.replaceChildren(el("option", { value: "" }, copy.pick));
        retry.hidden = true;
        submit.disabled = true;
        doctor.disabled = true;
        setStatus(feedback, copy.loading);
        try {
            names ??= locale === "en" ? Promise.resolve([]) : api(new URL("doctor-roster.json", import.meta.url)).catch(() => []);
            const [doctors, roster] = await Promise.all([api("/doctors", { signal: request.signal }), names]);
            if (request.signal.aborted) return;
            const localName = new Map(roster.map((profile) => [profile.name, profile.names[locale]]));
            for (const person of doctors) {
                doctor.append(el("option", { value: person.id }, (localName.get(person.name) || person.name) + " · " + person.specialty_name));
            }
            if (doctors.some((person) => String(person.id) === lastDoctor)) doctor.value = lastDoctor;
            doctor.disabled = submit.disabled = !doctors.length;
            setStatus(feedback, doctors.length ? "" : copy.unavailable);
        } catch (error) {
            if (request.signal.aborted) return;
            setStatus(feedback, copy.doctorError, true);
            retry.hidden = false;
        }
    }

    trigger.addEventListener("click", () => {
        if (form.hidden) form.reset();
        form.hidden = false;
        if (!name.value) name.value = getName();
        date.min = clinicDate(1);
        dialog.showModal();
        void loadDoctors();
    });
    close.addEventListener("click", () => dialog.close());
    retry.addEventListener("click", () => void loadDoctors());
    dialog.addEventListener("cancel", (event) => {
        if (sending) event.preventDefault();
    });
    dialog.addEventListener("close", () => {
        directoryRequest?.abort();
        if (!trigger.hidden) trigger.focus();
    });
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (sending || submit.disabled) return;
        const data = new FormData(form);
        sending = submit.disabled = close.disabled = true;
        form.setAttribute("aria-busy", "true");
        setStatus(feedback, copy.sending);
        try {
            await api("/home-visit-requests", { method: "POST", body: {
                name: data.get("name").trim(), address: data.get("address").trim(),
                doctor_id: Number(data.get("doctor_id")), preferred_date: data.get("preferred_date"),
                preferred_time: data.get("preferred_time"), primary_contact: data.get("primary_contact").trim(),
                fallback_contact: data.get("fallback_contact").trim() || null, consent: data.has("consent"),
            } });
            form.hidden = true;
            setStatus(feedback, copy.submitted);
        } catch (error) {
            const message = { home_visit_doctor: copy.doctorChanged, home_visit_date: copy.hours,
                home_visit_time: copy.hours }[error.code];
            setStatus(feedback, message || copy.error, true);
            retry.hidden = error.code !== "home_visit_doctor";
        } finally {
            sending = submit.disabled = close.disabled = false;
            form.removeAttribute("aria-busy");
            if (form.hidden) close.focus();
        }
    });
    trigger.disabled = false;
    return () => {
        form.reset();
        if (dialog.open) dialog.close();
    };
}

const trigger = document.querySelector(".nma-home-visit-trigger");
if (trigger) mountHomeVisitDialog(trigger);
