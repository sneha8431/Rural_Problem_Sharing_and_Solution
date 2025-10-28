import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './AdminNavbar.css';
import NotificationsIcon from '@mui/icons-material/Notifications';

const AdminNavbar = () => {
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
            <Link to="/admin/profile" className="nav-link" onClick={() => setIsOpen(false)}>
              Profile
            </Link>
          </li>


          <li className="nav-item">
            <Link to="/admin/stats" className="nav-link" onClick={() => setIsOpen(false)}>
              Stats
            </Link>
          </li>

          <li className="nav-item">
            <Link to="/admin/dashboard" className="nav-link" onClick={() => setIsOpen(false)}>
              Dashboard
            </Link>
          </li>


          <li className="nav-item">
            <Link to="/admin/contactmessages" className="nav-link" onClick={() => setIsOpen(false)}>
              ContactMessages
            </Link>
          </li>

          <li className="nav-item">
            <Link to="/admin/complaintsview" className="nav-link" onClick={() => setIsOpen(false)}>
              Complaints
            </Link>
          </li>
         
          <li className="nav-item">
            <Link to="/admin/admincreatenotification" className="nav-link" onClick={() => setIsOpen(false)}>
            <NotificationsIcon   /> Notification 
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

export default AdminNavbar;