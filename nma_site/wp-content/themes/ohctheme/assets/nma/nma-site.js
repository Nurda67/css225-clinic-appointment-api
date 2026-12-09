(() => {
    "use strict";

    const scriptUrl = document.currentScript.src;
    const siteRoot = new URL("../../../../../", scriptUrl);
    const locale = document.documentElement.lang.split("-")[0].toLowerCase();
    const labels = {
        en: ["Search results", "No pages found.", "This form is a classroom demonstration."],
        ru: ["Результаты поиска", "Страницы не найдены.", "Это учебная форма."],
        kk: ["Іздеу нәтижелері", "Бет табылмады.", "Бұл оқу үлгісі."],
        ko: ["검색 결과", "검색 결과가 없습니다.", "교육용 양식입니다."],
    };
    const text = labels[locale] || labels.en;

    const clinicDesk = new URL(
        "/clinic",
        siteRoot.pathname === "/nma/" ? siteRoot.origin : "https://css225-clinic-desk.onrender.com"
    );
    const accountRoute = /(?:^|\/)(sign-in(?:-email)?|sign-up)(?:\.1)?(?:\.html|\/index\.html(?:@[^/]*)?|\/)?$/i;
    const bookingRoute = /(?:^|\/)index\.html@p=(?:120|325|2917|3079)\.html$/i;
    const registrationLabels = {
        en: "Create account",
        ru: "Создать аккаунт",
        kk: "Тіркелу",
        ko: "가입하기",
    };
    const accountLabels = { en: "Account", ru: "Аккаунт", kk: "Аккаунт", ko: "계정" };

    function clinicLink(panel) {
        return clinicDesk.href + "#" + panel;
    }

    function clinicPanel(url) {
        if (url.origin !== siteRoot.origin) return null;
        const path = url.pathname.replace(/%40/gi, "@").replace(/%3d/gi, "=");
        const account = path.match(accountRoute);
        if (account) return account[1].toLowerCase() === "sign-up" ? "register" : "login";
        return bookingRoute.test(path) ? "doctors" : null;
    }

    const currentPanel = clinicPanel(new URL(location.href));
    if (currentPanel) {
        location.replace(clinicLink(currentPanel));
        return;
    }

    document.querySelectorAll("a[href]").forEach((link) => {
        const panel = clinicPanel(link);
        if (panel) link.href = clinicLink(panel);
    });

    document.querySelectorAll(".mysignin").forEach((menu, index) => {
        const item = document.createElement("li");
        item.className = "item-menu";
        const link = document.createElement("a");
        link.href = clinicLink("register");
        link.textContent = registrationLabels[locale] || registrationLabels.en;
        item.append(link);
        const firstItem = menu.querySelector("li");
        if (firstItem) firstItem.after(item);
        else menu.append(item);

        const container = menu.closest(".signin-inner");
        const trigger = container?.querySelector(".ohc-header-signin");
        if (!trigger) return;
        menu.id = "nma-account-menu-" + index;
        trigger.tabIndex = 0;
        trigger.setAttribute("role", "button");
        trigger.setAttribute("aria-controls", menu.id);
        trigger.setAttribute("aria-label", accountLabels[locale] || accountLabels.en);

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
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            trigger.click();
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

    function replaceBrokenImage(image) {
        const fallback = image.dataset.nmaImageFallback;
        if (!fallback) return;
        delete image.dataset.nmaImageFallback;
        image.removeAttribute("srcset");
        image.closest("picture")?.querySelectorAll("source[srcset]").forEach((source) => {
            source.removeAttribute("srcset");
        });
        image.src = fallback;
    }

    document.addEventListener("error", (event) => {
        if (event.target instanceof HTMLImageElement) replaceBrokenImage(event.target);
    }, true);
    document.querySelectorAll("img[data-nma-image-fallback]").forEach((image) => {
        if (image.complete && !image.naturalWidth) replaceBrokenImage(image);
    });

    const panels = [
        [".ohc-total-menu", "#full-pop"],
        [".ohc-header-search", "#sbox"],
        [".ohc-header-phone", "#pbox"],
    ];
    if (typeof window.jQuery !== "function") {
        for (const [selector, target] of panels) {
            const panel = document.querySelector(target);
            if (!panel) continue;
            const triggers = document.querySelectorAll(selector);
            function show(open) {
                panel.style.display = open ? "block" : "none";
                triggers.forEach((trigger) => trigger.setAttribute("aria-expanded", String(open)));
                if (open && target === "#sbox") panel.querySelector('input[type="search"]')?.focus();
            }
            triggers.forEach((trigger) => {
                if (!trigger.matches("button, a[href]")) {
                    trigger.tabIndex = 0;
                    trigger.setAttribute("role", "button");
                    trigger.addEventListener("keydown", (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            trigger.click();
                        }
                    });
                }
                trigger.setAttribute("aria-controls", panel.id);
                trigger.setAttribute("aria-expanded", "false");
                trigger.addEventListener("click", (event) => {
                    event.preventDefault();
                    show(getComputedStyle(panel).display === "none");
                });
            });
            panel.querySelectorAll('[class*="close"], .xi-close').forEach((close) => {
                close.addEventListener("click", (event) => {
                    event.preventDefault();
                    show(false);
                });
            });
            document.addEventListener("keydown", (event) => {
                if (event.key === "Escape") show(false);
            });
        }
        document.querySelector("#top_btn")?.addEventListener("click", (event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: "auto" });
        });
        document.querySelector(".language-select")?.addEventListener("change", (event) => {
            window.location.assign(event.currentTarget.value);
        });
    }

    const main = document.querySelector("main");
    const helpTopics = ["compliment", "complain", "inquiry", "suggestion"];
    const helpLinks = [...(main?.querySelectorAll(".hs .swiper-slide > a.cs-bt") || [])];

    function chooseHelpPanel(index) {
        helpTopics.forEach((_, position) => {
            const panel = main.querySelector("#con" + (position + 1));
            if (panel) panel.style.display = position === index ? "block" : "none";
            const link = helpLinks[position];
            if (link) {
                link.classList.toggle("active", position === index);
                link.setAttribute("aria-expanded", String(position === index));
            }
        });
    }

    const choice = window.location.pathname.match(
        /(?:@|%40)form(?:=|%3d)(compliment|complain|inquiry|suggestion)(?:\.html)?$/i
    );
    if (main && choice) chooseHelpPanel(helpTopics.indexOf(choice[1].toLowerCase()));

    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) return;
        const link = event.target.closest("a.cs-bt");
        if (!link) return;
        if (link.closest(".nma-help-grid")) {
            event.stopPropagation();
            return;
        }
        const index = helpLinks.indexOf(link);
        if (index < 0 || !main.querySelector("#con" + (index + 1))) return;
        event.preventDefault();
        event.stopPropagation();
        chooseHelpPanel(index);
    }, true);
    document.addEventListener("submit", (event) => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement) || form.method.toLowerCase() !== "post") return;
        event.preventDefault();
        event.stopImmediatePropagation();
        let hint = form.querySelector(".nma-form-hint");
        if (!hint) {
            hint = document.createElement("p");
            hint.className = "nma-form-hint";
            hint.role = "status";
            form.append(hint);
        }
        hint.textContent = text[2];
    }, true);

    const query = new URLSearchParams(location.search).get("s")?.trim();
    if (query && main && document.body.classList.contains("home")) {
        const results = document.createElement("section");
        results.className = "container nma-search-results";
        const heading = document.createElement("h1");
        heading.textContent = text[0] + " · " + query;
        const list = document.createElement("ul");
        results.append(heading, list);
        main.replaceChildren(results);
        fetch(new URL("search.json", scriptUrl))
            .then((response) => {
                if (!response.ok) throw new Error("Missing search index");
                return response.json();
            })
            .then((pages) => {
                const keywords = query.toLowerCase().split(/\s+/);
                const matches = pages.filter((page) => (
                    page.lang.toLowerCase().split("-")[0] === locale
                    && keywords.every((word) => page.title.toLowerCase().includes(word))
                )).slice(0, 50);
                for (const match of matches) {
                    const item = document.createElement("li");
                    const link = document.createElement("a");
                    link.href = new URL(match.url, siteRoot).href;
                    link.textContent = match.title;
                    item.append(link);
                    list.append(item);
                }
                if (!matches.length) list.textContent = text[1];
            })
            .catch(() => { list.textContent = text[1]; });
    }
})();
