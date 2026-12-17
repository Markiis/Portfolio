// Las instantáneas comparten objetos inmutables entre operaciones.
export function history(initial) {
    const past = [],
        future = [];
    let current = initial;
    return {
        get value() {
            return current;
        },
        get undoable() {
            return past.length > 0;
        },
        get redoable() {
            return future.length > 0;
        },
        push(next) {
            past.push(current);
            if (past.length > 80) past.shift();
            future.length = 0;
            current = next;
        },
        undo() {
            if (past.length) {
                future.push(current);
                current = past.pop();
            }
        },
        redo() {
            if (future.length) {
                past.push(current);
                current = future.pop();
            }
        }
    };
}
