export function checkFit(w, d, h, a, b, c, rotate) {
    if (
        ![w, d, a, b, ...[h, c].filter((v) => v !== null)].every(
            (v) => Number.isSafeInteger(v * 10) && v >= 0.1 && v <= 100000
        )
    )
        throw RangeError("Usa medidas de 0,1 a 100 000 cm.");
    const turned = rotate && (a > w || b > d) && b <= w && a <= d;
    if (turned) [a, b] = [b, a];
    const height = h !== null && c !== null ? Math.round(h * 10 - c * 10) / 10 : null;
    return {
        a,
        b,
        turned,
        height,
        ok: a <= w && b <= d && (height === null || height >= 0),
        percent: (100 * a * b) / (w * d),
        x: (w * 10 - a * 10) / 10,
        y: (d * 10 - b * 10) / 10
    };
}
