import { draw } from "../editor/renderer.js";
export function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function archive(projects) {
    download(
        new Blob([JSON.stringify({ encajex: 1, projects })], { type: "application/json" }),
        "Encajex-" + Date.now() + ".json"
    );
}
export function exportsPanel({ live, get }) {
    const panel = get("export");
    const [, svg, png, json] = panel.children;
    json.onclick = () => archive([live()]);
    const file = () => new Blob([draw(live()).svg], { type: "image/svg+xml" });
    svg.onclick = () => download(file(), "Encajex.svg");
    png.onclick = async () => {
        const url = URL.createObjectURL(file());
        try {
            const img = new Image();
            img.src = url;
            await img.decode();
            const canvas = document.createElement("canvas");
            const { width, depth } = live(),
                pad = (Math.max(width, depth) * 76) / 600;
            canvas.width = 1800;
            canvas.height = Math.round((1800 * (depth + pad)) / (width + pad));
            if (canvas.height > 1800) {
                canvas.width = Math.round((1800 * 1800) / canvas.height);
                canvas.height = 1800;
            }
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#fff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) =>
                blob ? download(blob, "Encajex.png") : alert("No se pudo generar el PNG")
            );
        } catch {
            alert("Error de imagen. Prueba SVG.");
        } finally {
            URL.revokeObjectURL(url);
        }
    };
}
