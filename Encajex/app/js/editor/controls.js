function properties(panel) {
    for (const [key, text] of Object.entries({
        name: "Nombre",
        color: "Color",
        width: "Ancho",
        depth: "Fondo",
        x: "X",
        y: "Y"
    })) {
        const label = document.createElement("label");
        label.textContent = text;
        const field = document.createElement("input");
        field.dataset.key = key;
        field.className = "form-control";
        field.required = true;
        field.type = key === "name" ? "text" : key === "color" ? "color" : "number";
        if (field.type === "number") {
            field.setAttribute("aria-label", text + " del objeto, en centímetros");
            field.step = "0.1";
            field.min = ["x", "y"].includes(key) ? "-100000" : "0.1";
            field.max = "100000";
        } else if (key === "name") field.maxLength = 60;
        label.append(field);
        panel.append(label);
    }
}
export function mountControls(root, get) {
    root.replaceChildren(document.querySelector("#editor-controls").content.cloneNode(true));
    properties(get("fields"));
}
