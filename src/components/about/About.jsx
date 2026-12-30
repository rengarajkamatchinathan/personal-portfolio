import React, { useEffect, useRef, useState } from 'react';
import "./about.css";
import { HiOutlineArrowSmRight } from "react-icons/hi";
import { about } from "../../data/about";

const GLOW_REACH = 70; // px around a card where its edge starts to glow
const LAYER_FILLS = ["#ffffff", "#c9dc8b", "#9dbc48", "#7d9a2b"];

// Lights the edge of nearby cards on the side facing the cursor.
const useCardGlow = (gridRef) => {
  useEffect(() => {
    const onMove = (e) => {
      if (e.pointerType === "touch" || !gridRef.current) return;
      for (const card of gridRef.current.children) {
        const r = card.getBoundingClientRect();
        const near = e.clientX > r.left - GLOW_REACH && e.clientX < r.right + GLOW_REACH
          && e.clientY > r.top - GLOW_REACH && e.clientY < r.bottom + GLOW_REACH;
        card.style.setProperty("--glow", near ? 1 : 0);
        if (near) {
          const angle = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
          card.style.setProperty("--angle", `${(angle * 180) / Math.PI + 90}deg`);
        }
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [gridRef]);
};

// Heading whose words fade in one by one when it scrolls into view.
const RevealHeading = ({ text }) => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <h2 ref={ref} className={seen ? "about__heading about__heading--seen" : "about__heading"}>
        {text.split(" ").map((word, i) => (
            <React.Fragment key={i}>
                <span style={{ animationDelay: `${i * 80}ms` }}>{word}</span>{" "}
            </React.Fragment>
        ))}
    </h2>
  );
};

const Layers = ({ names }) => (
  <svg className="about__layers" viewBox="0 0 400 262" role="img" aria-label={`A product separated into layers: ${names.join(", ")}`}>
      {/* Bottom layer first, so the upper ones are drawn over it */}
      {names.map((name, i) => {
          const y = 14 + i * 46;
          return (
              <g key={name} className={`about__layer about__layer--${i}`}>
                  <path d={`M150 ${y}l120 42-120 42L30 ${y + 42}z`} fill={LAYER_FILLS[i]} stroke="#64791f" strokeWidth="1.5" />
                  <path d={`M30 ${y + 42}v9l120 42 120-42v-9l-120 42z`} fill="#64791f" opacity=".55" />
                  <path d={`M272 ${y + 44}h36`} stroke="#64791f" strokeWidth="1.5" />
                  <text x="314" y={y + 49}>{name}</text>
              </g>
          );
      }).reverse()}
  </svg>
);

// Editing game files was the first coding experience in the story
const Controller = () => (
  <svg className="about__controller" viewBox="0 0 400 210" aria-hidden="true" stroke="#64791f" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      {/* Cable and shoulder buttons */}
      <path d="M200 46V30c0-18 24-22 44-22h84" fill="none" strokeWidth="4" />
      <path d="M92 52c4-14 14-20 28-20h26c8 0 12 6 12 14v10H92zM308 52c-4-14-14-20-28-20h-26c-8 0-12 6-12 14v10h66z" fill="#7d9a2b" />
      {/* Body */}
      <path d="M120 44h160c50 0 78 42 88 100 6 38-12 58-34 58-26 0-38-22-56-46H122c-18 24-30 46-56 46-22 0-40-20-34-58 10-58 38-100 88-100z" fill="#c9dc8b" />
      {/* D-pad */}
      <path d="M98 72h16v16h16v16h-16v16H98v-16H82V88h16z" fill="#2b3018" />
      {/* Buttons */}
      <circle cx="294" cy="75" r="10" fill="#fff" />
      <circle cx="294" cy="117" r="10" fill="#7d9a2b" />
      <circle cx="273" cy="96" r="10" fill="#7d9a2b" />
      <circle cx="315" cy="96" r="10" fill="#fff" />
      {/* Sticks */}
      <circle cx="156" cy="130" r="19" fill="#7d9a2b" />
      <circle cx="156" cy="130" r="11" fill="#fff" />
      <circle cx="244" cy="130" r="19" fill="#7d9a2b" />
      <circle cx="244" cy="130" r="11" fill="#fff" />
      {/* Code symbol on the centre plate */}
      <rect x="162" y="60" width="76" height="42" rx="9" fill="#2b3018" />
      <path d="M184 72l-10 9 10 9M216 72l10 9-10 9M205 70l-10 22" fill="none" stroke="#fff" strokeWidth="4" />
  </svg>
);

const About = () => {
  const gridRef = useRef(null);
  useCardGlow(gridRef);
  const { origin, firstCode, habit, work, experience, base, belief, cta } = about;

  return (
    <section className="about section" id="about">
        <div className="container">
            <p className="section__label">About</p>
            <RevealHeading text={about.heading} />
            <div className="about__bento" ref={gridRef}>
                <div className="about__card about__card--wide">
                    <h3>{work.title}</h3>
                    <p>{work.text}</p>
                    <ul className="about__chips">
                        {work.focus.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                </div>
                <div className="about__card">
                    <strong className="about__number">{experience.value}</strong>
                    <p>{experience.label}</p>
                </div>
                <div className="about__card">
                    <h3>{base.title}</h3>
                    <p>{base.text}</p>
                    <p className="about__status">{base.status}</p>
                </div>
                <div className="about__card about__card--wide about__origin">
                    <h3>{origin.title}</h3>
                    <p>{origin.text}</p>
                </div>
                <div className="about__card about__card--wide about__first-code">
                    <div>
                        <h3>{firstCode.title}</h3>
                        <p>{firstCode.text}</p>
                    </div>
                    <Controller />
                </div>
                <div className="about__card about__card--wide about__habit">
                    <Layers names={habit.layers} />
                    <h3>{habit.title}</h3>
                    <p>{habit.text}</p>
                </div>
            </div>
            <p className="about__more">
                {belief}{" "}
                <a href={cta.href}>{cta.label} <HiOutlineArrowSmRight /></a>
            </p>
        </div>
    </section>
  );
}

export default About;
