import { api } from "./nma-api.js";
import { el, section, setStatus } from "./nma-account-ui.js";
import { renderPatient } from "./nma-account-patient.js?v=2";
import { renderDoctor, renderAdmin } from "./nma-account-staff.js";

const profile = document.querySelector("#nma-account-profile");
const notice = document.querySelector("#nma-account-status");
const panel = document.querySelector("#nma-account-panel");
const signOut = document.querySelector("#nma-sign-out");
const patientLink = document.querySelector("#nma-account-patient-link");
const directoryLink = document.querySelector("#nma-account-directory-link");
const bookAppointment = document.querySelector("#nma-book-appointment");
const roles = {
  patient: { label: "Patient", render: (workspace, user) => renderPatient(workspace, user, bookAppointment) },
  doctor: { label: "Doctor", render: renderDoctor },
  admin: { label: "Administrator", render: renderAdmin },
};

function setPatientLayout(active) {
  document.body.classList.toggle("nma-patient-account", active);
  patientLink.setAttribute("aria-current", String(active));
  directoryLink.hidden = active;
  bookAppointment.hidden = !active;
  if (!active) bookAppointment.onclick = null;
}

function showSignIn(message = "Sign in to open your account.") {
  setPatientLayout(false);
  profile.textContent = "";
  signOut.hidden = true;
  setStatus(notice, message);
  panel.replaceChildren(section(
    "Account access",
    el("div", { class: "nma-account-actions" },
      el("a", { class: "btn nma-action", href: "/sign-in-email/?next=%2Faccount%2F" }, "Sign In"),
      el("a", { class: "btn nma-action nma-secondary", href: "/sign-up/" }, "Register"),
    ),
  ));
}

async function openAccount() {
  setStatus(notice, "Loading your account.");
  try {
    const user = await api("/auth/me");
    const role = roles[user.role];
    setPatientLayout(user.role === "patient");
    signOut.hidden = false;
    profile.textContent = user.name + " · " + (role?.label || user.role);
    setStatus(notice, "");
    if (!role) {
      setStatus(notice, "This account cannot access a clinic workspace.", true);
      return;
    }
    const workspace = el("div");
    panel.replaceChildren(workspace);
    await role.render(workspace, user);
  } catch (error) {
    if (error.status === 401) showSignIn();
    else setStatus(notice, error.message, true);
  }
}

document.addEventListener("nma:sign-in-required", () => showSignIn("Your session ended. Sign in again."));
signOut.addEventListener("click", async () => {
  signOut.disabled = true;
  try {
    await api("/auth/session", { method: "DELETE" });
    showSignIn("You have signed out.");
  } catch (error) {
    setStatus(notice, error.message, true);
  } finally {
    signOut.disabled = false;
  }
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    setPatientLayout(false);
    panel.replaceChildren();
    profile.textContent = "";
    signOut.hidden = true;
    void openAccount();
  }
});

void openAccount();
