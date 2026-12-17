const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
function createSvgElement(tag, attributes = {}) {
    const element = document.createElementNS(SVG_NAMESPACE, tag);

    Object.entries(attributes).forEach(([name, value]) => {
        element.setAttribute(name, String(value));
    });

    return element;
}

export function createProjectPreview(project, objects) {
    const preview = document.createElement("div");
    preview.className = "recent-preview";

    const svg = createSvgElement("svg", {
        viewBox: "0 0 240 180",
        class: "recent-preview-svg",
        "aria-hidden": "true"
    });

    const availableWidth = 210;
    const availableHeight = 140;

    const scale = Math.min(availableWidth / project.width, availableHeight / project.depth);

    const scaledWidth = project.width * scale;
    const scaledDepth = project.depth * scale;

    const offsetX = (240 - scaledWidth) / 2;
    const offsetY = (180 - scaledDepth) / 2;

    const room = createSvgElement("rect", {
        x: offsetX,
        y: offsetY,
        width: scaledWidth,
        height: scaledDepth,
        rx: 3,
        fill: "var(--color-space)",
        stroke: "var(--color-space-border)",
        "stroke-width": 2
    });

    svg.append(room);

    objects.forEach((object) => {
        const rotation = Number.isFinite(object.rotation) ? object.rotation : 0;

        const x = offsetX + object.x * scale;
        const y = offsetY + object.y * scale;
        const width = object.width * scale;
        const height = object.depth * scale;

        const centerX = x + width / 2;
        const centerY = y + height / 2;

        const rectangle = createSvgElement("rect", {
            x,
            y,
            width,
            height,
            rx: 2,
            fill: object.color,
            stroke: "var(--color-object-border)",
            "stroke-width": 1.5,
            transform: `rotate(${rotation} ${centerX} ${centerY})`
        });

        svg.append(rectangle);
    });

    const label = document.createElement("span");

    label.className = "badge badge-primary recent-preview-label";
    label.textContent = "2D";

    preview.append(svg, label);

    return preview;
}
