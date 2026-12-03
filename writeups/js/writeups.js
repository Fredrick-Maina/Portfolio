function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function safeUrl(url) {
    if (!url || typeof url !== "string") return "#";
    const trimmed = url.trim();
    if (/^(https?:\/\/)/i.test(trimmed)) return trimmed;
    if (!trimmed.startsWith("//") && !/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
    return "#";
}

fetch("writeups.json")
    .then(response => response.json())
    .then(data => {
        const container = document.getElementById("writeups");
        if (!container || !Array.isArray(data)) return;

        container.innerHTML = data.map(item => {
            // Paths in writeups.json are relative to the site root, this page lives in /writeups/
            const rawHref = item.isExternal ? item.path : String(item.path || "").replace(/^writeups\//, "");
            const href = escapeHtml(safeUrl(rawHref));
            const meta = item.isExternal ? "External (WordPress)" : (item.date || "");

            return `
                <div class="writeup-card">
                    <h2>${escapeHtml(item.title)}</h2>
                    <p>${escapeHtml(item.id)} | ${escapeHtml(meta)}</p>
                    <a href="${href}"${item.isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>
                        ACCESS FILE
                    </a>
                </div>
            `;
        }).join("");
    });
