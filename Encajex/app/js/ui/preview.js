export function preview(node, w, d, a = 0, b = 0, ok = true) {
    if (!(w > 0 && d > 0)) {
        node.textContent = "Introduce el ancho y el fondo en centímetros.";
        return;
    }
    const scale = 220 / Math.max(w, d, a, b);
    node.innerHTML = `<svg viewBox="-10 -10 240 240" width="100%" height="230" role="img" aria-label="Espacio de ${w} por ${d} centímetros"><rect width="${w * scale}" height="${d * scale}" fill="#7c3aed" fill-opacity=".09" stroke="currentColor" stroke-dasharray="4 3"/><rect width="${a * scale}" height="${b * scale}" fill="${ok ? "#059669" : "#e11d48"}" fill-opacity=".4" stroke="currentColor"/></svg>`;
}
