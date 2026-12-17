import { prepareNewProject } from "../features/projects.js";

const VIEWS = Object.freeze({
    inicio: "Siempre hay hueco para un último cambio",
    proyectos: "Mis proyectos",
    comprobacion: "Comprobación rápida",
    "nuevo-proyecto": "Nuevo proyecto",
    editor: "Planificador visual",
    ayuda: "Ayuda",
    configuracion: "Configuración"
});

let previousRoute = null;

function getCurrentView() {
    const hash = window.location.hash.slice(1);
    const [view] = hash.split("?");

    return Object.hasOwn(VIEWS, view) ? view : "inicio";
}

export function getViewParams() {
    const hash = window.location.hash.slice(1);
    const separatorIndex = hash.indexOf("?");

    if (separatorIndex === -1) {
        return new URLSearchParams();
    }

    return new URLSearchParams(hash.slice(separatorIndex + 1));
}

function closeMobileMenu() {
    const nav = document.getElementById("main-nav");
    const button = document.getElementById("mobile-menu-button");

    nav?.classList.remove("is-open");

    button?.setAttribute("aria-expanded", "false");
    button?.setAttribute("aria-label", "Abrir menú");
}

function updateNavigation(view) {
    document.querySelectorAll(".app-header [data-view]").forEach((link) => {
        const isActive = link.dataset.view === view;

        link.classList.toggle("is-active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function updateVisiblePage(view) {
    const home = document.getElementById("home-view");

    if (home) {
        home.hidden = view !== "inicio";
    }

    document.querySelectorAll("[data-page]").forEach((page) => {
        page.hidden = page.dataset.page !== view;
    });
}

function initializeView(view) {
    if (view === "nuevo-proyecto") {
        const templateId = getViewParams().get("plantilla");

        prepareNewProject(templateId);
    }
}

function renderView() {
    const view = getCurrentView();
    const route = window.location.hash;

    updateVisiblePage(view);
    updateNavigation(view);

    if (route !== previousRoute) {
        initializeView(view);
        // Al recargar, respetamos el foco inicial del navegador.
        if (previousRoute !== null) {
            const title = document.querySelector(
                "#home-view:not([hidden]) h1, [data-page]:not([hidden]) h1"
            );
            if (title) {
                title.tabIndex = -1;
                title.focus({ preventScroll: true });
            }
        }
    }

    document.title = `Encajex | ${VIEWS[view]}`;

    closeMobileMenu();

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    previousRoute = route;
}

function initMobileMenu() {
    const button = document.getElementById("mobile-menu-button");
    const nav = document.getElementById("main-nav");

    if (!button || !nav) {
        return;
    }

    button.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("is-open");

        button.setAttribute("aria-expanded", String(isOpen));

        button.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
        if (isOpen) nav.querySelector("a")?.focus({ preventScroll: true });
    });

    document.addEventListener("focusin", ({ target }) => {
        if (nav.classList.contains("is-open") && !nav.contains(target) && target !== button)
            closeMobileMenu();
    });

    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Node)) {
            return;
        }

        if (!nav.contains(event.target) && !button.contains(event.target)) {
            closeMobileMenu();
        }

        if (event.target instanceof Element && event.target.closest(".main-nav a")) {
            if (
                nav.classList.contains("is-open") &&
                event.target.closest("a").hash === location.hash
            )
                button.focus();
            closeMobileMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
            closeMobileMenu();
            button.focus();
        }
    });

    window.matchMedia("(max-width: 900px)").addEventListener("change", () => {
        closeMobileMenu();
    });
}

export function initNavigation() {
    initMobileMenu();
    renderView();

    window.addEventListener("hashchange", renderView);
}
