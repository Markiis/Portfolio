import { makeBackup, readBackup } from "../core/backup-zip.js";
import { download } from "./export.js";
import { decode } from "../core/validation.js";
import { listProjects, insert } from "../core/database.js";
export function backup(refresh) {
    const [save, load] = document.querySelectorAll("#settings-view button");
    save.disabled = load.disabled = false;
    save.onclick = async () => {
        try {
            save.disabled = true;
            const zip = await makeBackup(await listProjects());
            download(
                zip,
                "Encajex-copia-" +
                    new Date().toISOString().replaceAll(":", "-").slice(0, 19) +
                    ".zip"
            );
        } catch (error) {
            alert(error instanceof RangeError ? error.message : "No se pudo crear la copia ZIP.");
        } finally {
            save.disabled = false;
        }
    };
    load.onclick = () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".zip,.json";
        input.onchange = async () => {
            try {
                const file = input.files[0];
                if (!file) return;
                const projects = decode(await readBackup(file));
                if (!projects.length) return alert("Copia vacía");
                if (
                    !confirm(
                        "¿Añadir " + projects.length + " proyecto(s) como copias independientes?"
                    )
                )
                    return;
                await insert(projects);
                await refresh();
                location.hash = "proyectos";
            } catch {
                alert(
                    "No se pudo restaurar. Comprueba el formato ZIP o JSON de Encajex, el límite de 50 MB sin comprimir y el espacio disponible."
                );
            }
        };
        input.click();
    };
}
