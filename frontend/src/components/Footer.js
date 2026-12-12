import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faChartBar, faClipboardList, faPlus, faShoppingCart, faCoins, faDoorOpen } from '@fortawesome/free-solid-svg-icons';
import './Footer.css'; 

function Footer({ logout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (logout) logout();
    navigate('/login');
  };

  return (
    <header className="footer-nav">
      <Link to="/" className="footer-item">
        <FontAwesomeIcon icon={faHome} className="footer-icon" />
        <span className="footer-text">Home</span>
      </Link>
      <Link to="/tasks" className="footer-item">
        <FontAwesomeIcon icon={faClipboardList} className="footer-icon" />
        <span className="footer-text">Aufgaben</span>
      </Link>
      <Link to="/form" className="footer-item">
        <FontAwesomeIcon icon={faPlus} className="footer-icon" />
        <span className="footer-text">Neue Aufgabe</span>
      </Link>
      <Link to="/shopping-list" className="footer-item">
        <FontAwesomeIcon icon={faShoppingCart} className="footer-icon" />
        <span className="footer-text">Einkaufsliste</span>
      </Link>
      <Link to="/budget" className="footer-item">
        <FontAwesomeIcon icon={faCoins} className="footer-icon" />
        <span className="footer-text">Budget</span>
      </Link>
      <button onClick={handleLogout} className="footer-item footer-button">
        <FontAwesomeIcon icon={faDoorOpen} className="footer-icon" />
        <span className="footer-text">Logout</span>
      </button>
    </header>
  );
}

export default Footer;