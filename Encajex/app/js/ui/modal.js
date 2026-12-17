export function openModal(modalId) {
    const modal = document.getElementById(modalId);

    if (!(modal instanceof HTMLDialogElement)) {
        return false;
    }

    if (!modal.open) {
        modal.showModal();
    }

    return true;
}

export function closeModal(modalId) {
    const modal = document.getElementById(modalId);

    if (!(modal instanceof HTMLDialogElement)) {
        return false;
    }

    if (modal.open) {
        modal.close();
    }

    return true;
}

export function initModals() {
    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const openButton = event.target.closest("[data-modal-open]");
        const closeButton = event.target.closest("[data-modal-close]");

        if (openButton) {
            openModal(openButton.dataset.modalOpen);
        }

        if (closeButton) {
            closeModal(closeButton.dataset.modalClose);
        }
    });
}
