// ZIP de una sola entrada. No se extraen rutas ni archivos en el sistema.
const filename = new TextEncoder().encode("proyectos.json");
const limit = 50_000_000;
const dataStart = 30 + filename.length;
const directorySize = 46 + filename.length;
const overhead = dataStart + directorySize + 22;
const decoder = new TextDecoder("utf-8", { fatal: true });

const table = Uint32Array.from({ length: 256 }, (_, value) => {
    for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
    return value;
});
function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = (crc >>> 8) ^ table[(crc ^ byte) & 255];
    return (crc ^ 0xffffffff) >>> 0;
}

export async function makeBackup(projects) {
    const raw = new Blob([JSON.stringify({ encajex: 1, projects })]);
    if (raw.size > limit) throw new RangeError("La copia supera los 50 MB sin comprimir.");
    const data = new Uint8Array(await raw.arrayBuffer());
    let payload = data;
    // Los navegadores sin compresión nativa pueden escribir ZIP sin comprimir.
    try {
        const stream = raw.stream().pipeThrough(new CompressionStream("deflate-raw"));
        const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
        if (compressed.length < data.length) payload = compressed;
    } catch (error) {
        if (!(error instanceof TypeError || error instanceof ReferenceError)) throw error;
    }
    const header = new Uint8Array(dataStart);
    const local = new DataView(header.buffer);
    const now = new Date();
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(8, payload === data ? 0 : 8, true);
    local.setUint16(
        10,
        (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
        true
    );
    local.setUint16(
        12,
        ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(),
        true
    );
    local.setUint32(14, crc32(data), true);
    local.setUint32(18, payload.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, filename.length, true);
    header.set(filename, 30);

    const directory = new Uint8Array(directorySize);
    const central = new DataView(directory.buffer);
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    directory.set(header.subarray(4, 30), 6);
    directory.set(filename, 46);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, 1, true);
    end.setUint16(10, 1, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, dataStart + payload.length, true);
    return new Blob([header, payload, directory, end], { type: "application/zip" });
}

function check(condition) {
    if (!condition) throw Error("La copia ZIP no es válida o está dañada.");
}

async function inflate(bytes, size) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const reader = stream.getReader();
    const output = new Uint8Array(size);
    let offset = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            check(offset + value.length <= size);
            output.set(value, offset);
            offset += value.length;
        }
        check(offset === size);
        return output;
    } finally {
        await reader.cancel();
    }
}

export async function readBackup(file) {
    check(file.size <= limit + overhead);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        check(file.size <= limit);
        return JSON.parse(decoder.decode(bytes));
    }
    check(bytes.length >= overhead);
    const view = new DataView(bytes.buffer);
    const u16 = (i) => view.getUint16(i, true);
    const u32 = (i) => view.getUint32(i, true);
    const end = bytes.length - 22;
    const dir = end - directorySize;
    check(
        u32(end) === 0x06054b50 &&
            u32(end + 4) === 0 &&
            u16(end + 8) === 1 &&
            u16(end + 10) === 1 &&
            u32(end + 12) === directorySize &&
            u32(end + 16) === dir &&
            !u16(end + 20)
    );
    check(u32(0) === 0x04034b50 && u32(dir) === 0x02014b50 && !u32(dir + 42));
    check(!u16(6) && u16(26) === filename.length && !u16(28) && !u16(dir + 32) && !u16(dir + 34));
    check(filename.every((byte, i) => bytes[30 + i] === byte && bytes[dir + 46 + i] === byte));
    check(bytes.subarray(4, 30).every((byte, i) => bytes[dir + 6 + i] === byte));
    const method = u16(8),
        size = u32(22);
    check((method === 8 || method === 0) && size <= limit && u32(18) === dir - dataStart);
    const payload = bytes.subarray(dataStart, dir);
    const data = method === 8 ? await inflate(payload, size) : payload;
    check(data.length === size && crc32(data) === u32(14));
    return JSON.parse(decoder.decode(data));
}
