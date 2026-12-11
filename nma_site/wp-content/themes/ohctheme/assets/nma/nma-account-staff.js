import { api, clinicDate, visitTime } from "./nma-api.js";
import { button, el, field, section, setStatus, status } from "./nma-account-ui.js";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const visitLabels = { booked: "Booked", cancelled: "Cancelled", done: "Completed", no_show: "No-show" };
const replacementLabels = { pending: "Awaiting confirmation", accepted: "Accepted", stale: "Expired" };
const empty = (text) => el("p", {}, text);
const option = (value, label) => el("option", { value }, label);
const card = (...children) => el("article", { class: "nma-account-card" }, ...children);
const details = (label, ...children) => el("details", {}, el("summary", {}, label), ...children);

function newPanel(title) {
    const feedback = status();
    const content = el("div", { class: "nma-account-list" });
    return { node: section(title, feedback, content), feedback, content };
}

function errorText(error) {
    return error.message || "The request could not be completed.";
}

async function load(panel, createContent) {
    setStatus(panel.feedback, "Loading…");
    try {
        const content = await createContent();
        panel.content.replaceChildren(...content);
        setStatus(panel.feedback, "");
    } catch (error) {
        setStatus(panel.feedback, errorText(error), true);
        panel.content.replaceChildren(button("Try again", () => void load(panel, createContent)));
    }
}

async function change(control, feedback, request, success) {
    if (control.disabled) return;
    control.disabled = true;
    setStatus(feedback, "Saving…");
    try {
        const result = await request();
        setStatus(feedback, typeof success === "function" ? success(result) : success);
    } catch (error) {
        setStatus(feedback, errorText(error), true);
    } finally {
        control.disabled = false;
    }
}

function staffForm(fields, label, feedback, save, success) {
    const submit = el("button", { type: "submit", class: "btn nma-action" }, label);
    const form = el("form", { class: "form nma-account-form", method: "post", "data-nma-api": "" }, fields, submit);
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        void change(submit, feedback, save, success);
    });
    return form;
}

function workingHours(weeklyHours, feedback) {
    const currentHours = new Map(weeklyHours.map((item) => [item.weekday, item]));
    const day = el("select", {}, weekdays.map((name, index) => option(index, name)));
    const start = el("input", { type: "time", required: true });
    const end = el("input", { type: "time", required: true });
    const minutes = el("input", { type: "number", min: 5, max: 120, required: true });
    const week = el("ul", { class: "nma-account-list", "aria-label": "Weekly working hours" });

    function showHours() {
        const hours = currentHours.get(Number(day.value));
        start.value = hours?.start.slice(0, 5) ?? "";
        end.value = hours?.end.slice(0, 5) ?? "";
        minutes.value = hours?.slot_minutes ?? 30;
    }

    function showWeek() {
        week.replaceChildren(...weekdays.map((name, index) => {
            const hours = currentHours.get(index);
            const time = hours
                ? hours.start.slice(0, 5) + "–" + hours.end.slice(0, 5) + " · " + hours.slot_minutes + " min"
                : "No working hours";
            return el("li", {}, el("strong", {}, name), " · ", time);
        }));
    }

    day.addEventListener("change", showHours);
    showWeek();
    showHours();
    const form = staffForm([
        field("Weekday", day), field("Start time", start), field("End time", end),
        field("Minutes per appointment", minutes),
    ], "Save working hours", feedback, async () => {
        const selectedDay = Number(day.value);
        const saved = await api("/doctors/me/schedule/" + selectedDay, {
            method: "PUT",
            body: { start: start.value, end: end.value, slot_minutes: Number(minutes.value) },
        });
        currentHours.set(saved.weekday, saved);
        showWeek();
        if (Number(day.value) === selectedDay) showHours();
    }, "Working hours saved.");

    return card(week, form);
}

function readVisitDetails(label, path, render, emptyCode, emptyText) {
    const content = el("div");
    const feedback = status();
    const toggle = details(label, feedback, content);
    let loaded = false;
    let pending = false;

    toggle.addEventListener("toggle", async () => {
        if (!toggle.open || loaded || pending) return;
        pending = true;
        setStatus(feedback, "Loading…");
        try {
            content.replaceChildren(render(await api(path)));
            setStatus(feedback, "");
            loaded = true;
        } catch (error) {
            if (error.code === emptyCode) {
                setStatus(feedback, emptyText);
                loaded = true;
            } else {
                setStatus(feedback, errorText(error), true);
            }
        } finally {
            pending = false;
        }
    });
    return toggle;
}

