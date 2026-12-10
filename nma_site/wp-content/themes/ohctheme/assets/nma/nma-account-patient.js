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
const emptyIcons = {
    calendar: "M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
    record: "M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm8 0v5h4m-4 6h-4m2-2v4",
};

function empty(text) {
    return el("p", { class: "nma-account-empty" }, text);
}

function group(title, cards, fallback) {
    if (cards.length) return section(title, el("div", { class: "nma-account-list" }, cards));
    return section(title, typeof fallback === "string" ? empty(fallback) : fallback);
}

function patientEmpty(icon, heading, description, action) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(namespace, "path");
    path.setAttribute("d", emptyIcons[icon]);
    svg.append(path);
    return el("div", { class: "nma-patient-empty" },
        el("span", { class: "nma-patient-empty-icon", "aria-hidden": "true" }, svg),
        el("div", { class: "nma-patient-empty-copy" }, el("h3", {}, heading), el("p", {}, description)),
        action,
    );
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

function slotPicker({ doctorId, doctor, day, minimum = clinicDate(), maximum, label, request, complete, details, signal, onSubmitting }) {
    const date = dateInput(day, minimum, maximum);
    const slots = el("select", { name: "starts_at", required: true });
    const send = submit(label);
    const availability = status();
    const message = status();
    const retry = button("Retry available times", () => {
        date.focus();
        void loadSlots();
    }, "btn nma-action nma-secondary");
    const box = form(doctor ? field("Doctor", doctor) : null,
        field("Date", date), field("Available time", slots), availability, retry, details, send, message);
    let loading;
    let submitting = false;

    signal?.addEventListener("abort", () => loading?.abort(), { once: true });

    async function loadSlots() {
        loading?.abort();
        if (signal?.aborted) return;
        const selectedDoctor = doctor ? Number(doctor.value) : doctorId;
        date.disabled = !selectedDoctor || submitting;
        slots.replaceChildren(option("", "Choose a time"));
        slots.disabled = true;
        send.disabled = true;
        retry.hidden = true;
        if (!selectedDoctor) {
            setStatus(availability, "");
            return;
        }
        if (!date.value || !date.validity.valid) {
            setStatus(availability, "Choose a valid date.");
            return;
        }

        const controller = new AbortController();
        loading = controller;
        setStatus(availability, "Loading available times…");
        try {
            const available = await api(`/doctors/${selectedDoctor}/slots?date=${encodeURIComponent(date.value)}`, {
                signal: controller.signal,
            });
            if (controller.signal.aborted) return;
            for (const slot of available) slots.append(option(slot.starts_at, visitTime(slot.starts_at)));
            slots.disabled = submitting || available.length === 0;
            setStatus(availability, available.length ? "" : "No available times. Choose another date.");
        } catch (error) {
            if (controller.signal.aborted) return;
            showError(availability, error);
            retry.hidden = false;
        }
    }

    function changeSearch() {
        setStatus(message, "");
        void loadSlots();
    }

    doctor?.addEventListener("change", changeSearch);
    date.addEventListener("change", changeSearch);
    slots.addEventListener("change", () => { send.disabled = !slots.value; setStatus(message, ""); });
    box.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (submitting || send.disabled || !slots.value || !box.reportValidity()) return;
        const selectedTime = slots.value;
        const selectedDoctor = doctor ? Number(doctor.value) : doctorId;
        submitting = true;
        onSubmitting?.(true);
        if (doctor) doctor.disabled = true;
        date.disabled = true;
        slots.disabled = true;
        await save(send, message, () => request(selectedTime, selectedDoctor), complete, async (error) => {
            if (error.status === 409) await loadSlots();
        });
        submitting = false;
        onSubmitting?.(false);
        if (doctor) doctor.disabled = false;
        date.disabled = false;
        slots.disabled = slots.options.length <= 1;
        send.disabled = !slots.value || slots.disabled;
    });
    void loadSlots();
    return box;
}

