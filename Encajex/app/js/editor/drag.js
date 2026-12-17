export function gestures(board, start, move, finish) {
    let drag;
    board.onpointerdown = (e) => {
        if (drag || e.button !== 0) return;
        const matrix = board.querySelector("svg").getScreenCTM().inverse();
        const point = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix);
        const origin = point(e);
        board.setPointerCapture(e.pointerId);
        board.focus({ preventScroll: true });
        drag = { id: e.pointerId, point, origin };
        start(Number(e.target.closest("[data-index]")?.dataset.index));
    };
    board.onpointermove = (e) => {
        if (e.pointerId !== drag?.id) return;
        const p = drag.point(e);
        move(p.x - drag.origin.x, p.y - drag.origin.y);
    };
    board.onlostpointercapture = (e) => {
        if (e.pointerId === drag?.id) {
            drag = null;
            finish();
        }
    };
}
