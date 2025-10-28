import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaGithub } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section about">
            <h2 className="footer-title">About Us</h2>
            <p className="footer-text">
              We create amazing web experiences with modern technologies and creative designs.
            </p>
            <div className="footer-social">
              <a href="https://facebook.com" className="social-icon" aria-label="Facebook">
                <FaFacebook />
              </a>
              <a href="https://twitter.com" className="social-icon" aria-label="Twitter">
                <FaTwitter />
              </a>
              <a href="https://instagram.com" className="social-icon" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="https://linkedin.com" className="social-icon" aria-label="LinkedIn">
                <FaLinkedin />
              </a>
              <a href="https://github.com" className="social-icon" aria-label="GitHub">
                <FaGithub />
              </a>
            </div>
          </div>

          <div className="footer-section links">
            <h2 className="footer-title">Quick Links</h2>
            <ul className="footer-links">
              <li><a href="/" className="footer-link">Home</a></li>
              <li><a href="/about" className="footer-link">About</a></li>
              <li><a href="/services" className="footer-link">Services</a></li>
              <li><a href="/contact" className="footer-link">Contact</a></li>
            </ul>
          </div>

          <div className="footer-section contact">
            <h2 className="footer-title">Contact Us</h2>
            <div className="footer-contact-info">
              <p className="footer-text">
                <i className="fas fa-map-marker-alt"></i> 123 Street, City, Country
              </p>
              <p className="footer-text">
                <i className="fas fa-phone"></i> +1 234 567 890
              </p>
              <p className="footer-text">
                <i className="fas fa-envelope"></i> info@example.com
              </p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            &copy; {currentYear} Your Company. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;