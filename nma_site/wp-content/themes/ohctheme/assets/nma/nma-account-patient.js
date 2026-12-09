import { api, clinicDate, visitTime } from "./nma-api.js";
import { button, el, field, section, setStatus, status } from "./nma-account-ui.js";

const appointmentPage = "/clinic/clinic-reservation/";
const visitStatuses = {
    booked: "Booked",
    cancelled: "Cancelled",
    done: "Completed",
    no_show: "Missed",
};
const waitStatuses = {
    waiting: "Waiting",
    offered: "Time offered",
    booked: "Booked",
    expired: "Expired",
};
const replacementStatuses = { pending: "Awaiting your response", accepted: "Accepted", stale: "Expired" };

function empty(text) {
    return el("p", { class: "nma-account-empty" }, text);
}

function group(title, cards, emptyMessage) {
    return section(title, cards.length ? el("div", { class: "nma-account-list" }, cards) : empty(emptyMessage));
}

function card(title, ...contents) {
    return el("article", { class: "nma-account-card" }, el("h3", {}, title), contents);
}

function form(...fields) {
    return el("form", { class: "form nma-account-form" }, fields);
}

function submit(label) {
    return el("button", { class: "btn nma-action", type: "submit" }, label);
}

function textArea(name, value, maxLength, required = false) {
    const control = el("textarea", { name, rows: 3, maxlength: maxLength, required: required || undefined });
    control.value = value;
    return control;
}

function doctorName(doctors, id) {
    return doctors.find((doctor) => doctor.id === id)?.name || `Doctor #${id}`;
}

function showError(message, error) {
    setStatus(message, error.message || "Please try again.", true);
}

async function save(control, message, request, complete, recover) {
    if (control.disabled) return;
    control.disabled = true;
    setStatus(message, "Saving…");
    try {
        const result = await request();
        await complete(result);
    } catch (error) {
        showError(message, error);
        if (recover) await recover(error);
    } finally {
        control.disabled = false;
    }
}

function dateInput(value, minimum = clinicDate(), maximum) {
    return el("input", { type: "date", name: "date", required: true, value, min: minimum, max: maximum });
}

function option(value, label) {
    return el("option", { value }, label);
}

function slotPicker({ doctorId, day, minimum = clinicDate(), maximum, label, request, complete }) {
    const date = dateInput(day, minimum, maximum);
    const slots = el("select", { name: "starts_at", required: true, disabled: true });
    const send = submit(label);
    const availability = status();
    const message = status();
    const box = form(field("Date", date), field("Available time", slots), availability, send, message);
    let loading;

    async function loadSlots() {
        loading?.abort();
        const controller = new AbortController();
        loading = controller;
        slots.replaceChildren(option("", "Choose a time"));
        slots.value = "";
        slots.disabled = true;
        send.disabled = true;
        if (!date.value || !date.validity.valid) {
            setStatus(availability, "Choose a valid date.");
            return;
        }

        setStatus(availability, "Loading available times…");
        try {
            const available = await api(`/doctors/${doctorId}/slots?date=${encodeURIComponent(date.value)}`, {
                signal: controller.signal,
            });
            if (controller.signal.aborted) return;
            for (const slot of available) slots.append(option(slot.starts_at, visitTime(slot.starts_at)));
            slots.disabled = available.length === 0;
            setStatus(availability, available.length ? "" : "No available times. Choose another date.");
        } catch (error) {
            if (!controller.signal.aborted) showError(availability, error);
        }
    }

    date.addEventListener("change", loadSlots);
    slots.addEventListener("change", () => { send.disabled = !slots.value; setStatus(message, ""); });
    box.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!slots.value || !box.reportValidity()) return;
        date.disabled = true;
        slots.disabled = true;
        await save(send, message, () => request(slots.value), complete, async (error) => {
            if (error.status === 409) {
                date.disabled = false;
                await loadSlots();
            }
        });
        date.disabled = false;
        slots.disabled = slots.options.length <= 1;
        send.disabled = !slots.value || slots.disabled;
    });
    loadSlots();
    return box;
}

async function editIntake(visit, target) {
    const message = status();
    target.replaceChildren(message);
    setStatus(message, "Loading questionnaire…");
    const path = `/appointments/${visit.id}/intake`;
    let existing = { reason: "", questions: "" };
    try {
        existing = await api(path);
    } catch (error) {
        if (error.status !== 404 || error.code !== "intake_not_found") {
            showError(message, error);
            return;
        }
    }
    if (target.firstChild !== message) return;
    const reason = textArea("reason", existing.reason, 500, true);
    const questions = textArea("questions", existing.questions, 1000);
    const send = submit("Save questionnaire");
    const entry = form(field("Reason for your visit", reason), field("Questions for the doctor", questions), send, message);
    setStatus(message, "");
    entry.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!reason.value.trim()) {
            setStatus(message, "Enter a reason for your visit.", true);
            reason.focus();
            return;
        }
        save(send, message, () => api(path, {
            method: "PUT", body: { reason: reason.value.trim(), questions: questions.value.trim() },
        }), () => setStatus(message, "Questionnaire saved."));
    });
    target.replaceChildren(el("h4", {}, "Questionnaire"), entry);
}

