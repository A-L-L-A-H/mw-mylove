"use client";
export function createSceneSoundscapeController(options) {
    let audio = null;
    let gestureActivated = false;
    let muted = true;
    let currentId = null;
    const maxVolume = Math.max(0, Math.min(1, options.maxVolume ?? 0.2));
    function stop() {
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
        currentId = null;
    }
    function enterScene(id) {
        currentId = id;
        if (!gestureActivated || muted || typeof Audio === "undefined")
            return;
        const src = options.sources[id];
        if (!src)
            return;
        if (audio) {
            audio.pause();
        }
        audio = new Audio(src);
        audio.loop = true;
        audio.volume = maxVolume;
        audio.play().catch(() => {
            // Autoplay or decoding blocked cleanly
        });
    }
    return {
        activateUserGesture() {
            gestureActivated = true;
        },
        setMuted(nextMuted) {
            muted = nextMuted;
            if (muted) {
                if (audio)
                    audio.pause();
            }
            else if (currentId && gestureActivated) {
                enterScene(currentId);
            }
        },
        enterScene,
        stop,
        dispose() {
            stop();
            audio = null;
        },
        subscribe(_listener) {
            return () => { };
        },
    };
}





