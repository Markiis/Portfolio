import { mountControls } from "./controls.js";
import { draw } from "./renderer.js";
import { history } from "./history.js";
import { gestures } from "./drag.js";
const round = (n) => Math.round(n * 10) / 10;
export function editor(root, project, save) {
    const log = history(project.objects);
    let index = log.value.length - 1,
        origin,
        draft;
    const view = { zoom: 1, x: 0, y: 0, step: 10 };
    const get = (id) => root.querySelector("#ed-" + id);
    const current = () => log.value[index];
    const live = () => ({ ...project, objects: log.value });
    mountControls(root, get);
    const board = get("board");
    function paint(objects = log.value) {
        const r = draw({ ...project, objects }, { ...view, selected: index });
        board.innerHTML = r.svg;
        if (get("status").textContent !== r.status) get("status").textContent = r.status;
        get("status").classList.toggle("invalid", !!r.bad.size);
        return r.bad;
    }
    function render() {
        const conflicts = paint();
        const o = current();
        get("undo").disabled = !log.undoable;
        get("redo").disabled = !log.redoable;
        get("list").replaceChildren(
            ...log.value.map(
                (item, i) =>
                    new Option(
                        item.name +
                            (item.locked ? " · bloqueado" : "") +
                            (conflicts.has(i) ? " · conflicto" : ""),
                        i
                    )
            )
        );
        get("list").selectedIndex = index;
        get("details").hidden = !o;
        const description = o
            ? [
                  o.name,
                  o.locked ? "bloqueado" : "seleccionado",
                  conflicts.has(index) ? "con solape o fuera de los límites" : "sin conflictos",
                  "ancho " + o.width,
                  "fondo " + o.depth,
                  "X " + o.x,
                  "Y " + o.y,
                  "centímetros"
              ].join(", ")
            : "Sin objetos";
        if (get("selection").textContent !== description)
            get("selection").textContent = description;
        if (!o) return;
        get("lock").textContent = o.locked ? "Desbloquear" : "Bloquear";
        for (const k of ["rotate", "delete", "align"]) get(k).disabled = o.locked;
        for (const field of get("fields").querySelectorAll("input")) {
            field.disabled = o.locked;
            field.value = o[field.dataset.key];
        }
    }
    let revision = 0;
    async function persist() {
        render();
        const id = ++revision,
            indicator = get("saved");
        indicator.removeAttribute("role");
        indicator.textContent = "Guardando…";
        try {
            await save(live());
            if (id === revision) indicator.textContent = "Guardado local";
        } catch {
            if (id !== revision) return;
            indicator.role = "alert";
            indicator.textContent =
                "Sin guardar · Exporta JSON y recarga para comprobar cambios en otra pestaña";
        }
    }
    function commit(items) {
        log.push(items);
        index = Math.min(index, items.length - 1);
        persist();
    }
    const replace = (o) => log.value.map((item, i) => (i === index ? o : item));
    function edit(changes) {
        if (current() && !current().locked) commit(replace({ ...current(), ...changes }));
    }
    function add(options = {}) {
        if (log.value.length >= 150) return alert("Máximo de 150 objetos por plano.");
        index = log.value.length;
        commit([
            ...log.value,
            {
                name: "Objeto " + (index + 1),
                color: "#7c3aed",
                width: Math.min(50, project.width),
                depth: Math.min(50, project.depth),
                x: 0,
                y: 0,
                ...options,
                locked: false
            }
        ]);
    }
    get("list").onchange = (e) => {
        index = e.target.selectedIndex;
        render();
    };
    get("fields").onchange = ({ target: t }) => {
        const key = t.dataset.key;
        if (!t.reportValidity() || !t.value.trim()) return render();
        edit({ [key]: t.type === "number" ? t.valueAsNumber : t.value.trim() });
    };
    get("align").onchange = (e) => {
        const o = current(),
            i = e.target.selectedIndex - 1;
        if (i >= 0)
            edit(
                i < 3
                    ? { x: round(((project.width - o.width) * i) / 2) }
                    : { y: round(((project.depth - o.depth) * (i - 3)) / 2) }
            );
        e.target.selectedIndex = 0;
    };
    function travel(method) {
        if (!log[method + "able"]) return;
        log[method]();
        index = Math.min(Math.max(0, index), log.value.length - 1);
        persist();
    }
    const actions = {
        undo: () => travel("undo"),
        redo: () => travel("redo"),
        add: () => add(),
        copy: () =>
            add({
                ...current(),
                x: Math.min(100000, current().x + 5),
                y: Math.min(100000, current().y + 5)
            }),
        delete: () => commit(log.value.filter((_, i) => i !== index)),
        lock: () => commit(replace({ ...current(), locked: !current().locked })),
        rotate: () => edit({ width: current().depth, depth: current().width }),
        more: () => zoom(1.25),
        less: () => zoom(0.8),
        fit: () => {
            Object.assign(view, { zoom: 1, x: 0, y: 0 });
            paint();
        }
    };
    for (const [id, fn] of Object.entries(actions)) get(id).onclick = fn;
    function zoom(f) {
        view.zoom = Math.min(12, Math.max(0.25, view.zoom * f));
        paint();
    }
    get("step").onchange = ({ target: t }) => {
        if (t.checkValidity()) view.step = +t.value;
        t.value = view.step;
        paint();
    };
    function position(o, dx, dy, snap) {
        const unit = (snap && get("snap").checked && view.step) || 0.1;
        const fix = (v) => Math.max(-100000, Math.min(100000, round(Math.round(v / unit) * unit)));
        return { x: fix(o.x + dx), y: fix(o.y + dy) };
    }
    gestures(
        board,
        (i) => {
            origin = Number.isNaN(i) ? { ...view } : null;
            if (!origin) {
                index = i;
                render();
            }
        },
        (dx, dy) => {
            if (origin) {
                view.x = origin.x - dx;
                view.y = origin.y - dy;
                paint();
            } else if (current() && !current().locked) {
                const o = { ...current(), ...position(current(), dx, dy, true) };
                draft = replace(o);
                paint(draft);
                for (const k of ["x", "y"])
                    get("fields").querySelector('[data-key="' + k + '"]').value = o[k];
            }
        },
        () => {
            if (draft) commit(draft);
            draft = null;
        }
    );
    root.onkeydown = (e) => {
        if (e.target.closest("dialog") || e.target.matches("input,select,textarea")) return;
        const k = e.key.toLowerCase();
        if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(k)) {
            e.preventDefault();
            travel(k === "y" || e.shiftKey ? "redo" : "undo");
            return;
        }
        if (e.target !== board || e.altKey || e.metaKey) return;
        const d = e.shiftKey ? 10 : 1;
        const delta = {
            arrowup: [0, -d],
            arrowdown: [0, d],
            arrowleft: [-d, 0],
            arrowright: [d, 0]
        }[k];
        if (e.ctrlKey && delta) {
            e.preventDefault();
            const step = Math.max(project.width, project.depth) / (10 * view.zoom);
            view.x += Math.sign(delta[0]) * step;
            view.y += Math.sign(delta[1]) * step;
            paint();
            return;
        }
        if (e.ctrlKey || !current() || current().locked) return;
        if (delta) {
            e.preventDefault();
            edit(position(current(), ...delta, false));
        }
        if (k === "r") actions.rotate();
        if (k === "delete") actions.delete();
    };
    render();
    return { get, live, commit, add };
}
