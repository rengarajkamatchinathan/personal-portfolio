import React, { useRef } from "react";

const SIZE = 220;
const ZOOM = 1.9;

/** A round magnifier over a screenshot, for mouse users. Based on Aceternity UI's Lens. */
const Lens = ({ src }) => {
    const lensRef = useRef(null);
    const pictureRef = useRef(null); // natural size of the screenshot

    const load = () => {
        if (pictureRef.current) return;
        const picture = new Image();
        picture.src = src;
        pictureRef.current = picture;
    };

    // offsetX/Y are measured inside the element, so they stay right while the gallery is tilted
    const move = ({ nativeEvent, currentTarget }) => {
        const { offsetX: x, offsetY: y } = nativeEvent;
        const { clientWidth, clientHeight } = currentTarget;
        const { naturalWidth, naturalHeight } = pictureRef.current || {};
        if (!naturalWidth) return;

        // The screenshot is fitted inside the stage, with space beside or above it
        const scale = Math.min(clientWidth / naturalWidth, clientHeight / naturalHeight);
        const width = naturalWidth * scale;
        const height = naturalHeight * scale;
        const left = (clientWidth - width) / 2;
        const top = (clientHeight - height) / 2;
        const inside = x >= left && x <= left + width && y >= top && y <= top + height;

        const { style } = lensRef.current;
        style.opacity = inside ? 1 : 0;
        style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px)`;
        style.backgroundSize = `${width * ZOOM}px ${height * ZOOM}px`;
        style.backgroundPosition = `${SIZE / 2 - (x - left) * ZOOM}px ${SIZE / 2 - (y - top) * ZOOM}px`;
    };

    return (
        <div className="lens" aria-hidden="true" onPointerEnter={load} onPointerMove={move} onPointerLeave={() => { lensRef.current.style.opacity = 0; }}>
            <div className="lens__glass" ref={lensRef} style={{ width: SIZE, height: SIZE, backgroundImage: `url(${src})` }} />
        </div>
    );
};

export default Lens;
