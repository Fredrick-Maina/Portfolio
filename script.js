document.addEventListener("DOMContentLoaded", () => {
    // Live Clock Update in Terminal Header
    function updateClock() {
        const clockEl = document.getElementById("live-clock");
        if (clockEl) clockEl.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }
    setInterval(updateClock, 1000);
    updateClock();

    function ensureReady(callback) {
        if (typeof typeText === "function" && typeof createInput === "function") {
            callback();
        } else {
            setTimeout(() => ensureReady(callback), 100);
        }
    }

    async function getRandomCyberFact() {
        try {
            const facts = await fetchCyberFacts();
            if (Array.isArray(facts) && facts.length > 0) {
                return facts[Math.floor(Math.random() * facts.length)];
            }
        } catch (e) {
            console.error("Failed to load local cyber facts:", e);
        }
        return "Over 90% of cyber attacks and data breaches start with a phishing email targeting an individual.";
    }

    const screen = document.getElementById("terminal-screen");
    let seenBefore = false;
    try { seenBefore = localStorage.getItem("boot_seen") === "1"; } catch (e) {}
    if (seenBefore || window.matchMedia("(prefers-reduced-motion: reduce)").matches) bootSkipped = true;

    function skipBoot() { bootSkipped = true; }
    const skipEvents = ["keydown", "pointerdown"];
    if (!bootSkipped) skipEvents.forEach(ev => document.addEventListener(ev, skipBoot, { once: true }));

    function bootSequence() {
        ensureReady(async () => {
            if (screen) screen.setAttribute("aria-busy", "true");
            const fact = await getRandomCyberFact();

            // Also populate the About section intel banner
            const factBannerEl = document.getElementById("cyber-fact-text");
            if (factBannerEl) factBannerEl.textContent = fact;

            if (!bootSkipped) print(`<span class="boot-hint">Press any key or tap to skip...</span>`);

            typeText(`> system.boot()`, () => {
                pause(() => {
                    typeText(`> initializing core_modules...`, () => {
                        print(`<span class="boot-bar-wrap"><span class="boot-bar"><span class="boot-bar-fill" id="boot-progress-fill"></span></span> <span id="boot-progress-pct">0%</span></span>`);
                        const fill = document.getElementById("boot-progress-fill");
                        const pct = document.getElementById("boot-progress-pct");

                        const completeBar = () => {
                            if (fill) fill.style.width = "100%";
                            if (pct) pct.textContent = "100%";
                        };

                        if (bootSkipped) {
                            completeBar();
                        } else {
                            requestAnimationFrame(() => {
                                if (fill) fill.style.width = "100%";
                            });
                            setTimeout(() => { if (pct) pct.textContent = "100%"; }, 320);
                        }

                        pause(() => {
                            print(`&gt; identity: <span class="accent">CS @ DeKUT</span>`);
                            print(`&gt; target_lock: <span class="accent">[cyber_sec, pentest, python]</span>`);
                            print(`&gt; neural_link: <span class="accent">online</span>`);
                            print(`&gt; establishing secure connection...`);
                            print("");
                            print(`<span class="accent">[ INTEL ]</span> ${escapeHtml(fact)}`);
                            print("");
                            window.finalizeBoot("Guest");
                        }, 420);
                    }, 18);
                }, 220);
            }, 18);
        });
    }

    window.finalizeBoot = (userName) => {
        print(`Welcome, <span class="accent">${escapeHtml(userName)}</span>. Type <button type="button" class="cmd-link" data-cmd="help">help</button> or click a command below to explore.`);
        document.querySelectorAll(".boot-hint").forEach(el => el.parentElement.remove());
        skipEvents.forEach(ev => document.removeEventListener(ev, skipBoot));
        try { localStorage.setItem("boot_seen", "1"); } catch (e) {}
        if (screen) screen.setAttribute("aria-busy", "false");
        createInput();
    };

    setTimeout(bootSequence, bootSkipped ? 0 : 250);
});
