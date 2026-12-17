const STORAGE_KEY = "encajex-theme";

const THEMES = Object.freeze({
    LIGHT: "light",
    DARK: "dark",
    SYSTEM: "system"
});

const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");

let currentPreference = THEMES.SYSTEM;

function isValidTheme(theme) {
    return Object.values(THEMES).includes(theme);
}

function getSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(STORAGE_KEY);

        return isValidTheme(savedTheme) ? savedTheme : THEMES.SYSTEM;
    } catch {
        return THEMES.SYSTEM;
    }
}

function resolveTheme(theme) {
    if (theme === THEMES.SYSTEM) {
        return systemPreference.matches ? THEMES.DARK : THEMES.LIGHT;
    }

    return theme;
}

function updateLogos(theme) {
    document.querySelectorAll("[data-theme-logo]").forEach((logo) => {
        const source = theme === THEMES.DARK ? logo.dataset.logoDark : logo.dataset.logoLight;

        if (source) {
            logo.src = source;
        }
    });
}

function updateSelectors() {
    document.querySelectorAll("[data-theme-select]").forEach((selector) => {
        selector.value = currentPreference;
    });
}

function applyTheme() {
    const resolvedTheme = resolveTheme(currentPreference);

    document.documentElement.dataset.theme = resolvedTheme;

    updateLogos(resolvedTheme);
    updateSelectors();
}

export function getThemePreference() {
    return currentPreference;
}

export function setTheme(theme) {
    if (!isValidTheme(theme)) {
        return false;
    }

    currentPreference = theme;

    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
        console.warn("No se ha podido guardar la apariencia.", error);
    }

    applyTheme();

    return true;
}

export function initTheme() {
    currentPreference = getSavedTheme();

    applyTheme();

    document.querySelectorAll("[data-theme-select]").forEach((selector) => {
        selector.addEventListener("change", () => {
            setTheme(selector.value);
        });
    });

    systemPreference.addEventListener("change", () => {
        if (currentPreference === THEMES.SYSTEM) {
            applyTheme();
        }
    });

    window.addEventListener("storage", (event) => {
        if (event.key === STORAGE_KEY || event.key === null) {
            currentPreference = getSavedTheme();
            applyTheme();
        }
    });
}
