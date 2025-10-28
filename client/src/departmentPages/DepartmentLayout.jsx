// import  {Outlet}  from 'react-router-dom';
// import DepartmentFooter from './DepartmentFooter';
// import DepartmentNavbar from './DepartmentNavbar';





// export const DepartmentLayout = () => {
//   return (
//     <div style={{
//       display: 'flex',
//       flexDirection: 'column',
//       minHeight: '100vh',
//       position: 'relative'
//     }}>
//       {/* Navbar with proper spacing */}
//       <div style={{
//         position: 'sticky',
//         top: 0,
//         zIndex: 1000,
//         width: '100%'
//       }}>
//         < DepartmentNavbar/>
//       </div>

//       {/* Main content area */}
//       <main style={{
//         flex: 1,
//         paddingTop: '80px',  // Adjust based on navbar height
//         paddingBottom: '60px', // Adjust based on footer height
//         width: '100%',
//         maxWidth: '1200px',
//         margin: '0 auto'
//       }}>
//         <Outlet />
//       </main>

//       { <DepartmentFooter/>}
      
//     </div>
//   );
// };

import React from 'react';
import { Outlet } from 'react-router-dom';
import DepartmentFooter from './DepartmentFooter';
import DepartmentNavbar from './DepartmentNavbar';
import { useMediaQuery } from '@mui/material';
import TawkToChat from './TawkToChat';
 // Make sure to create this component separately as shown before

export const DepartmentLayout = () => {
  const isMobile = useMediaQuery('(max-width:600px)');

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: '#f9f9f9'
      }}
    >
      {/* Sticky Navbar */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          width: '100%',
          boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
          backgroundColor: '#ffffff'
        }}
      >
        <DepartmentNavbar />
      </div>

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          paddingTop: isMobile ? '70px' : '80px',
          paddingBottom: isMobile ? '80px' : '60px',
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
          paddingLeft: '10px',
          paddingRight: '10px'
        }}
      >
        <Outlet />
      </main>

      {/* Footer */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#ffffff',
          boxShadow: '0 -2px 5px rgba(0,0,0,0.05)'
        }}
      >
        <DepartmentFooter />
      </div>

      {/* Live Chat Integration */}
      <TawkToChat />
    </div>
  );
};

export default DepartmentLayout;