function createBookingDialog(profileName, complete) {
    const close = button("Close", () => dialog.close(), "btn nma-action nma-secondary");
    const body = el("div", { class: "nma-patient-booking-body" });
    const dialog = el("dialog", {
        class: "nma-patient-booking", "aria-labelledby": "nma-patient-booking-title", closedby: "closerequest",
    },
        el("div", { class: "nma-patient-booking-heading" },
            el("div", {}, el("h2", { id: "nma-patient-booking-title" }, "Book an appointment"),
                el("p", {}, "Times are shown in the clinic time zone (UTC+05:00).")),
            close),
        body,
    );
    let loading;

    async function loadDoctors() {
        loading?.abort();
        const controller = new AbortController();
        loading = controller;
        const message = status();
        body.replaceChildren(message);
        setStatus(message, "Loading doctors…");
        try {
            const doctors = await api("/doctors", { signal: controller.signal });
            if (controller.signal.aborted || !dialog.open) return;
            if (doctors.length === 0) {
                setStatus(message, "No doctors are available for booking right now.");
                return;
            }
            const doctor = el("select", { name: "doctor_id", required: true },
                option("", "Choose a doctor"),
                doctors.map((item) => option(item.id, `${item.name} · ${item.specialty_name}`)),
            );
            const fullName = el("input", {
                type: "text", name: "contact_name", value: profileName, autocomplete: "name",
                required: true, minlength: 2, maxlength: 120,
            });
            const primaryContact = el("input", {
                type: "text", name: "primary_contact", placeholder: "Phone or email",
                required: true, maxlength: 320,
            });
            const alternativeContact = el("input", {
                type: "text", name: "fallback_contact", placeholder: "Phone or email", maxlength: 320,
            });
            body.replaceChildren(slotPicker({
                doctor, day: clinicDate(), label: "Confirm appointment", signal: controller.signal,
                details: [
                    field("Full name", fullName),
                    field("Primary contact", primaryContact),
                    field("Alternative contact (optional)", alternativeContact),
                ],
                onSubmitting: (submitting) => {
                    close.disabled = submitting;
                    dialog.setAttribute("closedby", submitting ? "none" : "closerequest");
                },
                request: (starts_at, doctor_id) => api("/appointments", {
                    method: "POST",
                    body: {
                        doctor_id,
                        starts_at,
                        contact_name: fullName.value.trim(),
                        primary_contact: primaryContact.value.trim(),
                        fallback_contact: alternativeContact.value.trim() || null,
                    },
                }),
                complete: () => {
                    dialog.close();
                    return complete();
                },
            }));
        } catch (error) {
            if (controller.signal.aborted || !dialog.open) return;
            showError(message, error);
            body.append(button("Retry loading doctors", () => {
                close.focus();
                void loadDoctors();
            }, "btn nma-action nma-secondary"));
        }
    }

    dialog.addEventListener("cancel", (event) => {
        if (close.disabled) event.preventDefault();
    });
    dialog.addEventListener("close", () => {
        if (!dialog.open) loading?.abort();
    });

    function open() {
        if (dialog.open || !dialog.isConnected) return;
        dialog.showModal();
        void loadDoctors();
    }

    return { dialog, open };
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

export async function renderPatient(root, user, bookControl) {
    const navigation = el("div", { class: "nma-patient-tabs", role: "tablist", "aria-label": "Patient account" });
    const announcement = status();
    const doctorsPromise = api("/doctors").catch(() => []);
    const tabs = new Map();
    let activePage;
    const booking = createBookingDialog(user.name, () => {
        if (!root.isConnected) return;
        setStatus(announcement, "Appointment booked.");
        void openPage("Appointments", false);
        tabs.get("Appointments").control.focus();
    });
    if (bookControl) bookControl.onclick = booking.open;

    const pages = {
        "Appointments": async (finish) => {
            const [visits, doctors] = await Promise.all([api("/appointments"), doctorsPromise]);
            const now = Date.now();
            const upcoming = (visit) => visit.status === "booked" && Date.parse(visit.starts_at) > now;
            return [
                group("Upcoming appointments", visits.filter(upcoming).map((visit) => visitCard(visit, doctors, finish)),
                    patientEmpty("calendar", "No upcoming appointments", "Choose a doctor and time to schedule your next visit.",
                        button("Schedule a visit", booking.open, "btn nma-action nma-secondary"))),
                group("Visit history", visits.filter((visit) => !upcoming(visit)).reverse()
                    .map((visit) => visitCard(visit, doctors, finish)),
                    patientEmpty("record", "No visits yet", "Your visit history and consultation notes will appear after your first visit.")),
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
                el("a", { class: "btn nma-action nma-secondary", href: appointmentPage }, "Join waitlist from the doctor directory"),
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
        activePage = name;
        for (const [label, { control, panel }] of tabs) {
            const selected = label === name;
            control.setAttribute("aria-selected", String(selected));
            control.tabIndex = selected ? 0 : -1;
            panel.hidden = !selected;
        }
        const { panel } = tabs.get(name);
        const staging = el("div", { class: "nma-account-panel-content" }, el("p", { role: "status" }, "Loading…"));
        panel.replaceChildren(staging);
        try {
            const contents = await pages[name](async (message) => {
                if (panel.hidden || panel.firstChild !== staging || !panel.isConnected) return;
                setStatus(announcement, message);
                await openPage(name, false);
            });
            staging.replaceChildren(...(Array.isArray(contents) ? contents : [contents]));
        } catch (error) {
            const problem = status();
            staging.replaceChildren(problem, button("Try again", () => openPage(name, false), "btn nma-action nma-secondary"));
            showError(problem, error);
        }
    }

    for (const [index, name] of Object.keys(pages).entries()) {
        const tabId = `nma-patient-tab-${index}`;
        const panelId = `nma-patient-panel-${index}`;
        const control = button(name, () => { if (activePage !== name) void openPage(name); }, "nma-patient-tab");
        control.id = tabId;
        control.setAttribute("role", "tab");
        control.setAttribute("aria-controls", panelId);
        const panel = el("div", {
            class: "nma-account-panel", id: panelId, role: "tabpanel", tabindex: 0, "aria-labelledby": tabId,
        });
        tabs.set(name, { control, panel });
        navigation.append(control);
    }

    const controls = [...tabs.values()].map(({ control }) => control);
    navigation.addEventListener("keydown", (event) => {
        const index = controls.indexOf(event.target);
        if (index < 0) return;
        let next;
        switch (event.key) {
        case "ArrowRight": next = (index + 1) % controls.length; break;
        case "ArrowLeft": next = (index + controls.length - 1) % controls.length; break;
        case "Home": next = 0; break;
        case "End": next = controls.length - 1; break;
        default: return;
        }
        event.preventDefault();
        controls[index].tabIndex = -1;
        controls[next].tabIndex = 0;
        controls[next].focus();
    });
    navigation.addEventListener("focusout", (event) => {
        if (navigation.contains(event.relatedTarget)) return;
        const selected = tabs.get(activePage).control;
        for (const control of controls) control.tabIndex = control === selected ? 0 : -1;
    });
    root.replaceChildren(navigation, announcement, ...[...tabs.values()].map(({ panel }) => panel), booking.dialog);
    await openPage("Appointments");
}
