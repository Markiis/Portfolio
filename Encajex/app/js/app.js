import { mountViews } from "./ui/views.js";
import { APP_CONFIG } from "./config.js";

import { initTheme } from "./ui/theme.js";
import { initModals } from "./ui/modal.js";
import { initNavigation } from "./ui/navigation.js";

import { initTemplates } from "./features/templates.js";
import { initLibrary, makeProject } from "./features/library.js";
import { initProjectForms } from "./features/projects.js";
import { initQuickCheck } from "./features/quick-check.js";

function initAppInformation() {
    const version = document.getElementById("settings-version");

    if (version) {
        version.textContent = `v${APP_CONFIG.version}`;
    }
}

async function initApp() {
    if (!(await mountViews())) return;
    initTheme();
    initModals();

    await initTemplates();

    initProjectForms(makeProject);
    initQuickCheck();
    initAppInformation();
    initNavigation();
    await initLibrary();

    console.info(`${APP_CONFIG.name} v${APP_CONFIG.version} iniciado correctamente.`);
}

document.addEventListener("DOMContentLoaded", initApp);
if ("serviceWorker" in navigator)
    window.addEventListener("load", () =>
        navigator.serviceWorker
            .register("./service-worker.js")
            .catch((error) => console.warn("Sin conexión no disponible", error))
    );
