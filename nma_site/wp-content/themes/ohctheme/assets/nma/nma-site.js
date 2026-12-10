(() => {
    "use strict";

    const scriptUrl = document.currentScript.src;
    const siteRoot = new URL("../../../../../", scriptUrl);
    const locale = document.documentElement.lang.split("-")[0].toLowerCase();
    wireSearchPopover();
    import(new URL("nma-search.js", scriptUrl)).then(({ initSiteSearch }) => initSiteSearch(locale));

    const catalogForm = document.querySelector("main form.filter[data-type]");
    if (catalogForm?.dataset.type === "test-list") {
        import(new URL("nma-test-directory.js", scriptUrl));
    } else if (catalogForm?.dataset.type === "med-enc" || catalogForm?.dataset.type === "health-info") {
        import(new URL("nma-med-enc-search.js", scriptUrl))
            .then(({ mountMedicalEncyclopediaSearch }) => mountMedicalEncyclopediaSearch(catalogForm));
    }

    const header = document.querySelector(".wp-site-blocks > header.wp-block-template-part");
    if (header) {
        const updateHeaderOffset = () => {
            const height = getComputedStyle(header).position === "fixed"
                ? header.getBoundingClientRect().height
                : 0;
            document.documentElement.style.setProperty("--nma-header-offset", `${height}px`);
        };
        updateHeaderOffset();
        new ResizeObserver(updateHeaderOffset).observe(header, { box: "border-box" });
    }

    const demoFormHint = {
        en: "This form is a classroom demonstration.",
        ru: "Это учебная форма.",
        kk: "Бұл оқу үлгісі.",
        ko: "교육용 양식입니다.",
    };

    const legacyAccountForm = document.querySelector("main .form-login, main .form-signin, main .form-signup");
    if (legacyAccountForm) legacyAccountForm.inert = true;
    import(new URL("nma-entry.js", scriptUrl))
        .then(({ initEntry }) => initEntry(siteRoot, locale))
        .catch(() => {
            if (!legacyAccountForm) return;
            const message = document.createElement("p");
            message.className = "nma-form-hint";
            message.setAttribute("role", "status");
            const unavailable = {
                en: "Account service is unavailable. Reload the page and try again.",
                ru: "Сервис аккаунта недоступен. Перезагрузите страницу и повторите попытку.",
                kk: "Тіркелгі қызметі қолжетімсіз. Бетті жаңартып, қайта көріңіз.",
                ko: "계정 서비스를 사용할 수 없습니다. 페이지를 새로 고친 후 다시 시도하세요.",
            };
            message.textContent = unavailable[locale] || unavailable.en;
            legacyAccountForm.replaceWith(message);
        });

    function replaceBrokenImage(image) {
        const fallback = image.dataset.nmaImageFallback;
        if (!fallback || image.closest("body.single-post_medenc main")) return;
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

    function wireSearchPopover() {
        const panel = document.querySelector("#sbox");
        const trigger = document.querySelector(".ohc-header-search");
        const input = panel?.querySelector("input[name='s']");
        if (!input || !trigger) return;

        function activate(button, label, handler) {
            button.setAttribute("aria-label", label);
            if (!button.matches("button, a[href]")) {
                button.tabIndex = 0;
                button.setAttribute("role", "button");
                button.addEventListener("keydown", (event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    button.click();
                });
            }
            button.addEventListener("click", (event) => {
                event.preventDefault();
                // The mirror binds its own search handlers when the old theme loads.
                event.stopImmediatePropagation();
                handler();
            }, true);
        }

        function toggle(open) {
            panel.style.display = open ? "block" : "none";
            trigger.setAttribute("aria-expanded", String(open));
            trigger.classList.toggle("active", open);
            if (open) input.focus();
        }

        trigger.setAttribute("aria-controls", panel.id);
        trigger.setAttribute("aria-expanded", "false");
        activate(trigger, input.placeholder || "Search", () => toggle(trigger.getAttribute("aria-expanded") !== "true"));
        const close = panel.querySelector(".h-search-box-close");
        const closeLabels = { en: "Close search", ru: "Закрыть поиск", kk: "Іздеуді жабу", ko: "검색 닫기" };
        if (close) activate(close, closeLabels[locale] || closeLabels.en, () => {
            toggle(false);
            trigger.focus();
        });
        document.addEventListener("click", (event) => {
            if (!panel.contains(event.target) && !trigger.contains(event.target) &&
                trigger.getAttribute("aria-expanded") === "true") toggle(false);
        }, true);
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || trigger.getAttribute("aria-expanded") !== "true") return;
            toggle(false);
            trigger.focus();
        });
    }

    const panels = [
        [".ohc-total-menu", "#full-pop"],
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

    const legacyHelpTopic = location.pathname.match(
        /(?:@|%40)form(?:=|%3d)(compliment|complain|inquiry|suggestion)(?:\.html)?$/i
    )?.[1];
    const helpTopic = new URLSearchParams(location.search).get("form") || legacyHelpTopic;
    const helpPanel = helpTopics.indexOf(helpTopic?.toLowerCase());
    if (main && helpPanel !== -1) chooseHelpPanel(helpPanel);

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
        if (!(form instanceof HTMLFormElement) || form.method.toLowerCase() !== "post" || form.hasAttribute("data-nma-api")) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        let hint = form.querySelector(".nma-form-hint");
        if (!hint) {
            hint = document.createElement("p");
            hint.className = "nma-form-hint";
            hint.role = "status";
            form.append(hint);
        }
        hint.textContent = demoFormHint[locale] || demoFormHint.en;
    }, true);
})();
