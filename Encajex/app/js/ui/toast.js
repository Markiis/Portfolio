const TOAST_DURATION = 4000;

const TOAST_TYPES = Object.freeze({
    success: "icon-success",
    error: "icon-error",
    warning: "icon-warning",
    info: "icon-info"
});

function getToastContainer() {
    let container = document.getElementById("toast-container");

    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        container.className = "toast-container";

        document.body.append(container);
    }

    return container;
}

export function showToast({ title, description = "", type = "info", duration = TOAST_DURATION }) {
    const validType = Object.hasOwn(TOAST_TYPES, type) ? type : "info";

    const container = getToastContainer();

    const toast = document.createElement("div");
    toast.className = `toast toast-${validType}`;
    toast.setAttribute("role", validType === "error" ? "alert" : "status");

    const icon = document.createElement("span");
    icon.className = `icon-mask ${TOAST_TYPES[validType]}`;
    icon.setAttribute("aria-hidden", "true");

    const content = document.createElement("div");
    content.className = "toast-content";

    const titleElement = document.createElement("p");
    titleElement.className = "toast-title";
    titleElement.textContent = title;

    content.append(titleElement);

    if (description) {
        const descriptionElement = document.createElement("p");
        descriptionElement.className = "toast-description";
        descriptionElement.textContent = description;

        content.append(descriptionElement);
    }

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "icon-btn";
    closeButton.setAttribute("aria-label", "Cerrar notificación");

    const closeIcon = document.createElement("span");
    closeIcon.className = "icon-mask icon-sm icon-close";
    closeIcon.setAttribute("aria-hidden", "true");

    closeButton.append(closeIcon);

    const timeoutId = window.setTimeout(() => {
        toast.remove();
    }, duration);

    closeButton.addEventListener("click", () => {
        window.clearTimeout(timeoutId);
        toast.remove();
    });

    toast.append(icon, content, closeButton);
    container.append(toast);
}
