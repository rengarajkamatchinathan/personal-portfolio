import React, { useEffect, useState } from "react";
import { HiCheck, HiOutlineClipboardCopy } from "react-icons/hi";

const COPIED_MS = 1800;
const copyLabels = { idle: "Copy", copied: "Copied", failed: "Copy failed" };

/** Code with its language and a copy button. Several files become tabs. Based on Aceternity UI's Code Block. */
const CodeBlock = ({ files }) => {
    const [index, setIndex] = useState(0);
    const [copy, setCopy] = useState("idle"); // idle | copied | failed
    const { code } = files[index];

    useEffect(() => {
        if (copy === "idle") return;
        const timeout = setTimeout(() => setCopy("idle"), COPIED_MS);
        return () => clearTimeout(timeout);
    }, [copy]);

    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopy("copied");
        } catch {
            setCopy("failed");
        }
    };

    return (
        <div className="code">
            <div className="code__bar">
                {files.map(({ language }, i) => files.length > 1 ? (
                    <button
                        type="button"
                        className="code__tab"
                        aria-pressed={i === index}
                        onClick={() => { setIndex(i); setCopy("idle"); }}
                        key={language}
                    >
                        {language.toUpperCase()}
                    </button>
                ) : <span className="code__language" key={language}>{language.toUpperCase()}</span>)}
                <button type="button" className="code__copy" onClick={onCopy}>
                    {copy === "copied" ? <HiCheck aria-hidden="true" /> : <HiOutlineClipboardCopy aria-hidden="true" />}
                    <span role="status">{copyLabels[copy]}</span>
                </button>
            </div>
            {/* All files share one cell, so switching tabs never moves the text below */}
            <div className="code__files">
                {files.map(({ language, code: text }, i) => (
                    <pre className={i === index ? "" : "code__hidden"} tabIndex={i === index ? 0 : -1} key={language}><code>{text}</code></pre>
                ))}
            </div>
        </div>
    );
};

export default CodeBlock;
