import { inspect } from "./collisions.js";
export const escapeText = (s) =>
    s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
export function draw(p, { selected = -1, step = 0, zoom = 1, x = 0, y = 0 } = {}) {
    const { width: w, depth: h, objects } = p;
    const { bad, used, free } = inspect(p);
    const unit = Math.max(w, h) / 600;
    const line = unit * 1.6;
    const grid = step >= unit * 3 ? step : 0;
    const margin = unit * 38;
    const vw = (w + 2 * margin) / zoom,
        vh = (h + 2 * margin) / zoom;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(w - vw) / 2 + x} ${(h - vh) / 2 + y} ${vw} ${vh}" role="img" aria-label="Plano de ${w} por ${h} centímetros, ${objects.length} objetos" font-family="JetBrains Mono, monospace" text-anchor="middle" font-size="${unit * 14}">
${grid ? `<defs><pattern id="cells" width="${grid || 1}" height="${grid || 1}" patternUnits="userSpaceOnUse"><path d="M0 ${grid}V0H${grid}" fill="none" stroke="#94a3b8" stroke-opacity=".55" stroke-width="${unit}"/></pattern></defs>` : ""}
<rect width="${w}" height="${h}" fill="#f8fafc" stroke="#64748b" stroke-width="${line}"/>
${grid ? `<rect width="${w}" height="${h}" fill="url(#cells)"/>` : ""}
<g fill="#9273e8"><text x="${w / 2}" y="${-12 * unit}">${w} cm</text><text transform="translate(${-12 * unit} ${h / 2}) rotate(-90)">${h} cm</text></g>
${objects
    .map(({ x, y, width: a, depth: b, name, color, locked }, i) => {
        const active = i === selected,
            ink = bad.has(i) ? "#be123c" : active ? "#6d28d9" : "#334155";
        const label = (bad.has(i) ? "! " : "") + (locked ? "◆ " : "") + name.slice(0, 20);
        return `<g data-index="${i}" transform="translate(${x} ${y})">
${active ? `<path d="M0 0H${-x}M0 0V${-y}" stroke="#7c3aed" stroke-width="${line}" stroke-dasharray="${4 * unit}"/>` : ""}
<rect width="${a}" height="${b}" fill="#fff"/><rect width="${a}" height="${b}" fill="${color}" fill-opacity=".29" stroke="${ink}" stroke-width="${active || bad.has(i) ? line * 2 : line}"/>
<g fill="#111827" font-size="${Math.min(unit * 16, a / (Math.max((a + "×" + b).length, label.length) * 0.7), b / 3)}"><text x="${a / 2}" y="${b * 0.46}">${escapeText(label)}</text><text x="${a / 2}" y="${b * 0.73}">${a}×${b}</text></g></g>`;
    })
    .join("")}</svg>`;
    return {
        svg,
        bad,
        status: `${bad.size ? bad.size + " con solape o fuera de límites" : "Distribución válida"} · ${used.toLocaleString("es-ES")} cm² ocupados · ${free.toLocaleString("es-ES")} cm² libres`
    };
}