function visitCard(visit, doctors, finish) {
    const actions = el("div", { class: "nma-account-actions" });
    const details = el("div", { class: "nma-account-details" });
    const future = visit.status === "booked" && Date.parse(visit.starts_at) > Date.now();
    const heading = doctorName(doctors, visit.doctor_id);
    const time = el("p", {}, visitTime(visit.starts_at), " · ", visitStatuses[visit.status] || visit.status);
    if (visit.status === "booked") actions.append(button("Questionnaire", () => editIntake(visit, details)));
    if (future) actions.append(
        button("Reschedule", () => details.replaceChildren(
            el("h4", {}, "Choose a new time"),
            slotPicker({
                doctorId: visit.doctor_id, day: visit.starts_at.slice(0, 10), label: "Save new time",
                request: (starts_at) => api(`/appointments/${visit.id}/reschedule`, {
                    method: "PATCH", body: { starts_at },
                }),
                complete: () => finish("Appointment rescheduled."),
            }),
        )),
        button("Cancel appointment", () => {
            const message = status();
            const confirm = button("Confirm cancellation", () => save(confirm, message, () => api(
                `/appointments/${visit.id}`, { method: "PATCH", body: { status: "cancelled" } },
            ), () => finish("Appointment cancelled.")));
            details.replaceChildren(
                el("p", {}, `Cancel your visit with ${heading} on ${visitTime(visit.starts_at)}?`),
                el("div", { class: "nma-account-actions" }, confirm, button("Keep appointment", () => details.replaceChildren())),
                message,
            );
            confirm.focus();
        }),
    );
    return card(heading, time, actions, details);
}

function followUpCard(item, doctors, finish) {
    const details = el("div", { class: "nma-account-details" });
    const min = item.start_date > clinicDate() ? item.start_date : clinicDate();
    if (item.booked_appointment_id) {
        details.append(el("p", {}, "Follow-up booked."));
    } else if (item.end_date < min) {
        details.append(el("p", {}, "The recommended dates have passed."));
    } else {
        details.append(button("Choose follow-up time", () => details.replaceChildren(slotPicker({
            doctorId: item.doctor_id, day: min, minimum: min, maximum: item.end_date, label: "Book follow-up",
            request: (starts_at) => api(`/follow-ups/${item.id}/book`, { method: "POST", body: { starts_at } }),
            complete: () => finish("Follow-up booked."),
        }))));
    }
    return card(doctorName(doctors, item.doctor_id),
        el("p", {}, `Recommended dates: ${item.start_date} – ${item.end_date}`), details);
}

function decisionAction(label, path, success, finish, method = "POST") {
    const message = status();
    const control = button(label, () => save(control, message, () => api(path, { method }), () => finish(success)));
    return el("div", { class: "nma-account-details" }, control, message);
}

function waitlistCard(item, doctors, finish) {
    const offered = item.status === "offered" && Date.parse(item.offered_start) > Date.now();
    const state = item.status === "offered" && !offered ? "Expired" : waitStatuses[item.status];
    return card(doctorName(doctors, item.doctor_id),
        el("p", {}, `${item.day} · ${state || item.status}`),
        item.requested_start ? el("p", {}, `Preferred: ${visitTime(item.requested_start)}`) : null,
        offered ? el("p", {}, `Offered: ${visitTime(item.offered_start)}`) : null,
        offered ? decisionAction("Accept waitlist offer", `/waitlist/${item.id}/accept`, "Visit booked from the waitlist.", finish) : null,
    );
}

function replacementCard(item, doctors, finish) {
    const active = item.status === "pending" && Date.parse(item.starts_at) > Date.now();
    return card(`Replacement for ${doctorName(doctors, item.original_doctor_id)}`,
        el("p", {}, `${doctorName(doctors, item.replacement_doctor_id)} · ${visitTime(item.starts_at)}`),
        el("p", {}, item.status === "pending" && !active ? "Expired" : replacementStatuses[item.status] || item.status),
        active ? decisionAction("Accept replacement", `/shift-replacements/${item.id}/accept`,
            "Replacement accepted.", finish) : null,
    );
}

function reviewForm(visit, finish) {
    const rating = el("select", { name: "rating", required: true },
        option("", "Choose a rating"), [5, 4, 3, 2, 1].map((value) => option(value, `${value} / 5`)));
    const comment = textArea("comment", "", 1000);
    const send = submit("Submit review");
    const message = status();
    const entry = form(field("Rating", rating), field("Comment", comment), send, message);
    entry.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!entry.reportValidity()) return;
        save(send, message, () => api(`/appointments/${visit.id}/review`, {
            method: "POST", body: { rating: Number(rating.value), comment: comment.value.trim() },
        }), () => finish("Review submitted for moderation."));
    });
    return entry;
}

