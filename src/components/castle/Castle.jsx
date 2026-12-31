import React, { useEffect, useRef, useState } from "react";
import { FaCrown } from "react-icons/fa";
import { loadInOrder } from "../shared/loadScript";
import "./castle.css";

const FILES = ["three.min.js", "bloom.js", "regalia.js", "face.js", "king.js", "ground.js", "player.js", "camera.js", "input.js", "battlefield.js", "forest.js", "walk.js"];

// Loaded once, in order, the first time the story page is opened
let library;
const loadLibrary = () => {
    library = library || loadInOrder(FILES.map((name) => `castle/${name}`))
        .then(() => window.loadCastleStone());
    return library;
};

const PROMPTS = { sit: "Sit on the throne", stand: "Stand up" };

// 3D castle behind the story page. If it cannot load, the page keeps its normal light look.
// If the graphics card gives up part-way, it starts once more in a lighter form.
// Scrolling walks the king through it; "Walk as the king" hands him to the visitor.
const Castle = ({ active }) => {
    const canvasRef = useRef(null);
    const castleRef = useRef(null);
    const playButtonRef = useRef(null);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    const [losses, setLosses] = useState(0); // times the graphics context was lost
    const [playing, setPlaying] = useState(false);
    const [prompt, setPrompt] = useState(""); // what he can do where he stands

    useEffect(() => {
        if (!active || castleRef.current || losses > 1) return;
        let cancelled = false;
        const canvas = canvasRef.current;
        const onLost = () => {
            castleRef.current?.stop();
            castleRef.current = null;
            setPlaying(false);
            setReady(false);
            setLosses((count) => count + 1); // also swaps the canvas: a lost one cannot be used again
        };
        loadLibrary()
            .then(() => {
                if (cancelled || castleRef.current) return;
                canvas.addEventListener("webglcontextlost", onLost, { once: true });
                const castle = window.startCastle(canvas, {
                    onLeave: () => setPlaying(false),
                    onPrompt: setPrompt,
                    light: losses > 0,
                });
                castleRef.current = castle;
                return castle.ready.then(() => {
                    if (castleRef.current === castle) setReady(true);
                });
            })
            .catch((error) => {
                console.warn("Castle background is off:", error);
                if (!cancelled) setFailed(true);
            });
        return () => { cancelled = true; };
    }, [active, losses]);

    // .castle-on switches the colours in castle.css
    useEffect(() => {
        if (!ready) return;
        castleRef.current.setActive(active);
        document.documentElement.classList.toggle("castle-on", active);
        return () => document.documentElement.classList.remove("castle-on");
    }, [ready, active]);

    // .castle-playing hides the story, which keeps its place for afterwards
    useEffect(() => {
        if (!ready || !playing) return;
        if (!active) {
            setPlaying(false);
            return;
        }
        const castle = castleRef.current;
        const playButton = playButtonRef;
        document.documentElement.classList.add("castle-playing");
        castle.setPlaying(true);
        return () => {
            castle.setPlaying(false);
            document.documentElement.classList.remove("castle-playing");
            setPrompt("");
            requestAnimationFrame(() => playButton.current?.focus({ preventScroll: true }));
        };
    }, [ready, active, playing]);

    const start = (event) => {
        event.currentTarget.blur(); // so that Space and Enter do not press it again
        setPlaying(true);
    };

    return (
        <>
            <canvas key={losses} ref={canvasRef} className="castle" aria-hidden="true" />
            {active && !ready && (failed || losses > 1 ? (
                // Chrome only gives 3D back to a page that has been reloaded
                <button type="button" className="castle__play" onClick={() => window.location.reload()}>
                    3D stopped. Reload to try again
                </button>
            ) : (
                <p className="castle__play castle__play--loading" role="status">
                    <FaCrown aria-hidden="true" /> Preparing the castle…
                </p>
            ))}
            {ready && active && !playing && (
                <button type="button" ref={playButtonRef} className="castle__play" onClick={start}>
                    <FaCrown aria-hidden="true" /> Walk as the king
                </button>
            )}
            {playing && (
                <div className="castle__hud">
                    <p className="castle__keys castle__keys--mouse">
                        <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</span>
                        <span><kbd>Shift</kbd> run</span>
                        <span><kbd>Mouse</kbd> look</span>
                        <span><kbd>Esc</kbd> back to the story</span>
                    </p>
                    <p className="castle__keys castle__keys--touch">Left thumb walks, push further to run. Right thumb looks.</p>
                    {prompt && (
                        <button type="button" className="castle__prompt" onClick={() => castleRef.current.sit()}>
                            <kbd>E</kbd> {PROMPTS[prompt]}
                        </button>
                    )}
                    <button type="button" className="castle__leave" onClick={() => setPlaying(false)}>Back to the story</button>
                </div>
            )}
        </>
    );
};

export default Castle;
