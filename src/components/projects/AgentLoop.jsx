import React, { useRef } from "react";
import { HiCheck } from "react-icons/hi";
import useSeen from "../shared/useSeen";

const STEPS = ["Understand", "Search", "Plan", "Edit", "Run", "Verify"];

/** Reno's loop, ticked off once when it comes into view. Based on Aceternity UI's Multi Step Loader. */
const AgentLoop = () => {
    const ref = useRef(null);
    const seen = useSeen(ref, 0.6);

    return (
        <figure ref={ref} className={seen ? "agent-loop agent-loop--on" : "agent-loop"}>
            <ol>
                {STEPS.map((step, i) => (
                    <li style={{ "--step": i }} key={step}>
                        <span className="agent-loop__tick"><HiCheck aria-hidden="true" /></span>
                        {step}
                    </li>
                ))}
            </ol>
            <figcaption>How Reno works through a task</figcaption>
        </figure>
    );
};

export default AgentLoop;
