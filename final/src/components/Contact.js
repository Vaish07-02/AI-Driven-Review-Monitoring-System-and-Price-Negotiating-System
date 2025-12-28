import React, { useState } from "react";
import "../Styles/Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    email: "",
    name: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Thank you ${formData.name}! We'll contact you at ${formData.email}`);
    setFormData({ email: "", name: "" });
  };

  // Interactive handlers
  const handleEmailClick = () => {
    window.location.href = "mailto:fakereviews@support.com";
  };

  const handlePhoneClick = () => {
    window.location.href = "tel:+918001234567";
  };

  const handleLocationClick = () => {
    window.open("https://www.google.com/maps/search/?api=1&query=Bangalore+Karnataka+India", "_blank");
  };

  return (
    <div className="contact-page">
      <div className="contact-form-section">
        <h2>Contact Us</h2>
        <p>Any questions or remarks? Just write us a message!</p>
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <input 
              type="email" 
              placeholder="Enter a valid email address" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required 
            />
            <input 
              type="text" 
              placeholder="Enter your Name" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required 
            />
          </div>
          <button type="submit">SUBMIT</button>
        </form>
      </div>

      <div className="contact-info">
        <div className="info-box" onClick={handleEmailClick} role="button" tabIndex={0}>
          <div className="icon-circle">📧</div>
          <h3>Email Address</h3>
          <p>fakereviews@support.com<br />Bengaluru, India</p>
          <div className="click-hint">Click to send email</div>
        </div>

        <div className="info-box" onClick={handlePhoneClick} role="button" tabIndex={0}>
          <div className="icon-circle">📞</div>
          <h3>PHONE</h3>
          <p>+91-1800-123-4567<br />+91-1800-987-6543</p>
          <div className="click-hint">Click to call</div>
        </div>

        <div className="info-box" onClick={handleLocationClick} role="button" tabIndex={0}>
          <div className="icon-circle">📍</div>
          <h3>OFFICE LOCATION</h3>
          <p>
            Fake Review Detector HQ<br />
            Bangalore, Karnataka, India
          </p>
          <div className="click-hint">Click to view map</div>
        </div>
      </div>
    </div>
  );
}

export default Contact;