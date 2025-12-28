import React from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/About.css";

function About() {
  const navigate = useNavigate();

  return (
    <div className="about-container">
      <h3 className="about-subtitle">About</h3>

      <h2 className="about-title">
        FAKE REVIEW DETECTOR WITH AI PRICE NEGOTIATING CHATBOT
      </h2>

      <p className="about-text">
        The growth of e-commerce has been accompanied by challenges like fake reviews 
        and lack of dynamic price negotiation. Since users cannot touch or see products 
        live like they can while buying offline, the only way they can know about 
        the quality of a product is by reading reviews from users who have used it before.
      </p>

      <p className="about-text">
        But sometimes sellers can manipulate users by adding fake reviews or by adding 
        reviews from fake accounts to boost their ratings. Hence, to protect users from 
        such malpractices, we have developed this application.
      </p>

      <p className="about-text">
        Using <strong>machine learning</strong>, the system detects fake reviews based on 
        user behavior, IP tracking, and review patterns. Additionally, <strong>AI-powered 
        chatbots</strong> simulate human conversation to handle customer queries and 
        automate price negotiations.
      </p>

      <p className="about-text">
        Users can paste the URL of <span className="highlight">AMAZON PRODUCTS</span> and 
        see the percentage of fake reviews, which can save users from buying fake products.
      </p>

      <ul className="steps-list">
        <li>Go to Amazon website and copy the link of any product</li>
        <li>Paste the link in our detector</li>
        <li>See the percentage of fake reviews associated with it</li>
        <li>Use AI chatbot to negotiate prices across platforms</li>
      </ul>

      <button className="cta" onClick={() => navigate("/chatbotpage")}>
        Get Started
      </button>
    </div>
  );
}

export default About;