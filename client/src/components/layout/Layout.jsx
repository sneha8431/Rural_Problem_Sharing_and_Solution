import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      position: 'relative'
    }}>
      {/* Navbar with proper spacing */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        width: '100%'
      }}>
        <Navbar />
      </div>

      {/* Main content area */}
      <main style={{
        flex: 1,
        paddingTop: '80px',  // Adjust based on navbar height
        paddingBottom: '60px', // Adjust based on footer height
        width: '100%',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;