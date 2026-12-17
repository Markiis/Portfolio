import { initModals, closeModal } from "./ui/modal.js";
import { showToast } from "./ui/toast.js";
import { initTheme } from "./ui/theme.js";

const TOAST_MESSAGES = Object.freeze({
    success: {
        title: "Cambios guardados",
        description: "La operación se ha completado correctamente."
    },
    error: {
        title: "Colisión detectada",
        description: "Comprueba la posición de los objetos."
    },
    warning: {
        title: "Revisa las dimensiones",
        description: "El espacio disponible podría ser insuficiente."
    },
    info: {
        title: "Información",
        description: "Encajex funciona mediante almacenamiento local."
    }
});

function initToastExamples() {
    document.querySelectorAll("[data-toast]").forEach((button) => {
        button.addEventListener("click", () => {
            const type = button.dataset.toast;
            const message = TOAST_MESSAGES[type];

            if (!message) {
                return;
            }

            showToast({
                ...message,
                type
            });
        });
    });
}

function initProjectExample() {
    const createButton = document.getElementById("demo-create-project");
    const nameInput = document.getElementById("modal-project-name");

    if (!createButton || !nameInput) {
        return;
    }

    createButton.addEventListener("click", () => {
        const name = nameInput.value.trim();

        if (!name) {
            nameInput.setCustomValidity("Introduce un nombre para el proyecto.");
            nameInput.reportValidity();
            return;
        }

        closeModal("demo-modal");

        showToast({
            title: "Prueba completada",
            description: `Nombre del proyecto: ${name}`,
            type: "success"
        });

        nameInput.value = "";
    });

    nameInput.addEventListener("input", () => {
        nameInput.setCustomValidity("");
    });
}

function initToolbarExample() {
    const gridButton = document.getElementById("demo-grid");

    if (!gridButton) {
        return;
    }

    gridButton.addEventListener("click", () => {
        const isActive = gridButton.classList.toggle("is-active");

        gridButton.setAttribute("aria-pressed", String(isActive));
    });
}

function initShowcase() {
    initTheme();
    initModals();
    initToastExamples();
    initProjectExample();
    initToolbarExample();
}

document.addEventListener("DOMContentLoaded", initShowcase);
