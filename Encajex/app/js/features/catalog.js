export async function catalog({ get, add }) {
    const panel = get("catalog");
    try {
        const groups = await (await fetch("./data/objects.json")).json();

        const [search, category, pick, button] = panel.children;
        for (const key of Object.keys(groups)) category.add(new Option(key, key));
        const normalize = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
        let options;
        function filter() {
            options = (groups[category.value] || Object.values(groups).flat()).filter(([name]) =>
                normalize(name).includes(normalize(search.value))
            );
            pick.replaceChildren(
                ...options.map(([name, w, d], i) => new Option(name + " · " + w + " × " + d, i))
            );
            button.disabled = !options.length;
            button.textContent = options.length ? "Añadir al plano" : "Sin resultados";
        }
        search.oninput = category.onchange = filter;
        filter();
        button.onclick = () => {
            const [name, width, depth] = options[pick.value];
            add({
                name,
                width,
                depth,
                color: ["#7c3aed", "#3b82f6", "#0d9488", "#e8790d"][pick.value % 4]
            });
        };
    } catch {
        panel.textContent = "Catálogo no disponible. Puedes definir tu objeto.";
    }
}
