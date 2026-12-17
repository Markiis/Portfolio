import { arrange } from "../core/packing.js";
import { draw } from "../editor/renderer.js";
export function autoPanel({ live, get, commit }) {
    const panel = get("auto");
    const [distance, rotate] = panel.querySelectorAll("input"),
        [find, next, , accept] = panel.querySelectorAll("button"),
        modal = panel.querySelector("dialog"),
        info = panel.querySelector("span");
    find.onclick = () => {
        if (!distance.reportValidity()) return;
        const p = live();
        if (!p.objects.length) {
            info.textContent = "Añade algún objeto.";
            return;
        }
        const { plans, impossible } = arrange(p, +distance.value, rotate.checked);
        info.textContent = impossible
            ? "Imposible con estas medidas o bloqueos."
            : plans.length
              ? ""
              : "No encontramos una solución en el tiempo disponible. Prueba otra separación.";
        if (!plans.length) return;
        let i = 0;
        function preview() {
            modal.querySelector("h2").textContent = "Propuesta " + (i + 1) + " de " + plans.length;
            modal.querySelector("p").textContent =
                modal.querySelector("h2").textContent +
                ". " +
                plans[i]
                    .map(
                        (o) =>
                            o.name +
                            ": X " +
                            o.x +
                            ", Y " +
                            o.y +
                            ", " +
                            o.width +
                            " por " +
                            o.depth +
                            " cm"
                    )
                    .join(". ");
            modal.querySelector("div").innerHTML = draw({ ...p, objects: plans[i] }).svg;
        }
        next.disabled = plans.length === 1;
        next.onclick = () => {
            i = (i + 1) % plans.length;
            preview();
        };
        accept.onclick = () => {
            modal.close();
            commit(plans[i]);
            get("board").scrollIntoView({ block: "center" });
        };
        preview();
        modal.querySelector("p").id = "proposal-summary";
        modal.setAttribute("aria-describedby", "proposal-summary");
        modal.showModal();
    };
}