function certificateAction(visit, certificate, finish) {
    const path = `/appointments/${visit.id}/certificate`;
    if (!certificate) return decisionAction("Request PDF certificate", path, "Certificate requested.", finish);
    if (certificate.status !== "approved") return el("p", {}, "Certificate awaiting approval.");
    const message = status();
    const download = button("Download PDF certificate", () => save(download, message, async () => {
        const pdf = await api(`${path}.pdf`, { binary: true });
        const url = URL.createObjectURL(pdf);
        const link = el("a", { href: url, download: `attendance-${visit.id}.pdf` });
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, () => setStatus(message, "Certificate downloaded.")));
    return el("div", {}, download, message);
}

export async function renderPatient(root, user) {
    const navigation = el("nav", { class: "nma-account-actions", "aria-label": "Patient account" });
    const announcement = status();
    const panel = el("div", { class: "nma-account-panel" });
    root.replaceChildren(navigation, announcement, panel);
    const doctorsPromise = api("/doctors").catch(() => []);
    const tabs = new Map();

    const pages = {
        "Appointments": async (finish) => {
            const [visits, doctors] = await Promise.all([api("/appointments"), doctorsPromise]);
            const upcoming = (visit) => visit.status === "booked" && Date.parse(visit.starts_at) > Date.now();
            return [
                el("a", { class: "btn nma-action", href: appointmentPage }, "Book appointment"),
                group("Upcoming appointments", visits.filter(upcoming).map((visit) => visitCard(visit, doctors, finish)),
                    "You have no upcoming appointments."),
                group("Visit history", visits.filter((visit) => !upcoming(visit)).reverse()
                    .map((visit) => visitCard(visit, doctors, finish)), "You have no previous visits."),
            ];
        },
        "Consultations": async (finish) => {
            const [records, recommendations, doctors] = await Promise.all([
                api(`/patients/${user.id}/medical-records`), api("/follow-ups"), doctorsPromise,
            ]);
            return [
                group("Consultation history", records.map((record) => card(doctorName(doctors, record.doctor_id),
                    el("p", {}, visitTime(record.created_at)), el("h4", {}, "Diagnosis"), el("p", {}, record.diagnosis),
                    record.notes ? el("p", {}, record.notes) : null)), "You have no consultation notes yet."),
                group("Recommended follow-ups", recommendations.map((item) => followUpCard(item, doctors, finish)),
                    "You have no follow-up recommendations."),
            ];
        },
        "Waitlist and replacements": async (finish) => {
            const [waiting, replacements, doctors] = await Promise.all([
                api("/waitlist"), api("/shift-replacements"), doctorsPromise,
            ]);
            return [
                el("a", { class: "btn nma-action", href: appointmentPage }, "Join waitlist from the doctor directory"),
                group("Your waitlist", waiting.map((item) => waitlistCard(item, doctors, finish)),
                    "You have no waitlist entries."),
                group("Doctor replacements", replacements.map((item) => replacementCard(item, doctors, finish)),
                    "You have no replacement offers."),
            ];
        },
        "Notifications": async (finish) => {
            const notifications = await api("/notifications");
            return group("Notifications", notifications.map((notice) => card(visitTime(notice.created_at),
                el("p", {}, notice.message),
                notice.read_at ? el("p", {}, "Read") : decisionAction("Mark as read", `/notifications/${notice.id}/read`,
                    "Notification marked as read.", finish, "PATCH"))), "You have no notifications.");
        },
        "Reviews and certificates": async (finish) => {
            const [visits, reviews, certificates, doctors] = await Promise.all([
                api("/appointments?status=done"), api("/reviews/me"), api("/certificates"), doctorsPromise,
            ]);
            const cards = visits.map((visit) => {
                const review = reviews.find((item) => item.appointment_id === visit.id);
                const certificate = certificates.find((item) => item.appointment_id === visit.id);
                return card(doctorName(doctors, visit.doctor_id), el("p", {}, visitTime(visit.starts_at)),
                    el("h4", {}, "Your review"),
                    review ? el("div", {}, el("p", {}, `${review.rating} / 5 · ${review.status === "published"
                        ? "Published" : "Awaiting moderation"}`), review.comment ? el("p", {}, review.comment) : null)
                        : reviewForm(visit, finish),
                    el("h4", {}, "Proof of attendance"), certificateAction(visit, certificate, finish));
            });
            return group("Reviews and certificates", cards, "You can review a completed visit and request its certificate.");
        },
    };

    async function openPage(name, clearAnnouncement = true) {
        if (clearAnnouncement) setStatus(announcement, "");
        for (const [label, control] of tabs) control.setAttribute("aria-pressed", String(label === name));
        const staging = el("div", { class: "nma-account-panel-content" }, el("p", { role: "status" }, "Loading…"));
        panel.replaceChildren(staging);
        try {
            const contents = await pages[name](async (message) => {
                if (panel.firstChild !== staging || !panel.isConnected) return;
                setStatus(announcement, message);
                await openPage(name, false);
            });
            staging.replaceChildren(...(Array.isArray(contents) ? contents : [contents]));
        } catch (error) {
            const problem = status();
            staging.replaceChildren(problem);
            showError(problem, error);
        }
    }

    for (const name of Object.keys(pages)) {
        const control = button(name, () => openPage(name));
        tabs.set(name, control);
        navigation.append(control);
    }
    await openPage("Appointments");
}
