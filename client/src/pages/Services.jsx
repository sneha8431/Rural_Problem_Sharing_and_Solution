import React from 'react';
import { FaWater, FaRoad, FaLightbulb, FaTrash, FaHospital, FaSchool } from 'react-icons/fa';

const Services = () => {
  const complaintCategories = [
    {
      icon: <FaWater />,
      title: "Water Supply",
      description: "Report issues with water supply, quality, or distribution in your area."
    },
    {
      icon: <FaRoad />,
      title: "Road Maintenance",
      description: "Complain about damaged roads, potholes, or need for new road construction."
    },
    {
      icon: <FaLightbulb />,
      title: "Electricity Problems",
      description: "Report power outages, faulty street lights, or electrical hazards."
    },
    {
      icon: <FaTrash />,
      title: "Waste Management",
      description: "Complain about garbage collection, dumping issues, or sanitation problems."
    },
    {
      icon: <FaHospital />,
      title: "Health Services",
      description: "Report healthcare facility issues, medication shortages, or request medical camps."
    },
    {
      icon: <FaSchool />,
      title: "Education Facilities",
      description: "Complain about school infrastructure, teacher availability, or educational resources."
    }
  ];

  // Styles object for all the CSS
  const styles = {
    servicesSection: {
      padding: '80px 20px',
      backgroundColor: '#ffffff',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
    },
    sectionTitle: {
      textAlign: 'center',
      color: '#2e7d32',
      fontSize: '2.5rem',
      marginBottom: '15px',
      position: 'relative',
      '&::after': {
        content: '""',
        display: 'block',
        width: '80px',
        height: '4px',
        backgroundColor: '#2e7d32',
        margin: '20px auto',
        borderRadius: '2px',
      },
    },
    sectionSubtitle: {
      textAlign: 'center',
      color: '#555',
      fontSize: '1.2rem',
      marginBottom: '50px',
      maxWidth: '700px',
      marginLeft: 'auto',
      marginRight: 'auto',
    },
    servicesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '30px',
    },
    serviceCard: {
      backgroundColor: '#f8f9fa',
      borderRadius: '10px',
      padding: '30px',
      textAlign: 'center',
      transition: 'all 0.3s ease',
      boxShadow: '0 5px 15px rgba(0, 0, 0, 0.05)',
      borderTop: '4px solid #2e7d32',
      '&:hover': {
        transform: 'translateY(-10px)',
        boxShadow: '0 15px 30px rgba(46, 125, 50, 0.15)',
      },
    },
    serviceIconContainer: {
      fontSize: '2.5rem',
      color: '#2e7d32',
      marginBottom: '20px',
      transition: 'all 0.3s ease',
    },
    serviceTitle: {
      color: '#2e7d32',
      fontSize: '1.5rem',
      marginBottom: '15px',
      fontWeight: '600',
    },
    serviceDescription: {
      color: '#555',
      fontSize: '1rem',
      lineHeight: '1.6',
      marginBottom: '25px',
    },
    complaintButton: {
      backgroundColor: '#2e7d32',
      color: 'white',
      border: 'none',
      padding: '12px 25px',
      borderRadius: '5px',
      fontSize: '1rem',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontWeight: '500',
      '&:hover': {
        backgroundColor: '#1b5e20',
        transform: 'translateY(-2px)',
        boxShadow: '0 5px 10px rgba(0, 0, 0, 0.1)',
      },
      '&:active': {
        transform: 'translateY(0)',
      },
    },
    // Animation styles
    fadeIn: {
      animation: 'fadeIn 0.8s ease-out forwards',
    },
    '@keyframes fadeIn': {
      from: { opacity: 0, transform: 'translateY(20px)' },
      to: { opacity: 1, transform: 'translateY(0)' },
    },
    // Responsive styles
    '@media (max-width: 768px)': {
      servicesSection: {
        padding: '60px 15px',
      },
      sectionTitle: {
        fontSize: '2rem',
      },
      sectionSubtitle: {
        fontSize: '1rem',
        marginBottom: '40px',
      },
      servicesGrid: {
        gridTemplateColumns: '1fr',
        gap: '20px',
      },
      serviceCard: {
        padding: '25px',
      },
    },
    '@media (max-width: 480px)': {
      sectionTitle: {
        fontSize: '1.8rem',
      },
    },
  };

  // Helper function to apply styles with animations
  const getAnimatedStyle = (baseStyle, index) => {
    return {
      ...styles[baseStyle],
      animationDelay: `${index * 0.1}s`,
      opacity: 0, // Start invisible for fade-in
    };
  };

  return (
    <section style={styles.servicesSection} id="complaints">
      <div style={styles.container}>
        <h2 style={styles.sectionTitle}>Village Complaint System</h2>
        <p style={styles.sectionSubtitle}>Report issues in your village for prompt resolution</p>
        
        <div style={styles.servicesGrid}>
          {complaintCategories.map((category, index) => (
            <div 
              key={index}
              style={{
                ...styles.serviceCard,
                ...getAnimatedStyle('fadeIn', index)
              }}
            >
              <div style={styles.serviceIconContainer}>
                {React.cloneElement(category.icon, { 
                  style: { 
                    fontSize: '2.5rem',
                    color: '#2e7d32',
                    transition: 'all 0.3s ease',
                  } 
                })}
              </div>
              <h3 style={styles.serviceTitle}>{category.title}</h3>
              <p style={styles.serviceDescription}>{category.description}</p>
              <button style={styles.complaintButton}>File Complaint</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;