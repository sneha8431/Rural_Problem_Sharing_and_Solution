import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import About from './pages/About';
import Services from './pages/Services';
import Contact from './pages/Contact';
import Register from './pages/Register';
import Login from './pages/Login';
import './App.css';
import ForgotPassword from './pages/ForgotPassword';
import UserLayout from './userLayoutPages/UserLayout';
import Dashboard from './userLayoutPages/Dashboard';
import ComplaintAdd from './userLayoutPages/ComplaintAdd';
import ComplaintView from './userLayoutPages/ComplaintView';
import AdminLayout from './adminLayoutPages/AdminLayout';
import AdminDashboard from './adminLayoutPages/AdminDashboard';
import ComplaintsView from './adminLayoutPages/ComplaintsView';
import DepartmentDashboard from './departmentPages/DepartmentDashboard';
import { DepartmentLayout } from './departmentPages/DepartmentLayout';
import OfficerDashboard from './departmentPages/Officer';
import AdminProfile from './adminLayoutPages/AdminProfile';
import AdminContactMessages from './adminLayoutPages/ContactMessages';
import MyComplaints from './userLayoutPages/MyComplaints';
import AdminStats from './adminLayoutPages/AdminStats';
import DepartmentStats from './departmentPages/DepartmentStats';
import AdminCreateNotification from './adminLayoutPages/AdminCreateNotification';
import OfficerNotifications from './departmentPages/OfficerNotifications';







function App() {
  return (
    <Routes>
      {/* Public routes with Layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* User routes with UserLayout - not nested inside Layout */}
      <Route path="/user" element={<UserLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="complaint" element={<ComplaintAdd />} />
        <Route path='mycomplaints' element={<MyComplaints />} />
        <Route path='complaintview' element={<ComplaintView />} />
        
        

        {/* Add other user routes here */}
      </Route>

      {/* Admin routes can be added here in a similar way if needed */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path='profile' element={<AdminProfile />} />
        <Route index element={<AdminProfile />} />
        <Route path="stats" element={<AdminStats />} />
        <Route path='dashboard' element={<AdminDashboard />} />
        <Route path='contactmessages' element={<AdminContactMessages />} />
      
        <Route path='complaintsview' element={<ComplaintsView />} />
        <Route path='admincreatenotification' element={<AdminCreateNotification />} />
        
        
        {/* Add other admin routes here */}
      
      
      
      </Route>


      <Route path="/department" element={<DepartmentLayout />}>
      <Route path='dashboard' element={<OfficerDashboard />} />
      <Route index element={<OfficerDashboard />} />
      <Route path='stats' element={<DepartmentStats />} />
      <Route path='mycomplaints' element={<DepartmentDashboard />} />
      <Route path='officernotifications' element={<OfficerNotifications />} />
      
      
      {/* Add other department routes here */}
      
      
      
     
      
      </Route>


    </Routes>
  );
}

export default App;