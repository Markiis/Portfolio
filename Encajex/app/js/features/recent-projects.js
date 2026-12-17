import { createIcon } from "../ui/icon.js";
import { createProjectPreview } from "../ui/thumbnail.js";
const RECENT_PROJECT_LIMIT = 4;

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric"
});

function isPositiveNumber(value) {
    return Number.isFinite(value) && value > 0;
}

function isValidProject(project) {
    return (
        project &&
        typeof project.id === "string" &&
        typeof project.name === "string" &&
        isPositiveNumber(project.width) &&
        isPositiveNumber(project.depth)
    );
}

function isValidObject(object) {
    return (
        object &&
        Number.isFinite(object.x) &&
        Number.isFinite(object.y) &&
        isPositiveNumber(object.width) &&
        isPositiveNumber(object.depth)
    );
}

function getProjectObjects(project) {
    return Array.isArray(project.objects) ? project.objects.filter(isValidObject) : [];
}

function getModifiedTimestamp(project) {
    const timestamp = new Date(project.updatedAt || project.createdAt || 0).getTime();

    return Number.isFinite(timestamp) ? timestamp : 0;
}

function formatDate(project) {
    const timestamp = getModifiedTimestamp(project);

    return timestamp ? dateFormatter.format(timestamp) : "Sin fecha";
}

function createMetaItem(iconName, text) {
    const item = document.createElement("span");

    item.className = "recent-card-meta-item";

    item.append(createIcon(iconName), document.createTextNode(text));

    return item;
}

function createProjectContent(project, heading) {
    const content = document.createElement("div");
    content.className = "recent-card-content";

    const title = document.createElement(heading);
    title.className = "recent-card-title";
    title.textContent = project.name;
    title.title = project.name;

    const dimensions = document.createElement("p");
    dimensions.className = "recent-card-dimensions";

    dimensions.append(
        createIcon("ruler"),
        document.createTextNode(`${project.width} × ${project.depth} cm`)
    );

    const objects = getProjectObjects(project);

    const objectText = objects.length === 1 ? "1 objeto" : `${objects.length} objetos`;

    const meta = document.createElement("div");
    meta.className = "recent-card-meta";

    meta.append(createMetaItem("box", objectText), createMetaItem("clock", formatDate(project)));

    const action = document.createElement("span");
    action.className = "recent-card-link";

    action.append(document.createTextNode("Abrir proyecto"), createIcon("arrow-right"));

    content.append(title, dimensions, meta, action);

    return content;
}

export function createProjectCard(project, heading = "h3") {
    const card = document.createElement("a");

    card.className = "recent-card";
    card.href = `#editor?proyecto=${encodeURIComponent(project.id)}`;

    card.append(
        createProjectPreview(project, getProjectObjects(project)),
        createProjectContent(project, heading)
    );

    return card;
}

export function renderRecentProjects(projects = []) {
    const grid = document.getElementById("recent-grid");
    const empty = document.getElementById("recent-empty");

    if (!grid || !empty) {
        return;
    }

    const recentProjects = Array.isArray(projects)
        ? projects
              .filter(isValidProject)
              .sort((a, b) => getModifiedTimestamp(b) - getModifiedTimestamp(a))
              .slice(0, RECENT_PROJECT_LIMIT)
        : [];

    grid.replaceChildren();

    const hasProjects = recentProjects.length > 0;

    empty.hidden = hasProjects;
    grid.hidden = !hasProjects;

    if (!hasProjects) {
        return;
    }

    const fragment = document.createDocumentFragment();

    recentProjects.forEach((project) => {
        fragment.append(createProjectCard(project));
    });

    grid.append(fragment);
}
