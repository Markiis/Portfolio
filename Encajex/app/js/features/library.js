import { autoPanel } from "./auto-fit.js";
import { backup } from "./backup.js";
import { exportsPanel } from "./export.js";
import { catalog } from "./catalog.js";
import { openDB, insert, autosaver, save, create, listProjects, remove } from "../core/database.js";
import { createProjectCard, renderRecentProjects } from "./recent-projects.js";
import { getViewParams } from "../ui/navigation.js";
import { showToast } from "../ui/toast.js";
import { editor } from "../editor/controller.js";
const byId = (id) => document.getElementById(id);
function fail(error) {
    console.error(error);
    showToast({
        title: "No se pudo acceder al almacenamiento local",
        description:
            "Recarga para comprobar cambios en otras pestañas y revisa el espacio disponible.",
        type: "error"
    });
}
export async function makeProject(data) {
    const p = create(data);
    try {
        await insert([p]);
        location.hash = "editor?proyecto=" + p.id;
    } catch (e) {
        fail(e);
    }
}
function actions(p) {
    const group = document.createElement("div");
    group.className = "tools";
    function action(label, fn) {
        const button = document.createElement("button");
        button.className = "btn btn-secondary";
        button.textContent = label;
        button.setAttribute("aria-label", label + " " + p.name);
        button.onclick = async () => {
            try {
                await fn();
                await refresh();
                if (location.hash === "#proyectos") {
                    const link = Array.from(document.querySelectorAll("#projects-grid a")).find(
                        (a) => a.hash === "#editor?proyecto=" + p.id
                    );
                    const target = link || byId("projects-search");
                    target.focus();
                }
            } catch (e) {
                fail(e);
            }
        };
        group.append(button);
    }
    action("Renombrar", async () => {
        const name = prompt("Nombre del proyecto", p.name)?.trim();
        if (name) await save({ ...p, name: name.slice(0, 80) });
    });
    action("Duplicar", () => insert([create({ ...p, name: "Copia · " + p.name.slice(0, 72) })]));
    action("Eliminar", () => {
        if (confirm("¿Eliminar definitivamente «" + p.name + "»?")) return remove(p);
    });
    return group;
}
let projects = [];
function display() {
    const search = byId("projects-search").value.trim().toLowerCase(),
        sort = byId("projects-sort").value;
    const filtered = projects
        .filter((p) => p.name.toLowerCase().includes(search))
        .sort((a, b) =>
            sort.startsWith("name")
                ? a.name.localeCompare(b.name, "es") * (sort === "name-asc" ? 1 : -1)
                : (a.updatedAt - b.updatedAt) * (sort === "recent" ? -1 : 1)
        );
    const grid = byId("projects-grid");
    const count = byId("projects-count");
    const summary = filtered.length === 1 ? "1 proyecto" : filtered.length + " proyectos";
    if (count.textContent !== summary) count.textContent = summary;
    byId("projects-empty").hidden = !!projects.length;
    grid.hidden = !projects.length;
    grid.replaceChildren(
        ...filtered.map((p) => {
            const box = document.createElement("div");
            box.append(createProjectCard(p, "h2"), actions(p));
            return box;
        })
    );
    if (!filtered.length && projects.length)
        grid.textContent = "Sin coincidencias. Prueba otro nombre.";
}
export async function refresh() {
    const route = location.hash;
    const data = await listProjects();
    if (route !== location.hash) return;
    projects = data;
    display();
    renderRecentProjects(projects);
    const root = byId("workspace");
    root.replaceChildren();
    root.onkeydown = null;
    if (route.split("?")[0] !== "#editor") return;
    const p = projects.find((item) => item.id === getViewParams().get("proyecto"));
    byId("editor-view").querySelector("h1").textContent = p?.name || "Planificador visual";
    if (!p) {
        root.innerHTML = '<a class="btn btn-primary" href="#nuevo-proyecto">Crear un espacio</a>';
        return;
    }
    const api = editor(root, p, autosaver(p));
    catalog(api);
    exportsPanel(api);
    autoPanel(api);
}
export async function initLibrary() {
    for (const key of ["search", "sort"]) {
        const field = byId("projects-" + key);
        field.disabled = false;
        field.oninput = display;
    }
    try {
        await openDB();
        backup(refresh);
        window.addEventListener("hashchange", () => refresh().catch(fail));
        await refresh();
    } catch (e) {
        fail(e);
    }
}
