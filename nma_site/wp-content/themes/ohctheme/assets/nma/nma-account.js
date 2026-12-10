import { api } from "./nma-api.js";
import { el, section, setStatus } from "./nma-account-ui.js";
import { renderPatient } from "./nma-account-patient.js?v=3";
import { renderDoctor, renderAdmin } from "./nma-account-staff.js";
import { mountHomeVisitDialog } from "./nma-home-visit.js?v=2";
import { initSiteSearch } from "./nma-search.js";

const profile = document.querySelector("#nma-account-profile");
const notice = document.querySelector("#nma-account-status");
const panel = document.querySelector("#nma-account-panel");
const signOut = document.querySelector("#nma-sign-out");
const header = document.querySelector(".nma-account-header");
const headerSignIn = document.querySelector("#nma-header-sign-in");
const headerRegister = document.querySelector("#nma-header-register");
const headerAccountLink = document.querySelector("#nma-header-account-link");
const directoryLink = document.querySelector("#nma-account-directory-link");
const bookAppointment = document.querySelector("#nma-book-appointment");
const requestHomeVisit = document.querySelector("#nma-request-home-visit");
const roles = {
  patient: { label: "Patient", render: (workspace, user) => renderPatient(workspace, user, bookAppointment) },
  doctor: { label: "Doctor", render: renderDoctor },
  admin: { label: "Administrator", render: renderAdmin },
};

const headerLabels = {
  en: {
    patient: "LAB for Patient", doctor: "LAB for Doctor", clinic: "Clinic", selfTest: "Self-Test",
    contact: "Contact", help: "Help Center", account: "My Account",
    signIn: "Sign In", register: "Register", signOut: "Sign Out", language: "Language",
    menu: "Site menu", appointment: "Appointment", homeVisit: "Request a home visit",
  },
  ru: {
    patient: "Лаборатория для пациента", doctor: "Лаборатория для врача", clinic: "Клиника", selfTest: "Набор для сбора проб",
    contact: "Контакты", help: "Центр поддержки", account: "Личный кабинет",
    signIn: "Войти", register: "Регистрация", signOut: "Выйти", language: "Язык",
    menu: "Меню сайта", appointment: "Запись на приём", homeVisit: "Вызвать врача на дом",
  },
  kk: {
    patient: "Пациенттерге арналған зертхана", doctor: "Дәрігерлерге арналған зертхана", clinic: "Клиника", selfTest: "Сынама жинау жиынтығы",
    contact: "Байланыс", help: "Көмек орталығы", account: "Жеке кабинет",
    signIn: "Кіру", register: "Тіркелу", signOut: "Шығу", language: "Тіл",
    menu: "Сайт мәзірі", appointment: "Қабылдауға жазылу", homeVisit: "Үйге дәрігер шақыру",
  },
  ko: {
    patient: "환자용 검사실", doctor: "의료진용 검사실", clinic: "클리닉", selfTest: "자가검사",
    contact: "문의", help: "고객센터", account: "내 계정",
    signIn: "로그인", register: "회원가입", signOut: "로그아웃", language: "언어",
    menu: "사이트 메뉴", appointment: "진료 예약", homeVisit: "방문 진료 신청",
  },
};
const localeParameter = new URLSearchParams(location.search).get("lang");
const locale = Object.hasOwn(headerLabels, localeParameter) ? localeParameter : "en";
const localePath = { en: "", ru: "/ru", kk: "/kk-kz", ko: "/ko" }[locale];
const accountPath = locale === "en" ? "/account/" : "/account/?lang=" + locale;
const signInPath = localePath + "/sign-in-email/?next=" + encodeURIComponent(accountPath);
let currentPatient = null;
requestHomeVisit.textContent = headerLabels[locale].homeVisit;
const clearHomeVisit = mountHomeVisitDialog(requestHomeVisit, {
  locale,
  getName: () => currentPatient?.name || "",
});

function setupHeader() {
  const languageSelect = document.querySelector("#nma-account-language");
  const popovers = [...header.querySelectorAll("details")];

  header.lang = locale;
  languageSelect.value = locale;
  for (const link of document.querySelectorAll("[data-site-path]")) {
    link.href = localePath + link.dataset.sitePath;
  }
  for (const item of header.querySelectorAll("[data-header-label]")) {
    const text = headerLabels[locale][item.dataset.headerLabel];
    if (item.hasAttribute("aria-label")) item.setAttribute("aria-label", text);
    else item.textContent = text;
  }
  headerSignIn.href = signInPath;
  headerAccountLink.href = accountPath;
  initSiteSearch(locale);
  languageSelect.addEventListener("change", () => {
    const url = new URL(location.href);
    if (languageSelect.value === "en") url.searchParams.delete("lang");
    else url.searchParams.set("lang", languageSelect.value);
    location.assign(url);
  });
  document.addEventListener("click", (event) => {
    for (const popover of popovers) {
      if (!popover.contains(event.target)) popover.open = false;
    }
  });
  header.addEventListener("keydown", (event) => {
    const openPopover = header.querySelector("details[open]");
    if (event.key === "Escape" && openPopover) {
      openPopover.open = false;
      openPopover.querySelector("summary").focus();
    }
  });
}

function updateHeaderSession(signedIn) {
  signOut.hidden = !signedIn;
  headerAccountLink.hidden = !signedIn;
  headerSignIn.hidden = signedIn;
  headerRegister.hidden = signedIn;
}

function setPatientLayout(patient) {
  const active = Boolean(patient);
  document.body.classList.toggle("nma-patient-account", active);
  directoryLink.hidden = active;
  bookAppointment.hidden = !active;
  requestHomeVisit.hidden = !active;
  if (currentPatient?.id !== patient?.id) clearHomeVisit();
  currentPatient = patient;
  if (!active) bookAppointment.onclick = null;
}

function showSignIn(message = "Sign in to open your account.") {
  setPatientLayout(null);
  profile.textContent = "";
  updateHeaderSession(false);
  setStatus(notice, message);
  panel.replaceChildren(section(
    "Account access",
    el("div", { class: "nma-account-actions" },
      el("a", { class: "btn nma-action", href: signInPath }, "Sign In"),
      el("a", { class: "btn nma-action nma-secondary", href: localePath + "/sign-up/" }, "Register"),
    ),
  ));
}

async function openAccount() {
  setStatus(notice, "Loading your account.");
  try {
    const user = await api("/auth/me");
    const role = roles[user.role];
    setPatientLayout(user.role === "patient" ? user : null);
    updateHeaderSession(true);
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
    const menu = signOut.closest("details");
    menu.open = false;
    menu.querySelector("summary").focus();
  } catch (error) {
    setStatus(notice, error.message, true);
  } finally {
    signOut.disabled = false;
  }
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    setPatientLayout(null);
    panel.replaceChildren();
    profile.textContent = "";
    updateHeaderSession(false);
    void openAccount();
  }
});

setupHeader();
void openAccount();