function visitCard(visit, followUp, feedback) {
    const path = "/appointments/" + visit.id;
    const state = visit.arrived_at && visit.status === "booked" ? "Arrived" : visitLabels[visit.status];
    const item = card(
        el("h3", {}, "Visit #" + visit.id),
        el("p", {}, "Patient #" + visit.patient_id + " · " + visitTime(visit.starts_at) + " · " + state),
        readVisitDetails(
            "Patient questionnaire", path + "/intake",
            (intake) => el("dl", {}, el("dt", {}, "Reason for visit"), el("dd", {}, intake.reason),
                el("dt", {}, "Questions"), el("dd", {}, intake.questions || "No questions provided")),
            "intake_not_found", "No questionnaire submitted."
        )
    );

    function updateVisit(nextVisit, nextFollowUp = followUp) {
        item.replaceWith(visitCard(nextVisit, nextFollowUp, feedback));
    }

    function mark(label, attendance, message) {
        return button(label, (event) => void change(event.currentTarget, feedback, async () => {
            const updated = await api(path + "/attendance", { method: "PATCH", body: { status: attendance } });
            updateVisit(updated);
        }, message));
    }

    if (visit.status === "booked") {
        if (Date.parse(visit.starts_at) > Date.now()) {
            item.append(empty("Attendance opens at the scheduled start time."));
            return item;
        }
        if (!visit.arrived_at) {
            item.append(el("div", { class: "nma-account-actions" },
                mark("Mark arrived", "arrived", "Arrival recorded."),
                mark("Mark no-show", "no_show", "No-show recorded.")
            ));
        }
        const diagnosis = el("textarea", { required: true, rows: 2, maxlength: 500 });
        const notes = el("textarea", { rows: 3, maxlength: 2000 });
        item.append(details("Complete consultation", staffForm([
            field("Diagnosis", diagnosis), field("Consultation notes", notes),
        ], "Save consultation", feedback, async () => {
            await api(path + "/medical-record", {
                method: "POST", body: { diagnosis: diagnosis.value.trim(), notes: notes.value.trim() },
            });
            updateVisit({ ...visit, status: "done" });
        }, "Consultation completed.")));
    }

    if (visit.status === "done") {
        item.append(readVisitDetails(
            "Consultation result", path + "/medical-record",
            (record) => el("dl", {}, el("dt", {}, "Diagnosis"), el("dd", {}, record.diagnosis),
                el("dt", {}, "Consultation notes"), el("dd", {}, record.notes || "No notes")),
            "medical_record_not_found", "No consultation result is available."
        ));
        if (followUp) {
            const dates = followUp.start_date + " – " + followUp.end_date;
            const booked = followUp.booked_appointment_id ? " · Visit #" + followUp.booked_appointment_id : "";
            item.append(empty("Follow-up: " + dates + booked));
            return item;
        }
        const from = el("input", { type: "date", min: clinicDate(), required: true });
        const to = el("input", { type: "date", min: clinicDate(), required: true });
        from.addEventListener("change", () => { to.min = from.value || clinicDate(); });
        item.append(details("Recommend follow-up", staffForm([
            field("Earliest date", from), field("Latest date", to),
        ], "Send recommendation", feedback, async () => {
            const recommendation = await api(path + "/follow-up", {
                method: "POST", body: { start_date: from.value, end_date: to.value },
            });
            updateVisit(visit, recommendation);
        }, "Follow-up recommendation sent.")));
    }
    return item;
}

function visitList(visits, followUps, feedback) {
    if (!visits.length) return [empty("No visits scheduled.")];
    const byVisit = new Map(followUps.map((item) => [item.original_appointment_id, item]));
    return visits.map((visit) => visitCard(visit, byVisit.get(visit.id), feedback));
}

