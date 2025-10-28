import React, { useState } from 'react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeCard, setActiveCard] = useState(null);

  const villageContacts = [
    {
      id: 1,
      department: 'Complaints Department',
      email: 'complaints@village.gov',
      phone: '+1 (555) 123-4567',
      address: '123 Village Square, Administration Building',
      hours: 'Mon-Fri: 8:00 AM - 5:00 PM'
    },
    {
      id: 2,
      department: 'Emergency Services',
      email: 'emergency@village.gov',
      phone: '+1 (555) 987-6543',
      address: '456 Safety Lane, Emergency Center',
      hours: '24/7'
    },
    {
      id: 3,
      department: 'Public Works',
      email: 'publicworks@village.gov',
      phone: '+1 (555) 456-7890',
      address: '789 Maintenance Road, Public Works Facility',
      hours: 'Mon-Fri: 7:00 AM - 4:00 PM'
    }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('http://localhost:8000/api/contact/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSubmitted(true);
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });

        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        console.error('Submission failed');
        alert('Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting contact form:', error);
      alert('An error occurred. Please try again.');
    }
  };

  // Styles object for all the CSS
  const styles = {
    contactContainer: {
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
      backgroundColor: '#ffffff',
      color: '#333',
    },
    contactHeader: {
      textAlign: 'center',
      marginBottom: '40px',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      borderRadius: '10px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      animation: 'fadeIn 1s ease-in-out',
    },
    contactTitle: {
      color: '#2e7d32',
      fontSize: '2.5rem',
      marginBottom: '10px',
    },
    contactSubtitle: {
      color: '#555',
      fontSize: '1.2rem',
    },
    contactContent: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '30px',
      marginBottom: '40px',
    },
    contactInfoSection: {
      flex: '1',
      minWidth: '300px',
    },
    contactFormSection: {
      flex: '1',
      minWidth: '300px',
    },
    sectionTitle: {
      color: '#2e7d32',
      fontSize: '1.8rem',
      marginBottom: '20px',
      paddingBottom: '10px',
      borderBottom: '2px solid #e0e0e0',
    },
    departmentCards: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '20px',
    },
    departmentCard: {
      backgroundColor: '#f8f9fa',
      borderRadius: '10px',
      padding: '20px',
      boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      borderLeft: '4px solid #2e7d32',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
      },
    },
    activeDepartmentCard: {
      transform: 'translateY(-5px)',
      boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)',
      backgroundColor: '#e8f5e9',
    },
    departmentName: {
      color: '#2e7d32',
      fontSize: '1.3rem',
      marginBottom: '15px',
    },
    contactDetails: {
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    },
    detailItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    detailIcon: {
      fontSize: '1.2rem',
      color: '#2e7d32',
    },
    detailText: {
      fontSize: '0.95rem',
    },
    contactForm: {
      backgroundColor: '#f8f9fa',
      padding: '25px',
      borderRadius: '10px',
      boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
      animation: 'slideIn 0.5s ease-out',
    },
    formGroup: {
      marginBottom: '20px',
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      color: '#2e7d32',
      fontWeight: '500',
    },
    input: {
      width: '100%',
      padding: '12px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '1rem',
      transition: 'border 0.3s',
      '&:focus': {
        borderColor: '#2e7d32',
        outline: 'none',
        boxShadow: '0 0 0 2px rgba(46, 125, 50, 0.2)',
      },
    },
    textarea: {
      width: '100%',
      padding: '12px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '1rem',
      minHeight: '120px',
      resize: 'vertical',
      transition: 'border 0.3s',
      '&:focus': {
        borderColor: '#2e7d32',
        outline: 'none',
        boxShadow: '0 0 0 2px rgba(46, 125, 50, 0.2)',
      },
    },
    select: {
      width: '100%',
      padding: '12px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '1rem',
      backgroundColor: 'white',
      transition: 'border 0.3s',
      '&:focus': {
        borderColor: '#2e7d32',
        outline: 'none',
        boxShadow: '0 0 0 2px rgba(46, 125, 50, 0.2)',
      },
    },
    submitBtn: {
      backgroundColor: '#2e7d32',
      color: 'white',
      border: 'none',
      padding: '12px 25px',
      borderRadius: '5px',
      fontSize: '1rem',
      cursor: 'pointer',
      transition: 'all 0.3s',
      fontWeight: '500',
      '&:hover': {
        backgroundColor: '#1b5e20',
        transform: 'translateY(-2px)',
      },
      '&:active': {
        transform: 'translateY(0)',
      },
    },
    successMessage: {
      backgroundColor: '#e8f5e9',
      padding: '30px',
      borderRadius: '10px',
      textAlign: 'center',
      boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
      animation: 'fadeIn 0.5s ease-in-out',
    },
    successIcon: {
      fontSize: '3rem',
      color: '#2e7d32',
      marginBottom: '20px',
      animation: 'bounce 1s infinite alternate',
    },
    mapSection: {
      marginTop: '40px',
    },
    mapContainer: {
      marginTop: '20px',
    },
    mapPlaceholder: {
      backgroundColor: '#f8f9fa',
      padding: '20px',
      borderRadius: '10px',
      boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
      textAlign: 'center',
    },
    mapMarker: {
      position: 'relative',
      overflow: 'hidden',
      borderRadius: '8px',
      marginBottom: '15px',
    },
    // Keyframes for animations
    '@keyframes fadeIn': {
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
    '@keyframes slideIn': {
      from: { transform: 'translateY(20px)', opacity: 0 },
      to: { transform: 'translateY(0)', opacity: 1 },
    },
    '@keyframes bounce': {
      from: { transform: 'translateY(0)' },
      to: { transform: 'translateY(-10px)' },
    },
    // Responsive styles
    '@media (max-width: 768px)': {
      contactContent: {
        flexDirection: 'column',
      },
      contactTitle: {
        fontSize: '2rem',
      },
      contactSubtitle: {
        fontSize: '1rem',
      },
      sectionTitle: {
        fontSize: '1.5rem',
      },
      departmentCards: {
        gridTemplateColumns: '1fr',
      },
    },
  };

  // Helper function to apply styles with conditional classes
  const getStyle = (baseStyle, condition, activeStyle) => {
    return condition ? { ...styles[baseStyle], ...styles[activeStyle] } : styles[baseStyle];
  };

  return (
    <div style={styles.contactContainer}>
      <div style={styles.contactHeader}>
        <h1 style={styles.contactTitle}>Contact Village Authorities</h1>
        <p style={styles.contactSubtitle}>Get in touch with the right department for your concerns</p>
      </div>

      <div style={styles.contactContent}>
        <div style={styles.contactInfoSection}>
          <h2 style={styles.sectionTitle}>Village Departments</h2>
          <div style={styles.departmentCards}>
            {villageContacts.map((contact) => (
              <div 
                key={contact.id} 
                style={getStyle('departmentCard', activeCard === contact.id, 'activeDepartmentCard')}
                onClick={() => setActiveCard(activeCard === contact.id ? null : contact.id)}
                onMouseEnter={() => setActiveCard(contact.id)}
                onMouseLeave={() => setActiveCard(null)}
              >
                <h3 style={styles.departmentName}>{contact.department}</h3>
                <div style={styles.contactDetails}>
                  <div style={styles.detailItem}>
                    <span style={styles.detailIcon}>📧</span>
                    <span style={styles.detailText}>{contact.email}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <span style={styles.detailIcon}>📞</span>
                    <span style={styles.detailText}>{contact.phone}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <span style={styles.detailIcon}>🏢</span>
                    <span style={styles.detailText}>{contact.address}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <span style={styles.detailIcon}>🕒</span>
                    <span style={styles.detailText}>{contact.hours}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.contactFormSection}>
          <h2 style={styles.sectionTitle}>Send Us a Message</h2>
          {isSubmitted ? (
            <div style={styles.successMessage}>
              <div style={styles.successIcon}>✓</div>
              <h3>Thank You!</h3>
              <p>Your message has been submitted successfully.</p>
              <p>We'll get back to you soon.</p>
            </div>
          ) : (
            <form style={styles.contactForm} onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label htmlFor="name" style={styles.label}>Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="email" style={styles.label}>Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="phone" style={styles.label}>Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="subject" style={styles.label}>Subject</label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  style={styles.select}
                >
                  <option value="">Select a subject</option>
                  <option value="complaint">Complaint</option>
                  <option value="question">General Question</option>
                  <option value="suggestion">Suggestion</option>
                  <option value="praise">Compliment/Praise</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="message" style={styles.label}>Your Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows="5"
                  style={styles.textarea}
                ></textarea>
              </div>
              <button type="submit" style={styles.submitBtn}>
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>

      <div style={styles.mapSection}>
        <h2 style={styles.sectionTitle}>Village Office Location</h2>
        <div style={styles.mapContainer}>
          <div style={styles.mapPlaceholder}>
            <div style={styles.mapMarker}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2917.8387838007243!2d74.60211767366!3d16.241062434817888!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc0bdf6db0ed53d%3A0x2eaca643ed4ab32a!2sTahasil%20office!5e1!3m2!1sen!2sin!4v1751991840552!5m2!1sen!2sin"
                width="100%"
                height="450"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Village Office Map"
              ></iframe>
            </div>
            <p>Village Administration Building</p>
            <p>123 Village Square, Your Village</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;