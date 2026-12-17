(() => {
    let preference = "system";

    try {
        const savedTheme = localStorage.getItem("encajex-theme");

        if (["light", "dark", "system"].includes(savedTheme)) {
            preference = savedTheme;
        }
    } catch (error) {
        console.warn("No se ha podido recuperar la apariencia.", error);
    }

    const theme =
        preference === "system"
            ? window.matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light"
            : preference;

    document.documentElement.dataset.theme = theme;
})();
