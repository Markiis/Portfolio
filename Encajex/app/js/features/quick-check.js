import { checkFit } from "../core/geometry.js";
import { preview } from "../ui/preview.js";
export function initQuickCheck() {
    const form = document.querySelector("#quick-check-form"),
        box = document.querySelector("#quick-check-preview"),
        result = document.querySelector("#quick-check-result");
    result.role = "region";
    result.setAttribute("aria-label", "Resultado de la comprobación");
    result.tabIndex = -1;
    function clear() {
        result.setAttribute("aria-label", "Resultado de la comprobación");
        box.textContent = "Completa las medidas para comprobar el encaje.";
        result.className = "alert alert-info";
        result.textContent = "El contorno discontinuo representa el espacio.";
    }
    form.onreset = form.oninput = clear;
    form.onsubmit = (e) => {
        e.preventDefault();
        const values = Array.from(form.querySelectorAll("input[type=number]"), (i) =>
            i.value ? i.valueAsNumber : null
        );
        try {
            const [w, d] = values,
                r = checkFit(...values, form.querySelector("input[type=checkbox]").checked);
            preview(box, w, d, r.a, r.b, r.ok);
            result.className = "alert alert-" + (r.ok ? "success" : "error");
            result.textContent = [
                r.ok
                    ? r.height === null
                        ? "Encaja en planta."
                        : "Encaja por dimensiones."
                    : "No encaja con los giros permitidos.",
                r.turned ? "Gira 90°." : "Orientación original.",
                r.height === null
                    ? "Falta comprobar la altura."
                    : "Margen vertical: " + r.height + " cm.",
                `Margen de ancho: ${r.x} cm. Fondo: ${r.y} cm. Los valores negativos indican cuánto falta. Superficie requerida: ${r.percent.toFixed(2)} %.`
            ].join(" ");
        } catch (error) {
            result.textContent = error.message;
        }
        result.setAttribute("aria-label", "Resultado. " + result.textContent);
        result.focus();
    };
}