async function notifications(panel) {
    return load(panel, async () => {
        const items = await api("/notifications");
        if (!items.length) return [empty("No notifications.")];
        return items.map((notice) => {
            const item = card(empty(notice.message), empty(visitTime(notice.created_at)));
            if (!notice.read_at) {
                item.append(button("Mark as read", (event) => {
                    const control = event.currentTarget;
                    void change(control, panel.feedback, async () => {
                        await api("/notifications/" + notice.id + "/read", { method: "PATCH" });
                        control.remove();
                    }, "Notification marked as read.");
                }));
            }
            return item;
        });
    });
}

export async function renderDoctor(root) {
    const visits = newPanel("My visits");
    const schedule = newPanel("Working hours");
    const alerts = newPanel("Notifications");
    root.replaceChildren(visits.node, schedule.node, alerts.node);
    await Promise.all([
        load(visits, async () => {
            const [appointments, followUps] = await Promise.all([api("/appointments"), api("/follow-ups")]);
            return visitList(appointments, followUps, visits.feedback);
        }),
        load(schedule, async () => [workingHours((await api("/doctors/me/schedule")).schedule, schedule.feedback)]),
        notifications(alerts),
    ]);
}

function doctorForm(specialties, feedback, refreshDoctors) {
    if (!specialties.length) return empty("No specialties are available.");
    const name = el("input", { required: true, minlength: 2, maxlength: 120, autocomplete: "off" });
    const email = el("input", { type: "email", required: true, autocomplete: "off" });
    const password = el("input", {
        type: "password", required: true, minlength: 8, maxlength: 128, autocomplete: "new-password",
    });
    const specialty = el("select", { required: true },
        option("", "Choose a specialty"),
        specialties.map((item) => option(item.id, item.name))
    );
    const form = staffForm([
        field("Full name", name), field("Email", email), field("Password", password), field("Specialty", specialty),
    ], "Create doctor", feedback, async () => {
        const doctor = await api("/doctors", {
            method: "POST",
            body: { name: name.value.trim(), email: email.value.trim(), password: password.value, specialty_id: Number(specialty.value) },
        });
        form.reset();
        refreshDoctors(doctor);
        return doctor;
    }, (doctor) => "Doctor account created for " + doctor.name + ".");
    return card(form);
}

function replacementForm(doctors, feedback, refreshOffers) {
    const original = el("select", { required: true });
    const replacement = el("select", { required: true });
    const date = el("input", { type: "date", min: clinicDate(), required: true });

    function showSubstitutes() {
        const previous = replacement.value;
        const primary = doctors.get(Number(original.value));
        const suggested = primary ? [...doctors.values()].filter((doctor) =>
            doctor.is_active && doctor.id !== primary.id && doctor.specialty_id === primary.specialty_id
        ) : [];
        replacement.replaceChildren(
            option("", suggested.length || !primary ? "Choose a substitute" : "No substitute with this specialty"),
            ...suggested.map((doctor) => option(doctor.id, doctor.name))
        );
        if (suggested.some((doctor) => String(doctor.id) === previous)) replacement.value = previous;
    }

    function updateChoices() {
        const lastDoctor = original.value;
        original.replaceChildren(option("", "Choose the scheduled doctor"),
            ...Array.from(doctors.values(), (doctor) => {
                const label = doctor.name + " · " + doctor.specialty_name;
                return option(doctor.id, doctor.is_active ? label : label + " · Blocked");
            })
        );
        if (doctors.has(Number(lastDoctor))) original.value = lastDoctor;
        showSubstitutes();
    }

    original.addEventListener("change", showSubstitutes);
    updateChoices();
    const form = staffForm([
        field("Scheduled doctor", original), field("Replacement doctor", replacement), field("Clinic date", date),
    ], "Propose replacement", feedback, async () => {
        const offers = await api("/shift-replacements", {
            method: "POST",
            body: { doctor_id: Number(original.value), replacement_doctor_id: Number(replacement.value), date: date.value },
        });
        refreshOffers(offers);
        return offers;
    }, (offers) => offers.length === 1 ? "One offer sent for patient confirmation."
        : offers.length + " offers sent for patient confirmation.");
    return { form: card(form), updateChoices };
}

function replacementList(offers, doctorName) {
    if (!offers.length) return [empty("No replacement offers.")];
    return offers.map((offer) => card(
        el("h3", {}, "Visit #" + offer.appointment_id),
        empty(doctorName(offer.original_doctor_id) + " → " + doctorName(offer.replacement_doctor_id)),
        empty(visitTime(offer.starts_at) + " · " + replacementLabels[offer.status])
    ));
}

