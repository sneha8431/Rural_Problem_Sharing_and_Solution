import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import '.././App.css'
import {
  FiArrowRight,
  FiCheckCircle,
  FiUsers,

  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiAlertCircle,
  FiTool,
  FiThumbsUp
} from 'react-icons/fi';
import './HomePage.css';
import About from './About';
import Services from './Services';
import Contact from './Contact';
import { useNavigate } from 'react-router-dom';

// Sample images (replace with actual imports or URLs)
const heroImage = 'https://i.pinimg.com/736x/df/69/a2/df69a2b70fd3410a43f7aea86d24b70c.jpg';
const complaintImage = 'https://i.ytimg.com/vi/xH5DFu_eLUY/maxresdefault.jpg?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
const featureImage1 = 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
const featureImage2 = 'https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';

const HomePage = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeComplaint, setActiveComplaint] = useState(0);
  const navigate = useNavigate();

  
  useEffect(() => {
    setIsVisible(true);

    // Auto-rotate complaints
    const interval = setInterval(() => {
      setActiveComplaint(prev => (prev + 1) % complaints.length);
    }, 5000);

    return () => {
      setIsVisible(false);
      clearInterval(interval);
    };
  }, []);

  const features = [
    {
      icon: <FiAlertCircle size={32} />,
      title: "Easy Complaint Submission",
      description: "Simple interface for villagers to report issues quickly",
      image: featureImage1
    },
    {
      icon: <FiUsers size={32} />,
      title: "Community Collaboration",
      description: "Work together with local authorities to resolve problems",
      image: featureImage2
    },
    {
      icon: <FiTool size={32} />,
      title: "Progress Tracking",
      description: "Transparent system to track complaint resolution status",
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'
    }
  ];

  const complaints = [
    {
      id: 1,
      title: "Road Repair Needed",
      description: "Main village road has potholes causing accidents",
      status: "In Progress",
      location: "Main Street",
      date: "2023-06-15",
      icon: <FiMapPin />
    },
    {
      id: 2,
      title: "Water Supply Issue",
      description: "Irregular water supply in the northern sector",
      status: "Pending",
      location: "North Village",
      date: "2023-06-18",
      icon: <FiTool />
    },
    {
      id: 3,
      title: "Street Lights Not Working",
      description: "10 street lights out on Oak Lane",
      status: "Resolved",
      location: "Oak Lane",
      date: "2023-06-10",
      icon: <FiThumbsUp />
    }
  ];

  const stats = [
    { value: "95%", label: "Satisfaction Rate", icon: <FiCheckCircle /> },
    { value: "1,200+", label: "Complaints Resolved", icon: <FiThumbsUp /> },
    { value: "24h", label: "Average Response Time", icon: <FiClock /> },
    { value: "15+", label: "Villages Served", icon: <FiMapPin /> }
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <motion.section
        className="hero-section"
        initial={{ opacity: 0, y: 20 }}
        animate={isVisible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
      >
        <div className="hero-content">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={isVisible ? { opacity: 1 } : {}}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Village Complaint Resolution System
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={isVisible ? { opacity: 1 } : {}}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="hero-subtitle"
          >
            Empowering communities through transparent problem-solving
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={isVisible ? { opacity: 1 } : {}}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="hero-buttons"
          >
            <motion.button
              className="cta-button primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
            >
              Report an Issue <FiArrowRight />
            </motion.button>
            <motion.button
              className="cta-button secondary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
            >
              Track Complaint <FiArrowRight />
            </motion.button>
          </motion.div>
        </div>
        <motion.div
          className="hero-image"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isVisible ? { opacity: 1, scale: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <img src={heroImage} alt="Village landscape" />
          <div className="image-overlay"></div>
        </motion.div>
      </motion.section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              className="stat-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <div className="stat-icon">{stat.icon}</div>
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="section-title"
        >
          How Our Complaint System Works
        </motion.h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -10 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <div className="feature-image">
                <img src={feature.image} alt={feature.title} />
              </div>
              <div className="feature-content">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Complaints Section */}
      <section className="complaints-section">
        <div className="complaints-container">
          <motion.div
            className="complaints-content"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Recent Complaints</h2>
            <p>See what issues your neighbors are reporting and how they're being resolved</p>

            <div className="complaints-carousel">
              {complaints.map((complaint, index) => (
                <motion.div
                  key={complaint.id}
                  className={`complaint-card ${index === activeComplaint ? 'active' : ''}`}
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: index === activeComplaint ? 1 : 0.6,
                    scale: index === activeComplaint ? 1.05 : 0.95,
                    boxShadow: index === activeComplaint ? '0 10px 25px rgba(0,0,0,0.1)' : '0 5px 15px rgba(0,0,0,0.05)'
                  }}
                  transition={{ duration: 0.5 }}
                  onClick={() => setActiveComplaint(index)}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="complaint-icon">{complaint.icon}</div>
                  <h3>{complaint.title}</h3>
                  <p>{complaint.description}</p>
                  <div className="complaint-meta">
                    <span><FiMapPin /> {complaint.location}</span>
                    <span className={`status ${complaint.status.toLowerCase().replace(' ', '-')}`}>
                      {complaint.status}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button
              className="cta-button secondary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
            >
              View All Complaints <FiArrowRight />
            </motion.button>
          </motion.div>

          <motion.div
            className="complaints-image"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <img src={complaintImage} alt="Village community meeting" />
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="section-title"
        >
          Contact Your Local Office
        </motion.h2>

        <motion.div
          className="contact-cards"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, staggerChildren: 0.2 }}
          viewport={{ once: true }}
        >
          <motion.div
            className="contact-card"
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <div className="contact-icon"><FiPhone size={24} /></div>
            <h3>Phone</h3>
            <p>+1 (555) 123-4567</p>
            <p>Mon-Fri, 9am-5pm</p>
          </motion.div>

          <motion.div
            className="contact-card"
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <div className="contact-icon"><FiMail size={24} /></div>
            <h3>Email</h3>
            <p>complaints@village.gov</p>
            <p>Response within 24 hours</p>
          </motion.div>

          <motion.div
            className="contact-card"
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <div className="contact-icon"><FiMapPin size={24} /></div>
            <h3>Visit Us</h3>
            <p>123 Village Hall</p>
            <p>Main Street, Your Village</p>
          </motion.div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <motion.section
        className="cta-section"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <h2 style={{ color: "white" }}>Have a concern in your area?</h2>
        <p>Join thousands of villagers who've made their communities better</p>
        <div className="cta-buttons">
          <motion.button
            className="cta-button primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/login')}
          >
            Report an Issue <FiArrowRight />
          </motion.button>
          <motion.button
            className="cta-button secondary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/about')}
          >
            Learn More <FiArrowRight />
          </motion.button>
        </div>

      </motion.section>
      <About />
      <Services />
      <Contact />
    </div>
  );
};

export default HomePage;