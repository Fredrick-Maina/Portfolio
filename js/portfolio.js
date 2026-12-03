// portfolio.js - Powers the visual sections, dynamic archives, and modal viewer

document.addEventListener("DOMContentLoaded", () => {
    initHeroTypewriter();
    initMobileNav();
    initScrollSpy();
    initCopyButtons();
    initModal();
    loadPortfolioData();
});

function initHeroTypewriter() {
    const el = document.getElementById("hero-typed-role");
    if (!el) return;

    const roles = [
        "Ethical Hacker",
        "Computer Science",
        "Penetration Tester",
        "Red Teaming",
        "Security Analyst",
        "Cybersecurity Enthusiast",
        "Continuous Learner"
    ];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = roles[0];
        return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;

    const step = () => {
        const current = roles[roleIndex];

        if (isDeleting) {
            charIndex = Math.max(0, charIndex - 1);
            el.textContent = current.slice(0, charIndex);

            if (charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                setTimeout(step, 300);
            } else {
                setTimeout(step, 42);
            }
        } else {
            charIndex = Math.min(current.length, charIndex + 1);
            el.textContent = current.slice(0, charIndex);

            if (charIndex === current.length) {
                isDeleting = true;
                setTimeout(step, 1700);
            } else {
                setTimeout(step, 70);
            }
        }
    };

    setTimeout(step, 1400);
}

function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const menu = document.getElementById("nav-menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", () => {
        const isOpen = menu.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
    });

    menu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            menu.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
        });
    });
}

function initScrollSpy() {
    const links = Array.from(document.querySelectorAll(".nav-link[href^='#']"));
    const sections = links
        .map(link => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = "#" + entry.target.id;
                links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === id));
            });
        },
        { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach(sec => observer.observe(sec));
}

function initCopyButtons() {
    document.querySelectorAll(".copy-btn[data-copy]").forEach(btn => {
        btn.addEventListener("click", async () => {
            const text = btn.dataset.copy;
            try {
                await navigator.clipboard.writeText(text);
                const prev = btn.textContent;
                btn.textContent = "Copied!";
                setTimeout(() => { btn.textContent = prev; }, 1600);
            } catch (e) {
                console.error("Clipboard copy failed:", e);
            }
        });
    });
}

/* ========== Markdown Modal ========== */
let modalBackdrop, modalTitle, modalBody, modalClose;

function initModal() {
    modalBackdrop = document.getElementById("report-modal");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalClose = document.getElementById("modal-close");

    if (!modalBackdrop || !modalClose) return;

    modalClose.addEventListener("click", closeReportModal);
    modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeReportModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modalBackdrop.hidden) closeReportModal();
    });
}

