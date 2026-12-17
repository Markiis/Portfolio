// Solo se cargan fragmentos HTML locales declarados en la página.
export async function mountViews() {
    const main = document.querySelector("#app-main");
    const slots = Array.from(main.querySelectorAll("template[data-fragment]"));
    try {
        const parts = await Promise.all(
            slots.map(async (slot) => {
                const response = await fetch("./views/" + slot.dataset.fragment + ".html");
                if (!response.ok) throw Error("No se pudo cargar " + slot.dataset.fragment);
                const template = document.createElement("template");
                template.innerHTML = await response.text();
                const section = template.content.firstElementChild;
                if (section?.tagName !== "SECTION")
                    throw Error("Vista incompleta: " + slot.dataset.fragment);
                section.querySelectorAll("script").forEach((script) => script.remove());
                return section;
            })
        );
        slots.forEach((slot, i) => slot.replaceWith(parts[i]));
        document.querySelector(".skip-main").onclick = (e) => {
            e.preventDefault();
            main.focus();
        };
        return true;
    } catch (error) {
        main.innerHTML =
            '<p role="alert">No se pudieron cargar las pantallas. Comprueba tu conexión y recarga la página.</p><button class="btn btn-primary">Reintentar</button>';
        main.querySelector("button").onclick = () => location.reload();
        console.error("Error al cargar las vistas", error);
        return false;
    } finally {
        main.removeAttribute("aria-busy");
    }
}
