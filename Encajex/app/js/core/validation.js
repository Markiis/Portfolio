import { create } from "./database.js";
function valid(v) {
    if (!v) throw Error("Archivo incompatible o dañado");
}
const measure = (v) =>
    typeof v === "number" && Number.isSafeInteger(v * 10) && v >= 0.1 && v <= 100000;
const label = (s, n) => typeof s === "string" && s.trim() && s.length <= n;
export function decode(data) {
    valid(data?.encajex === 1 && Array.isArray(data.projects));
    return data.projects.map(({ name, width, depth, objects }) => {
        valid(
            label(name, 80) &&
                measure(width) &&
                measure(depth) &&
                Array.isArray(objects) &&
                objects.length <= 150
        );
        return create({
            name,
            width,
            depth,
            objects: objects.map(({ x, y, width, depth, color, name, locked }) => {
                valid(
                    [x, y].every(
                        (v) =>
                            typeof v === "number" &&
                            Number.isSafeInteger(v * 10) &&
                            Math.abs(v) <= 100000
                    ) &&
                        measure(width) &&
                        measure(depth) &&
                        label(name, 60) &&
                        typeof locked === "boolean" &&
                        typeof color === "string" &&
                        /^#[a-f0-9]{6}$/i.test(color)
                );
                return { x, y, width, depth, color, name, locked };
            })
        });
    });
}