function closeReportModal() {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

async function openVulnModal(filename) {
    if (!modalBackdrop || !modalBody || !modalTitle) return;

    const cleanName = filename.replace(/\.md$/i, "").replace(/-/g, " ");
    modalTitle.textContent = cleanName;
    modalBody.innerHTML = `<div class="loading-placeholder">Decrypting advisory ${escapeHtml(filename)}...</div>`;
    modalBackdrop.hidden = false;
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    try {
        const response = await fetch(`VULNERABILITIES/${encodeURIComponent(filename)}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const mdText = await response.text();
        modalBody.innerHTML = renderMarkdown(mdText);
        modalBody.scrollTop = 0;
    } catch (e) {
        modalBody.innerHTML = `<p class="error">Failed to load report: ${escapeHtml(e.message)}</p>`;
    }
}

/* ========== Load All Dynamic Portfolio Sections ========== */
async function loadPortfolioData() {
    const [skills, techstack, repos, vulns, writeups, reports, certs] = await Promise.all([
        fetchSkills(),
        fetchTechStack(),
        fetchGitHubRepos(),
        fetchVulnerabilities(),
        fetchWriteups(),
        fetchReports(),
        fetchCerts()
    ]);

    renderAboutStats({ vulns, writeups, reports, certs });
    renderSkills(skills);
    renderTechStack(techstack);
    renderProjects(repos);
    initResearchArchive({ projects: repos, vulns, writeups, reports, certs });
}

function renderAboutStats({ vulns, writeups, reports, certs }) {
    const setStat = (id, count) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(count);
    };
    setStat("stat-certs", certs.length);
    setStat("stat-vulns", vulns.length);
    setStat("stat-writeups", writeups.length);
    setStat("stat-reports", reports.length);
}

function renderSkills(skills) {
    const container = document.getElementById("skills-list");
    if (!container) return;

    if (!Array.isArray(skills) || skills.length === 0) {
        container.innerHTML = `<div class="loading-placeholder">No skills data found.</div>`;
        return;
    }

    container.innerHTML = skills.map(skill => {
        const filledCount = (skill.stars || "").split("★").length - 1;
        const pct = Math.min(100, Math.max(20, filledCount * 20));
        return `
            <div class="skill-row">
                <div class="skill-meta">
                    <span class="skill-name">${escapeHtml(skill.name)}</span>
                    <span class="skill-stars" aria-label="${filledCount} out of 5 stars">${escapeHtml(skill.stars)}</span>
                </div>
                <div class="skill-track" aria-hidden="true">
                    <div class="skill-fill" style="width: ${pct}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

function renderTechStack(techstack) {
    const container = document.getElementById("techstack-list");
    if (!container) return;

    if (!techstack || typeof techstack !== "object") {
        container.innerHTML = `<div class="loading-placeholder">No tech stack data found.</div>`;
        return;
    }

    container.innerHTML = Object.entries(techstack).map(([category, itemsStr]) => {
        const items = String(itemsStr).split(",").map(s => s.trim()).filter(Boolean);
        return `
            <div class="tech-group">
                <div class="tech-cat">${escapeHtml(category)}</div>
                <div class="tech-chips">
                    ${items.map(item => `<span class="tech-chip">${escapeHtml(item)}</span>`).join("")}
                </div>
            </div>
        `;
    }).join("");
}

function renderProjects(repos) {
    const container = document.getElementById("projects-grid");
    const toggleBtn = document.getElementById("toggle-projects-btn");
    if (!container) return;

    if (!Array.isArray(repos) || repos.length === 0) {
        container.innerHTML = `<div class="loading-placeholder">No repositories available at the moment.</div>`;
        return;
    }

    let showAll = false;

    const draw = () => {
        const visible = showAll ? repos : repos.slice(0, 6);
        container.innerHTML = visible.map(repo => `
            <article class="card project-card">
                <div class="project-top">
                    <span class="project-lang">${escapeHtml(repo.language || "Code")}</span>
                    <span class="project-stars">&#9733; ${Number(repo.stargazers_count || 0)}</span>
                </div>
                <h3 class="project-name">${escapeHtml(repo.name)}</h3>
                <p class="project-desc">${escapeHtml(repo.description || "Security & engineering project repository.")}</p>
                <a href="${escapeHtml(safeUrl(repo.html_url))}" target="_blank" rel="noopener noreferrer" class="project-link">
                    View Repository &#8599;
                </a>
            </article>
        `).join("");

        if (toggleBtn) {
            toggleBtn.hidden = repos.length <= 6;
            toggleBtn.textContent = showAll ? "Show Top 6" : `Show All (${repos.length})`;
        }
    };

    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            showAll = !showAll;
            draw();
        });
    }

    draw();
}

function initResearchArchive(data) {
    const setCount = (id, n) => {
        const el = document.getElementById(id);
        if (el) el.textContent = `(${n})`;
    };
    setCount("count-projects", data.projects.length);
    setCount("count-vulns", data.vulns.length);
    setCount("count-writeups", data.writeups.length);
    setCount("count-reports", data.reports.length);
    setCount("count-certs", data.certs.length);

    const tabs = document.querySelectorAll(".tab-btn[data-tab]");
    const container = document.getElementById("research-content");
    if (!container) return;

    const renderTab = (tabName) => {
        if (tabName === "projects") {
            if (!data.projects.length) {
                container.innerHTML = `<div class="loading-placeholder">No projects found.</div>`;
                return;
            }
            container.innerHTML = data.projects.map(repo => {
                const lang = repo.language || "Code";
                const stars = Number(repo.stargazers_count || 0);
                const desc = repo.description || "Security & engineering project repository.";
                return `
                    <article class="card archive-card">
                        <div>
                            <div class="archive-meta">${escapeHtml(lang)} &middot; &#9733; ${stars}</div>
                            <h3 class="archive-title">${escapeHtml(repo.name)}</h3>
                            <p class="archive-sub">${escapeHtml(desc)}</p>
                        </div>
                        <div class="archive-actions">
                            <a href="${escapeHtml(safeUrl(repo.html_url))}" target="_blank" rel="noopener noreferrer" class="archive-btn">View Repository &#8599;</a>
                        </div>
                    </article>
                `;
            }).join("");
            return;
        }

        if (tabName === "vulns") {
            if (!data.vulns.length) {
                container.innerHTML = `<div class="loading-placeholder">No vulnerability reports found.</div>`;
                return;
            }
            container.innerHTML = data.vulns.map((file, i) => {
                const title = file.replace(/\.md$/i, "").replace(/-/g, " ");
                return `
                    <article class="card archive-card">
                        <div>
                            <div class="archive-meta">ADVISORY #${String(i + 1).padStart(2, "0")}</div>
                            <h3 class="archive-title">${escapeHtml(title)}</h3>
                            <p class="archive-sub">${escapeHtml(file)}</p>
                        </div>
                        <div class="archive-actions">
                            <button type="button" class="archive-btn" data-open-vuln="${escapeHtml(file)}">Read Advisory</button>
                        </div>
                    </article>
                `;
            }).join("");
            return;
        }

        if (tabName === "writeups") {
            if (!data.writeups.length) {
                container.innerHTML = `<div class="loading-placeholder">No CTF writeups found.</div>`;
                return;
            }
            container.innerHTML = data.writeups.map(w => {
                const meta = w.isExternal ? "External (WordPress)" : (w.date || "Local Walkthrough");
                return `
                    <article class="card archive-card">
                        <div>
                            <div class="archive-meta">${escapeHtml(meta)}</div>
                            <h3 class="archive-title">${escapeHtml(w.title)}</h3>
                            <p class="archive-sub">${escapeHtml(w.id)}</p>
                        </div>
                        <div class="archive-actions">
                            <a href="${escapeHtml(safeUrl(w.path))}" target="_blank" rel="noopener noreferrer" class="archive-btn">Open Writeup &#8599;</a>
                        </div>
                    </article>
                `;
            }).join("");
            return;
        }

        if (tabName === "reports") {
            renderDocCards(container, data.reports, "PENTEST REPORT", "View PDF");
            return;
        }

        if (tabName === "certs") {
            renderDocCards(container, data.certs, "CERTIFICATION", "View Cert");
        }
    };

    tabs.forEach(btn => {
        btn.addEventListener("click", () => {
            tabs.forEach(b => {
                b.classList.remove("active");
                b.setAttribute("aria-selected", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-selected", "true");
            renderTab(btn.dataset.tab);
        });
    });

    container.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-open-vuln]");
        if (btn) openVulnModal(btn.dataset.openVuln);
    });

    renderTab("projects");
}

function renderDocCards(container, docs, label, viewLabel) {
    if (!docs || !docs.length) {
        container.innerHTML = `<div class="loading-placeholder">No documents found.</div>`;
        return;
    }

    container.innerHTML = docs.map((doc, i) => {
        const displayName = doc.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        return `
            <article class="card archive-card">
                <div>
                    <div class="archive-meta">${escapeHtml(label)} #${String(i + 1).padStart(2, "0")}</div>
                    <h3 class="archive-title">${escapeHtml(displayName)}</h3>
                </div>
                <div class="archive-actions">
                    <a href="${escapeHtml(safeUrl(doc.view_url))}" target="_blank" rel="noopener noreferrer" class="archive-btn">${escapeHtml(viewLabel)} &#8599;</a>
                    <a href="${escapeHtml(safeUrl(doc.download_url))}" download class="archive-btn archive-btn-muted">Download</a>
                </div>
            </article>
        `;
    }).join("");
}
