// Game drawer: opens a bottom sheet that covers the screen and loads the game
// only after the player presses "Start Game". Desktop only.
document.addEventListener("DOMContentLoaded", () => {
    const drawer = document.getElementById("game-drawer");
    if (!drawer || typeof drawer.showModal !== "function") return;

    const gameUrl = drawer.dataset.gameUrl;
    const startScreen = drawer.querySelector("[data-game-start-screen]");
    const frameWrap = drawer.querySelector("[data-game-frame]");
    const startBtn = drawer.querySelector("[data-game-start]");
    const closeBtn = drawer.querySelector("[data-game-close]");
    const fullscreenBtn = drawer.querySelector("[data-game-fullscreen]");
    const desktop = window.matchMedia("(min-width: 993px)");
    let opener = null;

    // open from any "play" button
    document.querySelectorAll("[data-game-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (!desktop.matches) return;
            opener = btn;
            drawer.showModal();
            document.body.classList.add("drawer-open");
        });
    });

    // only load the game when the player asks for it
    startBtn.addEventListener("click", () => {
        const iframe = document.createElement("iframe");
        iframe.src = gameUrl;
        iframe.title = "Kindred's Respite, playable game";
        iframe.allow = "fullscreen; autoplay; gamepad; pointer-lock";
        iframe.allowFullscreen = true;
        frameWrap.appendChild(iframe);

        startScreen.hidden = true;
        frameWrap.hidden = false;
        fullscreenBtn.hidden = false;
        iframe.focus(); // so keyboard input goes straight to the game
    });

    fullscreenBtn.addEventListener("click", () => {
        const iframe = frameWrap.querySelector("iframe");
        if (iframe && iframe.requestFullscreen) iframe.requestFullscreen();
    });

    closeBtn.addEventListener("click", () => drawer.close());

    // clicking the dimmed area above the drawer closes it
    drawer.addEventListener("click", (event) => {
        if (event.target === drawer) drawer.close();
    });

    // runs for the close button, Esc, and backdrop clicks
    drawer.addEventListener("close", () => {
        frameWrap.replaceChildren(); // unload the game so audio stops
        frameWrap.hidden = true;
        startScreen.hidden = false;
        fullscreenBtn.hidden = true;
        document.body.classList.remove("drawer-open");
        if (opener) opener.focus();
    });

    // if the window shrinks below desktop size, close the game
    desktop.addEventListener("change", (event) => {
        if (!event.matches && drawer.open) drawer.close();
    });
});
