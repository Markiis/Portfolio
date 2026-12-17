export const mm = (n) => Math.round(n * 10);
export function bounds({ x, y, width, depth }) {
    return [mm(x), mm(y), mm(x) + mm(width), mm(y) + mm(depth)];
}
export function clash([x, y, r, b], [u, v, s, t], gap = 0) {
    return x < s + gap && y < t + gap && r + gap > u && b + gap > v;
}
export function inspect({ width, depth, objects }) {
    const w = mm(width),
        h = mm(depth),
        bad = new Set(),
        boxes = objects.map(bounds);
    const clipped = boxes
        .map(([x, y, r, b], i) => {
            if (x < 0 || y < 0 || r > w || b > h) bad.add(i);
            for (let j = 0; j < i; j++)
                if (clash(boxes[i], boxes[j])) {
                    bad.add(i);
                    bad.add(j);
                }
            return [Math.max(0, x), Math.max(0, y), Math.min(w, r), Math.min(h, b)];
        })
        .filter(([x, y, r, b]) => x < r && y < b);
    // Divide la unión en franjas y fusiona intervalos verticales en cada una.
    const cuts = [...new Set(clipped.flatMap(([x, , r]) => [x, r]))].sort((a, b) => a - b);
    let area = 0;
    for (let k = 1; k < cuts.length; k++) {
        const left = cuts[k - 1],
            right = cuts[k];
        let bottom = 0;
        for (const [, y, , b] of clipped
            .filter(([x, , r]) => x <= left && r >= right)
            .sort((a, b) => a[1] - b[1])) {
            area += (right - left) * Math.max(0, b - Math.max(bottom, y));
            bottom = Math.max(bottom, b);
        }
    }
    return { bad, used: area / 100, free: (w * h - area) / 100 };
}
