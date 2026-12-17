export function createIcon(name, size = "icon-sm") {
    const icon = document.createElement("span");

    icon.className = `icon-mask icon-${name} ${size}`;
    icon.setAttribute("aria-hidden", "true");

    return icon;
}
