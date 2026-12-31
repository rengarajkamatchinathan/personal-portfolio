import { useLayoutEffect } from "react";
import "./scrollReveal.css";

// Everything that rises into place on scroll, in addition to the section headings,
// which have their own word-by-word version in RevealHeading.
const TARGETS = [
    ".home__title-line", ".home__description", ".home__actions", ".home__social", ".home__img", ".home__scroll",
    ".section__label", ".section__subtitle",
    ".about__desktop", ".about__more",
    ".skills__column", ".skills__head", ".skills__tool", ".skills__legend",
    ".qualification__when", ".qualification__dot", ".qualification__card",
    ".project__card", ".project__toggle",
    ".certifications__card",
    ".blog__list > li",
    ".contact__panel", ".contact__intro", ".contact__details > div", ".contact__form > label", ".contact__send",
    ".footer__main > div", ".footer__columns > div",
].join(",");

// Items in the same group appear one after another; separate groups run side by side.
const GROUPS = ".skills__column, .contact__form, section, footer";

const STEP_MS = 80; // gap between two items of a group
const MAX_WAIT_MS = 640; // so a fast scroll never leaves the visitor waiting

// Only opacity and transform: blurring whole cards makes scrolling stutter on phones
const FRAMES = [
    { opacity: 0, transform: "translateY(44px) scale(.96)" },
    { opacity: 1, transform: "none" },
];
const TIMING = { duration: 850, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" };

/** Reveals the home page piece by piece while scrolling. Each piece animates once. */
const useScrollReveal = (enabled) => {
    // Layout effect, so items are hidden before the first paint and never flash
    useLayoutEffect(() => {
        if (!enabled || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const nextStart = new Map(); // group → when its next item may start

        const observer = new IntersectionObserver((entries) => {
            const now = performance.now();
            entries.forEach(({ isIntersecting, target }) => {
                if (!isIntersecting) return;
                observer.unobserve(target);
                const group = target.closest(GROUPS);
                const start = Math.min(Math.max(now, nextStart.get(group) || 0), now + MAX_WAIT_MS);
                nextStart.set(group, start + STEP_MS);
                target.removeAttribute("data-reveal");
                target.animate(FRAMES, { ...TIMING, delay: start - now });
            });
        }, { rootMargin: "0px 0px -8% 0px" });

        // An attribute rather than a class, because React rewrites className on some of these
        const hide = (el) => {
            el.setAttribute("data-reveal", "waiting");
            observer.observe(el);
        };
        document.querySelectorAll(TARGETS).forEach(hide);

        // Items added later, such as "Show all projects"
        const added = new MutationObserver((mutations) => {
            mutations.forEach(({ addedNodes }) => addedNodes.forEach((node) => {
                if (node.nodeType !== Node.ELEMENT_NODE) return;
                if (node.matches(TARGETS)) hide(node);
                node.querySelectorAll(TARGETS).forEach(hide);
            }));
        });
        added.observe(document.querySelector("main"), { childList: true, subtree: true });

        return () => {
            added.disconnect();
            observer.disconnect();
            document.querySelectorAll("[data-reveal]").forEach((el) => el.removeAttribute("data-reveal"));
        };
    }, [enabled]);
};

export default useScrollReveal;
