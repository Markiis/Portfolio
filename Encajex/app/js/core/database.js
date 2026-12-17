import { APP_CONFIG } from "../config.js";
let connection;
export function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(APP_CONFIG.databaseName, APP_CONFIG.databaseVersion);
        request.onupgradeneeded = (e) => {
            if (e.oldVersion < 1) request.result.createObjectStore("projects", { keyPath: "id" });
        };
        request.onblocked = request.onerror = () =>
            reject(Error("No se pudo abrir la base local. Cierra otras pestañas y recarga."));
        request.onsuccess = () => {
            connection = request.result;
            connection.onversionchange = () => {
                connection.close();
                connection = null;
            };
            resolve();
        };
    });
}
function transaction(mode, action) {
    return new Promise((resolve, reject) => {
        const tx = connection.transaction("projects", mode);
        const request = action(tx.objectStore("projects"));
        tx.oncomplete = () => resolve(request?.result);
        tx.onabort = () => reject(tx.error);
    });
}
export const listProjects = () => transaction("readonly", (s) => s.getAll());
// La lectura de la revisión y la escritura comparten una transacción.
// Cada editor conserva su propia revisión, incluso al encadenar movimientos.
function update(project, operation) {
    return transaction("readwrite", (store) => {
        const read = store.get(project.id);
        read.onsuccess = () => {
            if (!read.result || read.result.updatedAt !== project.updatedAt) {
                store.transaction.abort();
                return;
            }
            operation(store);
        };
    });
}
export const remove = (p) => update(p, (s) => s.delete(p.id));
export const save = (p) =>
    update(p, (s) => s.put({ ...p, updatedAt: Math.max(Date.now(), p.updatedAt + 1) }));
export function autosaver(p) {
    let expected = p.updatedAt;
    return (next) => {
        const previous = expected;
        expected = Math.max(Date.now(), previous + 1);
        const stamp = expected;
        return update({ ...p, updatedAt: previous }, (s) => s.put({ ...next, updatedAt: stamp }));
    };
}
export const insert = (items) =>
    transaction("readwrite", (s) => {
        for (const p of items) s.add(p);
    });
export function create({ name, width, depth, objects = [] }) {
    const now = Date.now();
    return { id: crypto.randomUUID(), createdAt: now, updatedAt: now, name, width, depth, objects };
}
