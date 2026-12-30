import React, { useEffect, useRef, useState } from "react";
import { loadInOrder } from "../shared/loadScript";
import "./castle.css";

const FILES = ["three.min.js", "bloom.js", "face.js", "king.js", "walk.js"];

// Loaded once, in order, the first time the story page is opened
let library;
const loadLibrary = () => {
    library = library || loadInOrder(FILES.map((name) => `castle/${name}`))
        .then(() => window.loadCastleStone());
    return library;
};

// 3D castle behind the story page. If it cannot load, the page keeps its normal light look.
const Castle = ({ active }) => {
    const canvasRef = useRef(null);
    const castleRef = useRef(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (!active || castleRef.current) return;
        let cancelled = false;
        loadLibrary()
            .then(() => {
                if (cancelled || castleRef.current) return;
                castleRef.current = window.startCastle(canvasRef.current);
                return castleRef.current.ready.then(() => setReady(true));
            })
            .catch((error) => console.warn("Castle background is off:", error));
        return () => { cancelled = true; };
    }, [active]);

    // .castle-on switches the colours in castle.css
    useEffect(() => {
        if (!ready) return;
        castleRef.current.setActive(active);
        document.documentElement.classList.toggle("castle-on", active);
        return () => document.documentElement.classList.remove("castle-on");
    }, [ready, active]);

    return <canvas ref={canvasRef} className="castle" aria-hidden="true" />;
};

export default Castle;