async function approvalQueue(panel, config) {
    return load(panel, async () => {
        const items = await api(config.endpoint);
        const list = el("div", { class: "nma-account-list" });
        if (!items.length) list.append(empty(config.emptyText));
        for (const item of items) {
            const entry = card(...config.describe(item));
            entry.append(button(config.label, (event) => void change(event.currentTarget, panel.feedback, async () => {
                await api(config.actionPath(item), { method: "PATCH" });
                entry.remove();
                if (!list.children.length) list.append(empty(config.emptyText));
            }, config.confirmed)));
            list.append(entry);
        }
        return [list];
    });
}

export async function renderAdmin(root) {
    const accounts = newPanel("Doctor accounts");
    const homeVisits = newPanel("Home visit requests");
    const replacements = newPanel("Shift replacements");
    const reviews = newPanel("Review moderation");
    const certificates = newPanel("Attendance certificates");
    const alerts = newPanel("Notifications");
    root.replaceChildren(accounts.node, homeVisits.node, replacements.node, reviews.node, certificates.node, alerts.node);
    const doctors = new Map();
    const doctorName = (id) => doctors.get(id)?.name ?? "Doctor #" + id;
    let refreshChoices = () => {};
    let originalDoctors;
    const doctorDirectory = () => {
        if (!originalDoctors) {
            originalDoctors = api("/admin/doctors").then((items) => {
                for (const doctor of items) doctors.set(doctor.id, doctor);
            }).catch((error) => {
                originalDoctors = undefined;
                throw error;
            });
        }
        return originalDoctors;
    };

    await Promise.all([
        load(accounts, async () => [doctorForm(await api("/specialties"), accounts.feedback, (doctor) => {
            doctors.set(doctor.id, doctor);
            refreshChoices();
        })]),
        load(homeVisits, async () => {
            const requests = await api("/admin/home-visit-requests");
            if (!requests.length) return [empty("No home visit requests.")];
            return requests.map((request) => card(
                el("h3", {}, request.name),
                empty(request.doctor_name + " · " + visitTime(request.preferred_at)),
                empty(request.address),
                empty("Contact: " + request.primary_contact),
                request.fallback_contact && empty("Backup contact: " + request.fallback_contact),
            ));
        }),
        load(replacements, async () => {
            const [, offers] = await Promise.all([doctorDirectory(), api("/shift-replacements")]);
            const list = el("div", { class: "nma-account-list" }, replacementList(offers, doctorName));
            let savedOffers = offers;
            const { form, updateChoices } = replacementForm(doctors, replacements.feedback, (updatedOffers) => {
                const updates = new Map(updatedOffers.map((offer) => [offer.id, offer]));
                const changedVisits = new Set(updatedOffers.map((offer) => offer.appointment_id));
                savedOffers = [...updatedOffers, ...savedOffers.filter((offer) => !updates.has(offer.id)).map((offer) =>
                    offer.status === "pending" && changedVisits.has(offer.appointment_id)
                        ? { ...offer, status: "stale" } : offer
                )];
                list.replaceChildren(...replacementList(savedOffers, doctorName));
            });
            refreshChoices = updateChoices;
            return [form, list];
        }),
        approvalQueue(reviews, {
            endpoint: "/admin/reviews",
            emptyText: "No reviews awaiting moderation.",
            describe: (review) => [el("h3", {}, doctorName(review.doctor_id) + " · " + review.rating + "/5"),
                empty(review.comment || "No comment"), empty("Visit #" + review.appointment_id)],
            label: "Publish review",
            actionPath: (review) => "/admin/reviews/" + review.id + "/publish",
            confirmed: "Review published.",
        }),
        approvalQueue(certificates, {
            endpoint: "/admin/certificates",
            emptyText: "No certificates awaiting approval.",
            describe: (certificate) => [el("h3", {}, certificate.patient_name),
                empty(certificate.doctor_name + " · " + visitTime(certificate.starts_at))],
            label: "Approve certificate",
            actionPath: (certificate) => "/admin/certificates/" + certificate.appointment_id + "/approve",
            confirmed: "Certificate approved.",
        }),
        notifications(alerts),
    ]);
}
