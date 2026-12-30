// In its own chunk, so the home page doesn't carry its animation library.
// Cards call this on hover, so the page is usually ready before the click.
const loadProjectPage = () => import("./ProjectPage");

export default loadProjectPage;
