import React from "react";
import "./home.css";
import Social from "./Social";
import Data from "./Data";
import Scroll from "./Scroll";
import { profile } from "../../data/profile";

const Home = () => {
    return (
        <section className="home section" id="home">
            <div className="home__container container grid">
                <div className="home__content grid">
                    <Social />
                    <div className="home__img" style={{ backgroundImage: `url(${process.env.PUBLIC_URL}${profile.avatar})` }}></div>
                    <Data />
                </div>
                <Scroll />
            </div> 
        </section>
    )
}

export default Home;