import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './UserNavbar.css';

const UserNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
         <Link to="/" className="navbar-logo">
                  <img 
                    src="https://images.seeklogo.com/logo-png/40/1/the-karnataka-government-kannada-logo-png_seeklogo-407164.png" 
                    alt="Logo" 
                    className="logo-img"
                  />
                  <span className="logo-text">Village Complaints</span>
                </Link>

        <div className={`menu-icon ${isOpen ? 'open' : ''}`} onClick={toggleMenu}>
          <div className="bar1"></div>
          <div className="bar2"></div>
          <div className="bar3"></div>
        </div>

        <ul className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <li className="nav-item">
            <Link to="/user/dashboard" className="nav-link" onClick={() => setIsOpen(false)}>
              Profile
            </Link>
          </li>

          <li className="nav-item">
            <Link to="/user/complaint" className="nav-link" onClick={() => setIsOpen(false)}>
              ComplaintAdd
            </Link>
          </li>


          <li className="nav-item">
            <Link to="/user/mycomplaints" className="nav-link" onClick={() => setIsOpen(false)}>
              MyComplaints
            </Link>
          </li>


          

          <li className="nav-item">
            <Link to="/user/complaintview" className="nav-link" onClick={() => setIsOpen(false)}>
              ComplaintView
            </Link>
          </li>


         
          
          
          <li className="nav-item">
            <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
              Logout
            </Link>
          </li>
         
          
        </ul>
      </div>
    </nav>
  );
};

export default UserNavbar;