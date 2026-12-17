import { preview } from "../ui/preview.js";
import { getTemplates, getTemplateById } from "./templates.js";
import { showToast } from "../ui/toast.js";

function getProjectFields() {
    return {
        form: document.getElementById("new-project-form"),
        name: document.getElementById("new-project-name"),
        template: document.getElementById("new-project-template"),
        width: document.getElementById("new-project-width"),
        depth: document.getElementById("new-project-depth")
    };
}

function populateTemplateSelector() {
    const { template: selector } = getProjectFields();

    if (!selector) {
        return;
    }

    const templates = getTemplates();

    const fragment = document.createDocumentFragment();

    const customOption = document.createElement("option");

    customOption.value = "custom";
    customOption.textContent = "Personalizado";

    fragment.append(customOption);

    templates.forEach((template) => {
        if (template.id === "custom") {
            return;
        }

        const option = document.createElement("option");

        option.value = template.id;
        option.textContent = template.name;

        fragment.append(option);
    });

    selector.replaceChildren(fragment);
}

function refresh() {
    const { width, depth } = getProjectFields();
    preview(document.querySelector("#new-project-preview"), +width.value, +depth.value);
}
function applyTemplate(templateId) {
    const fields = getProjectFields();
    const template = getTemplateById(templateId);

    if (!fields.form) {
        return;
    }

    if (!template || templateId === "custom") {
        fields.template.value = "custom";
        fields.width.value = "";
        fields.depth.value = "";
        refresh();

        return;
    }

    fields.template.value = template.id;
    fields.width.value = template.width ?? "";
    fields.depth.value = template.depth ?? "";
    refresh();
}

export function prepareNewProject(templateId = null) {
    const fields = getProjectFields();

    if (!fields.form) {
        return;
    }

    fields.form.reset();

    applyTemplate(templateId);

    const template = getTemplateById(templateId);

    if (template && template.id !== "custom") {
        fields.name.value = template.name;
    }
}

export function initProjectForms(makeProject) {
    const fields = getProjectFields();

    if (!fields.form) {
        return;
    }

    populateTemplateSelector();
    fields.form.oninput = refresh;

    fields.template.addEventListener("change", () => {
        applyTemplate(fields.template.value);
    });

    fields.form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!fields.name.value.trim()) {
            showToast({
                title: "Introduce un nombre",
                type: "warning"
            });

            fields.name.focus();

            return;
        }

        makeProject({
            name: fields.name.value.trim(),
            width: +fields.width.value,
            depth: +fields.depth.value
        });
    });
}
