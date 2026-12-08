
import React from 'react';
import {
  FaGraduationCap,
  FaChalkboardTeacher,
  FaGlobeAmericas,
  FaShieldAlt
} from 'react-icons/fa';

import './AdmissionPopup.css';
import SchoolImage from './photos/school-img1.jpg';
import GroupImage from './photos/School-group-img.jpg';
import { Link } from 'react-router-dom';

const AdmissionsPopup = ({ onClose }) => {

  // Automatically calculate the upcoming academic year
  const currentYear = new Date().getFullYear();

  const admissionYear = `${currentYear + 1}-${String(currentYear + 2).slice(-2)}`;

  return (
    <div className="admissions-popup-overlay">
      <div className="admissions-popup-container">

        <button className="close-button" onClick={onClose}>
          &times;
        </button>

        <div className="admissions-content-wrapper">

          {/* Left Side: Image and Branding */}
          <div className="admissions-visual">

            <div className="admissions-branding">
              <h2>K.K. Blossoms</h2>
              <p className="tagline">
                Inspiring the leaders of tomorrow
              </p>
            </div>

            {/* Images Section */}
            <div className="admissions-images-section">

              <div className="popup-img-container">
                <img
                  src={GroupImage}
                  alt="A school building"
                  className="popup-img"
                />
              </div>

              <div className="group-img-container">
                <img
                  src={SchoolImage}
                  alt="A school group"
                  className="group-img"
                />
              </div>

            </div>

            <div className="admissions-image-overlay"></div>

            <div className="admissions-contact">
              <h4>Admissions Open {admissionYear}</h4>

              <p>For more details, contact us:</p>

              <a
                href="tel:9817196968"
                className="phone-number"
              >
                +91 98171-96968
              </a>
            </div>

          </div>

          {/* Right Side: Text and Call-to-Action */}
          <div className="admissions-details">

            <h1 className="admissions-title">
              Admissions Open {admissionYear}
            </h1>

            <p className="admissions-description">
              We believe in nurturing young minds in a vibrant and supportive
              environment. Our goal is to provide a holistic education that
              prepares students for a bright future.
            </p>

            <div className="features-list">

              <div className="feature-item">
                <FaChalkboardTeacher className="feature-icon" />
                <div className="feature-text">
                  <h3>Exceptional Faculty</h3>
                </div>
              </div>

              <div className="feature-item">
                <FaGlobeAmericas className="feature-icon" />
                <div className="feature-text">
                  <h3>Integrated Thematic Curriculum</h3>
                </div>
              </div>

              <div className="feature-item">
                <FaShieldAlt className="feature-icon" />
                <div className="feature-text">
                  <h3>Safe & Supportive</h3>
                </div>
              </div>

              <div className="feature-item">
                <FaGraduationCap className="feature-icon" />
                <div className="feature-text">
                  <h3>Holistic Development</h3>
                </div>
              </div>

            </div>

            <Link to="/contact" className="apply-button">
              Apply Now
            </Link>

            <p className="limited-seats">
              Limited seats available. Secure your child's future today!
            </p>

          </div>

        </div>
      </div>
    </div>
  );
};

export default AdmissionsPopup;
