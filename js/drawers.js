// Drawers: bottom sheets that slide up and show embedded content (game, presentation).
//
// Each <dialog class="media-drawer"> sets:
//   data-src           the URL to embed
//   data-frame-title   the iframe title read by screen readers
//   data-allow         iframe permissions (fullscreen, autoplay, ...)
//   data-desktop-only  (optional) only opens on desktop-sized screens
// Buttons open a drawer with data-drawer-open="<dialog id>".
// If the drawer has a [data-drawer-start] button, the embed waits for it;
// otherwise it loads as soon as the drawer opens.
document.addEventListener("DOMContentLoaded", () => {
    const desktop = window.matchMedia("(min-width: 993px)");

    document.querySelectorAll("dialog.media-drawer").forEach((drawer) => {
        if (typeof drawer.showModal !== "function") return;

        const startScreen = drawer.querySelector("[data-drawer-start-screen]");
        const startBtn = drawer.querySelector("[data-drawer-start]");
        // a drawer can hold several embeds; each can set its own data-src / data-frame-title,
        // otherwise it uses the drawer's
        const frames = drawer.querySelectorAll("[data-drawer-frame]");
        const closeBtn = drawer.querySelector("[data-drawer-close]");
        const fullscreenBtn = drawer.querySelector("[data-drawer-fullscreen]");
        const desktopOnly = drawer.hasAttribute("data-desktop-only");
        let opener = null;

        // loads every embed and returns the first (main) iframe
        function loadFrame() {
            frames.forEach((frameWrap) => {
                if (!frameWrap.querySelector("iframe")) {
                    const iframe = document.createElement("iframe");
                    iframe.src = frameWrap.dataset.src || drawer.dataset.src;
                    iframe.title = frameWrap.dataset.frameTitle || drawer.dataset.frameTitle || "";
                    iframe.allow = drawer.dataset.allow || "";
                    iframe.allowFullscreen = true;
                    iframe.loading = "lazy";
                    frameWrap.appendChild(iframe);
                }
                frameWrap.hidden = false;
            });
            if (startScreen) startScreen.hidden = true;
            if (fullscreenBtn) fullscreenBtn.hidden = false;
            return frames[0].querySelector("iframe");
        }

        document.querySelectorAll(`[data-drawer-open="${drawer.id}"]`).forEach((btn) => {
            btn.addEventListener("click", () => {
                if (desktopOnly && !desktop.matches) return;
                opener = btn;
                drawer.showModal();
                document.body.classList.add("drawer-open");
                if (!startBtn) loadFrame();
            });
        });

        if (startBtn) {
            // focus the game so keyboard input goes straight to it
            startBtn.addEventListener("click", () => loadFrame().focus());
        }

        if (fullscreenBtn) {
            fullscreenBtn.addEventListener("click", () => {
                const iframe = frames[0].querySelector("iframe");
                if (iframe && iframe.requestFullscreen) iframe.requestFullscreen();
            });
        }

        closeBtn.addEventListener("click", () => drawer.close());

        // clicking the dimmed area above the drawer closes it
        drawer.addEventListener("click", (event) => {
            if (event.target === drawer) drawer.close();
        });

        // runs for the close button, Esc, and backdrop clicks
        drawer.addEventListener("close", () => {
            frames.forEach((frameWrap) => {
                frameWrap.replaceChildren(); // unload the embed so audio/video stops
                frameWrap.hidden = true;
            });
            if (startScreen) startScreen.hidden = false;
            if (fullscreenBtn) fullscreenBtn.hidden = true;
            document.body.classList.remove("drawer-open");
            if (opener) opener.focus();
        });

        // desktop-only drawers close if the window shrinks below desktop size
        if (desktopOnly) {
            desktop.addEventListener("change", (event) => {
                if (!event.matches && drawer.open) drawer.close();
            });
        }
    });
});
