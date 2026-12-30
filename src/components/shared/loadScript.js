const loaded = new Map();

/** Adds a script from the public folder to the page, once, however many components ask for it. */
const loadScript = (path) => {
    if (!loaded.has(path)) {
        loaded.set(path, new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = `${process.env.PUBLIC_URL}/${path}`;
            script.onload = resolve;
            script.onerror = () => {
                loaded.delete(path); // so that the next visit can try again
                script.remove();
                reject(new Error(`Could not load ${path}`));
            };
            document.head.appendChild(script);
        }));
    }
    return loaded.get(path);
};

/** Loads scripts that depend on each other: downloaded together, run in the given order. */
export const loadInOrder = (paths) => {
    paths.filter((path) => !loaded.has(path)).forEach((path) => {
        const link = document.createElement("link");
        link.rel = "preload";
        link.as = "script";
        link.href = `${process.env.PUBLIC_URL}/${path}`;
        document.head.appendChild(link);
    });
    return paths.reduce((previous, path) => previous.then(() => loadScript(path)), Promise.resolve());
};

export default loadScript;
