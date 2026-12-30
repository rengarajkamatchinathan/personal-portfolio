import React, { useCallback, useEffect, useRef, useState } from "react";
import { loadInOrder } from "../shared/loadScript";
import { HiOutlineArrowSmDown, HiOutlineArrowSmUp, HiOutlineGlobeAlt } from "react-icons/hi";
import createGlobe, { GLOBE_RADIUS } from "./globe";
import "./incursion.css";

const FOLDER = `${process.env.PUBLIC_URL}/incursion`;
const RETURN_TIME = 2.4; // seconds the planet takes to glide back to its corner
const START_DELAY = 1500; // ms the corner planet waits, so the page's opening animation runs smoothly
const SCROLL_PAUSE = 150; // ms after the last scroll before it turns again

const prefersCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ramp = (from, to, x) => Math.min(1, Math.max(0, (x - from) / (to - from)));
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
const mix = (a, b, k) => a + (b - a) * k;

// The small planet in the corner. Its ring shows how far down the page you are, and its menu goes to
// the top or bottom, or plays the easter egg: a full-screen scene. Nothing 3D is loaded until someone
// reaches for that option.
const Incursion = ({ hidden }) => {
    const [status, setStatus] = useState("idle"); // idle, loading, open, leaving or failed
    const [finished, setFinished] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const progressRef = useRef(null);
    const globeRef = useRef(null);
    const globeCanvasRef = useRef(null);
    const stageRef = useRef(null);
    const sceneRef = useRef(null);
    const lineRef = useRef(null);
    const castleRef = useRef(null);
    const closeRef = useRef(null);
    const worldRef = useRef(null);
    const warmingRef = useRef(null);
    const reachingRef = useRef(false);
    const timeRef = useRef(0);
    const turnRef = useRef(0);
    const statusRef = useRef(status);
    statusRef.current = status;

    // Preparing the scene takes a moment, so it starts on hover, before the click
    const warm = useCallback(() => {
        if (!warmingRef.current) {
            warmingRef.current = (async () => {
                await loadInOrder(["castle/three.min.js", "castle/bloom.js", "incursion/scene.js"]);
                const world = window.makeIncursion(sceneRef.current, FOLDER);
                await world.ready();
                worldRef.current = world;
            })();
            warmingRef.current.catch(() => { warmingRef.current = null; });
        }
        return warmingRef.current;
    }, []);

    const reach = () => { reachingRef.current = true; };
    const prepare = () => { warm().catch(() => {}); }; // a click reports the problem

    const scrollTo = (top) => {
        setMenuOpen(false);
        globeRef.current.focus({ preventScroll: true });
        window.scrollTo({ top });
    };

    const open = async () => {
        if (status === "loading" || status === "open" || status === "leaving") return;
        setMenuOpen(false);
        globeRef.current.focus({ preventScroll: true });
        setStatus("loading");
        try {
            await warm();
        } catch (error) {
            console.warn("The planet scene could not start:", error);
            setStatus((now) => (now === "loading" ? "failed" : now));
            return;
        }
        // The visitor may have gone to another page while it loaded
        setStatus((now) => (now === "loading" ? "open" : now));
    };

    const isFormed = () => timeRef.current >= worldRef.current.T.whole; // the new planet is whole

    // Once the new planet exists, it goes back to the corner by itself
    const close = useCallback(() => {
        setStatus(isFormed() && !prefersCalm() ? "leaving" : "idle");
        if (globeRef.current) globeRef.current.focus({ preventScroll: true });
        reachingRef.current = false;
    }, []);

    const goToCastle = () => {
        setStatus("idle");
        window.location.hash = "#/story";
    };

    const replay = () => {
        timeRef.current = 0;
        worldRef.current.still();
        setFinished(false);
        closeRef.current.focus({ preventScroll: true });
    };

    useEffect(() => {
        if (hidden) {
            setMenuOpen(false);
            setStatus("idle");
            reachingRef.current = false;
        }
    }, [hidden]);

    useEffect(() => {
        if (status !== "failed") return;
        const timer = setTimeout(() => setStatus("idle"), 4000);
        return () => clearTimeout(timer);
    }, [status]);

    // The gold ring fills as the page is scrolled
    useEffect(() => {
        if (hidden) return;
        const update = () => {
            const length = document.documentElement.scrollHeight - window.innerHeight;
            const share = length > 0 ? ramp(0, length, window.scrollY) : 0;
            progressRef.current.style.strokeDashoffset = 1 - share;
            progressRef.current.style.opacity = ramp(0, 0.01, share); // no stray dot at the top
        };
        update();
        const observer = new ResizeObserver(update); // the page grows as its pictures load
        observer.observe(document.body);
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [hidden]);

    // The menu closes on Escape, or when the visitor turns to something else
    useEffect(() => {
        if (!menuOpen) return;
        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;
            setMenuOpen(false);
            globeRef.current.focus({ preventScroll: true });
        };
        const onLeave = ({ target }) => {
            if (!menuRef.current.contains(target) && !globeRef.current.contains(target)) setMenuOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        document.addEventListener("pointerdown", onLeave);
        document.addEventListener("focusin", onLeave);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("pointerdown", onLeave);
            document.removeEventListener("focusin", onLeave);
        };
    }, [menuOpen]);

    // The corner planet
    useEffect(() => {
        if (hidden) return;
        let frame;
        let stopped = false;
        let scrolledAt = -Infinity;
        const onScroll = () => { scrolledAt = performance.now(); };
        window.addEventListener("scroll", onScroll, { passive: true });
        createGlobe(globeCanvasRef.current, `${FOLDER}/globe.webp`).then((draw) => {
            if (stopped) return;
            draw(0, 0, 0);
            if (prefersCalm()) return;
            let last = performance.now() + START_DELAY;
            let glow = 0;
            const tick = (now) => {
                frame = requestAnimationFrame(tick);
                const lively = reachingRef.current || statusRef.current === "loading";
                // At its resting speed the planet moves under a pixel per frame even at 15 frames a second
                const gap = lively || glow > 0.01 ? 30 : 64;
                if (now - last < gap || statusRef.current === "open") return;
                if (!lively && now - scrolledAt < SCROLL_PAUSE) return; // scrolling comes first
                const step = Math.min(0.1, (now - last) / 1000);
                last = now;
                glow += ((lively ? 1 : 0) - glow) * Math.min(1, step * 7);
                turnRef.current += step * (0.045 + glow * 0.09);
                draw(now / 1000, turnRef.current, glow);
            };
            frame = requestAnimationFrame(tick);
        }).catch(() => {}); // without its picture the button is empty but still works
        return () => {
            stopped = true;
            window.removeEventListener("scroll", onScroll);
            cancelAnimationFrame(frame);
        };
    }, [hidden]);

    // The scene itself
    useEffect(() => {
        if (status !== "open") return;
        const world = worldRef.current;
        const stage = stageRef.current;
        const root = document.documentElement;
        const calm = prefersCalm();
        const { end } = world.T;
        let frame;
        let last = performance.now();
        let fade = calm ? 1 : 0;
        let slow = 0;
        let count = 0;
        let done = false;

        timeRef.current = calm ? end : 0; // with reduced motion, only the finished planet is shown
        setFinished(false);
        world.still();
        world.size();
        root.classList.add("incursion-open");
        closeRef.current.focus({ preventScroll: true });

        const tick = (now) => {
            const step = Math.min(0.05, (now - last) / 1000);
            last = now;
            if (!calm) timeRef.current += step;
            const time = timeRef.current;

            slow += step;
            if (++count === 12) {
                if (slow / 12 > 0.025) world.ease(); // fewer pixels on slower machines
                slow = 0;
                count = 0;
            }

            fade = Math.min(1, fade + step * 1.6);
            stage.style.opacity = fade;
            world.draw(time, step);
            lineRef.current.style.opacity = calm ? 1 : ramp(end - 0.8, end + 0.4, time);

            const light = world.castle();
            const showLight = time > end - 0.4 && light.show > 0.15;
            castleRef.current.style.display = showLight ? "block" : "none";
            if (showLight) castleRef.current.style.transform = `translate(${light.x}px, ${light.y}px)`;

            const over = time >= end && !calm;
            if (over !== done) {
                done = over;
                setFinished(over);
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                close();
            } else if (event.key === "Tab") {
                const buttons = [...stage.querySelectorAll("button")].filter((button) => button.offsetParent);
                const next = buttons.indexOf(document.activeElement) + (event.shiftKey ? -1 : 1);
                event.preventDefault();
                buttons[(next + buttons.length) % buttons.length].focus();
            } else if (isFormed() && /^Arrow(Left|Right)$/.test(event.key)) {
                world.drag(event.key === "ArrowLeft" ? -0.12 : 0.12, 0);
            }
        };
        const onResize = () => world.size();
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("resize", onResize);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("resize", onResize);
            root.classList.remove("incursion-open");
            stage.style.opacity = 0;
        };
    }, [status, close]);

    // Closing: the page fades back in around the planet, which shrinks and glides to its corner
    useEffect(() => {
        if (status !== "leaving") return;
        const world = worldRef.current;
        const stage = stageRef.current;
        const scene = sceneRef.current;
        const globe = globeRef.current;
        const box = globe.getBoundingClientRect();
        const target = { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width * GLOBE_RADIUS };
        let last = performance.now();
        let passed = 0;
        let frame;

        const place = () => {
            const move = ease(ramp(0.3, RETURN_TIME, passed));
            world.face(move); // arrives showing the same side as the corner planet
            world.draw(timeRef.current, 0);
            const disc = world.disc();
            const size = (target.r / disc.r) ** move;
            const x = mix(disc.x, target.x, move);
            const y = mix(disc.y, target.y, move);
            const edge = disc.r * 0.985;
            const mask = `radial-gradient(circle at ${disc.x}px ${disc.y}px, #000 ${edge}px, rgba(0, 0, 0, ${1 - ramp(0, 0.8, passed)}) ${edge + 1.5 / size}px)`;
            scene.style.webkitMaskImage = mask;
            scene.style.maskImage = mask;
            scene.style.transform = `translate(${x - disc.x * size}px, ${y - disc.y * size}px) scale(${size})`;
        };

        const tick = (now) => {
            passed += Math.min(0.05, (now - last) / 1000);
            last = now;
            if (passed < RETURN_TIME) {
                place();
            } else { // landed: hand over to the small planet
                if (globe.style.opacity === "0") {
                    turnRef.current = 0;
                    globe.style.opacity = "";
                }
                stage.style.opacity = 1 - ramp(RETURN_TIME + 0.1, RETURN_TIME + 0.5, passed);
                if (passed > RETURN_TIME + 0.5) {
                    setStatus("idle");
                    return;
                }
            }
            frame = requestAnimationFrame(tick);
        };

        globe.style.opacity = "0";
        stage.style.opacity = 1;
        place();
        frame = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(frame);
            globe.style.opacity = "";
            stage.style.opacity = 0;
            scene.style.webkitMaskImage = "";
            scene.style.maskImage = "";
            scene.style.transform = "";
        };
    }, [status]);

    // Turning the finished planet by hand
    const dragRef = useRef(null);
    const startDrag = (event) => {
        dragRef.current = [event.clientX, event.clientY];
        event.currentTarget.setPointerCapture(event.pointerId);
    };
    const drag = (event) => {
        if (!dragRef.current || !isFormed()) return;
        const [x, y] = dragRef.current;
        worldRef.current.drag((event.clientX - x) * 0.006, (event.clientY - y) * 0.006);
        dragRef.current = [event.clientX, event.clientY];
    };
    const stopDrag = () => { dragRef.current = null; };

    return (
        <>
            {!hidden && (
                <button
                    type="button"
                    ref={globeRef}
                    className={`incursion__globe${status === "loading" ? " incursion__globe--loading" : ""}`}
                    aria-label="Quick menu"
                    aria-expanded={menuOpen}
                    aria-controls="incursion-menu"
                    onPointerEnter={reach}
                    onFocus={reach}
                    onPointerLeave={() => { reachingRef.current = false; }}
                    onBlur={() => { reachingRef.current = false; }}
                    onClick={() => setMenuOpen((now) => !now && status !== "loading")}
                >
                    <canvas ref={globeCanvasRef} />
                    <svg className="incursion__ring" viewBox="0 0 100 100" aria-hidden="true">
                        <circle cx="50" cy="50" r="46" />
                        <circle ref={progressRef} className="incursion__progress" cx="50" cy="50" r="46" pathLength="1" />
                    </svg>
                </button>
            )}
            {!hidden && (
                <div ref={menuRef} id="incursion-menu" className={`incursion__menu${menuOpen ? " incursion__menu--open" : ""}`}>
                    <div className="incursion__move">
                        <button type="button" aria-label="Go to the top of the page" onClick={() => scrollTo(0)}>
                            <HiOutlineArrowSmUp aria-hidden="true" /> Top
                        </button>
                        <button type="button" aria-label="Go to the bottom of the page" onClick={() => scrollTo(document.documentElement.scrollHeight)}>
                            <HiOutlineArrowSmDown aria-hidden="true" /> Bottom
                        </button>
                    </div>
                    <button type="button" className="incursion__play" onPointerEnter={prepare} onFocus={prepare} onClick={open}>
                        <HiOutlineGlobeAlt aria-hidden="true" /> See the incursion
                    </button>
                </div>
            )}
            <div className="incursion__status" role="status">
                {status === "failed" && "This browser could not start the 3D scene."}
            </div>
            <div
                ref={stageRef}
                className={`incursion__stage${status === "open" || status === "leaving" ? ` incursion__stage--${status}` : ""}`}
                role="dialog"
                aria-modal="true"
                aria-label="Three planets collide and one new planet forms"
            >
                <canvas
                    ref={sceneRef}
                    className="incursion__scene"
                    onPointerDown={startDrag}
                    onPointerMove={drag}
                    onPointerUp={stopDrag}
                    onPointerCancel={stopDrag}
                />
                <p ref={lineRef} className="incursion__line">Everything ends. Something gets built.</p>
                <button type="button" ref={castleRef} className="incursion__castle" aria-label="Go to the castle: read my full story" onClick={goToCastle} />
                {finished && <button type="button" className="incursion__replay" onClick={replay}>Play again</button>}
                <button type="button" ref={closeRef} className="incursion__close" aria-label="Close" onClick={close}>×</button>
            </div>
        </>
    );
};

export default Incursion;
