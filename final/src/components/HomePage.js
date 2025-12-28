import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();

  const images = [
    "https://respondelligent.com/wp-content/uploads/2019/03/Tackling_a_problem_of_fake_reviews.png",
    "https://ichef.bbci.co.uk/ace/standard/976/cpsprodpb/698D/production/_112412072_gettyimages-1158282318.jpg",
    "https://cdn.finshots.app/images/2022/07/fake-review.png",
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <main className="home">
      <section className="hero">
        <div className="marquee">
          <p>
            ⚡Welcome to the Fake Review Detector!! Turning reviews into reliable insights!
            👉We are excited to detect your fav product review! ⚡
          </p>
        </div>

        <div className="hero-inner">
          <h1>Welcome to Fake Review Detector</h1>
          <p>Know the percentage of fake reviews of your favorite products!</p>
          <button className="cta" onClick={() => navigate("/detect")}>
            Get Started
          </button>

          <div className="slideshow">
            <img
              src={images[currentIndex]}
              alt={`Slide ${currentIndex + 1}`}
              className="slide-image"
            />
          </div>
        </div>

        <svg
          className="wave"
          viewBox="0 0 1440 140"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path d="M0,96 C240,160 480,0 720,48 C960,96 1200,144 1440,80 L1440,0 L0,0 Z"></path>
        </svg>
      </section>
    </main>
  );
};

export default HomePage;