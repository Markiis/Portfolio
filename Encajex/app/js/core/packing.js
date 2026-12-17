import { mm, bounds, clash } from "../editor/collisions.js";

export function arrange({ width, depth, objects }, spacing, rotate, budget = 85) {
    const limit = performance.now() + budget,
        w = mm(width),
        h = mm(depth),
        gap = mm(spacing);
    const fixed = [],
        free = [],
        plans = [];
    let area = 0;
    const impossible = { plans, impossible: true };
    for (const [i, o] of objects.entries()) {
        const a = mm(o.width),
            b = mm(o.depth);
        area += a * b;
        if (area > w * h || ((a > w || b > h) && (!rotate || b > w || a > h))) return impossible;
        if (o.locked) {
            const rect = bounds(o);
            if (
                rect[0] < 0 ||
                rect[1] < 0 ||
                rect[2] > w ||
                rect[3] > h ||
                fixed.some((f) => clash(f, rect, gap))
            )
                return impossible;
            fixed.push(rect);
        } else free.push(i);
    }
    // Candidatos sobre bordes derechos e inferiores de los rectángulos colocados.
    attempt: for (let pass = 0; pass < 12 && plans.length < 5; pass++) {
        const placed = [...fixed],
            plan = objects.slice();
        const score = ({ width: a, depth: b }) =>
            [a * b, Math.max(a, b), a, b, -a * b, 0][pass >> 1];
        free.sort((i, j) => score(objects[j]) - score(objects[i]) || (pass % 2 ? j - i : i - j));
        for (const i of free) {
            const o = objects[i];
            const xs = [...new Set([0, ...placed.map((r) => r[2] + gap)])],
                ys = [...new Set([0, ...placed.map((r) => r[3] + gap)])];
            let best,
                cost = Infinity;
            for (const turn of rotate && o.width !== o.depth ? [false, true] : [false]) {
                const a = mm(turn ? o.depth : o.width),
                    b = mm(turn ? o.width : o.depth);
                for (const x of xs)
                    for (const y of ys) {
                        if (performance.now() > limit) return { plans };
                        const r = [x, y, x + a, y + b];
                        if (x + a > w || y + b > h) continue;
                        const value = pass % 2 ? (x + a) * h + y : (y + b) * w + x;
                        if (value >= cost || placed.some((p) => clash(p, r, gap))) continue;
                        best = {
                            rect: r,
                            item: { ...o, x: x / 10, y: y / 10, width: a / 10, depth: b / 10 }
                        };
                        cost = value;
                    }
            }
            if (!best) continue attempt;
            placed.push(best.rect);
            plan[i] = best.item;
        }
        if (
            !plans.some((p) =>
                p.every(
                    (o, i) => o.x === plan[i].x && o.y === plan[i].y && o.width === plan[i].width
                )
            )
        )
            plans.push(plan);
    }
    return { plans };
}
