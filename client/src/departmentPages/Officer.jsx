import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styled, { keyframes } from 'styled-components';

// Animations
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideIn = keyframes`
  from { 
    opacity: 0;
    transform: translateX(20px);
  }
  to { 
    opacity: 1;
    transform: translateX(0);
  }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
`;

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

// Styled components
const DashboardContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: #f5faf7;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const DashboardSidebar = styled.div`
  width: 280px;
  background: white;
  padding: 2rem 1rem;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;

  @media (max-width: 768px) {
    width: 100%;
    padding: 1rem;
  }
`;

const UserCard = styled.div`
  text-align: center;
  margin-bottom: 2rem;
  animation: ${fadeIn} 0.5s ease-out;
`;

const UserAvatar = styled.img`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #e8f5e9;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
  }
`;

const UserName = styled.h3`
  margin: 1rem 0 0.5rem;
  color: #2e7d32;
  font-size: 1.3rem;
`;

const UserEmail = styled.p`
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 1rem;
`;

const UserStatus = styled.div`
  display: flex;
  justify-content: center;
`;

const RoleBadge = styled.span`
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  background-color: ${props => 
    props.role === 'admin' ? '#d32f2f' : 
    props.role === 'department' ? '#1976d2' : '#2e7d32'};
  color: white;
`;

const DashboardNav = styled.nav`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;
 
const NavButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.8rem 1rem;
  border: none;
  background: ${props => props.active ? '#e8f5e9' : 'transparent'};
  color: ${props => props.active ? '#2e7d32' : '#555'};
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  text-align: left;
  font-size: 0.95rem;

  &:hover {
    background: #e8f5e9;
    color: #2e7d32;
    transform: translateX(5px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
  }

  i {
    width: 20px;
    text-align: center;
  }
`;

const LogoutButton = styled(NavButton)`
  color: #d32f2f;
  margin-top: 1rem;

  &:hover {
    background: #ffebee;
    color: #d32f2f;
  }
`;

const DashboardContent = styled.div`
  flex: 1;
  padding: 2rem;
  animation: ${fadeIn} 0.5s ease-out;

  @media (max-width: 768px) {
    padding: 1.5rem;
  }
`;

const ErrorMessage = styled.div`
  background-color: #ffebee;
  color: #d32f2f;
  padding: 0.8rem 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  animation: ${fadeIn} 0.3s ease-out;
  border-left: 4px solid #d32f2f;

  i {
    font-size: 1.2rem;
  }
`;

const ContentSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  animation: ${slideIn} 0.4s ease-out;

  h2 {
    color: #2e7d32;
    margin-bottom: 1.5rem;
    font-size: 1.5rem;
    position: relative;
    padding-bottom: 0.5rem;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 50px;
      height: 3px;
      background-color: #2e7d32;
    }
  }

  @media (max-width: 768px) {
    padding: 1.5rem;
  }
`;

const ProfileInfo = styled.div`
  display: flex;
  gap: 2rem;
  align-items: center;

  @media (max-width: 576px) {
    flex-direction: column;
    text-align: center;
  }
`;

const ProfileAvatar = styled.div`
  img {
    width: 150px;
    height: 150px;
    border-radius: 50%;
    object-fit: cover;
    border: 4px solid #e8f5e9;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  }
`;

const ProfileDetails = styled.div`
  flex: 1;

  p {
    margin-bottom: 0.8rem;
    line-height: 1.5;
    color: #444;

    strong {
      color: #2e7d32;
      font-weight: 600;
      display: inline-block;
      min-width: 100px;
    }
  }
`;

const EditButton = styled.button`
  background-color: #2e7d32;
  color: white;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 1.5rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background-color: #1b5e20;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(46, 125, 50, 0.2);
  }

  &:disabled {
    background-color: #a5d6a7;
    cursor: not-allowed;
    transform: none !important;
    box-shadow: none;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;

  label {
    display: block;
    margin-bottom: 0.5rem;
    color: #2e7d32;
    font-weight: 500;
    font-size: 0.95rem;
  }

  input, textarea {
    width: 100%;
    padding: 0.8rem;
    border: 2px solid #e0e0e0;
    border-radius: 6px;
    font-size: 1rem;
    transition: all 0.2s ease;
    background-color: #f9f9f9;

    &:focus {
      border-color: #2e7d32;
      box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
      outline: none;
      background-color: white;
    }

    &:disabled {
      background-color: #f0f0f0;
      cursor: not-allowed;
    }
  }

  textarea {
    min-height: 100px;
    resize: vertical;
  }
`;

const AvatarUpload = styled.div`
  display: flex;
  gap: 1.5rem;
  align-items: center;

  @media (max-width: 576px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const AvatarPreview = styled.div`
  img {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #e8f5e9;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const AvatarUploadControls = styled.div`
  flex: 1;
`;

const AvatarUploadInput = styled.input`
  display: none;
`;

const AvatarUploadLabel = styled.label`
  display: inline-block;
  background-color: #2e7d32;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;

  &:hover {
    background-color: #1b5e20;
  }

  i {
    margin-right: 0.5rem;
  }
`;

const AvatarUploadHint = styled.small`
  display: block;
  color: #666;
  font-size: 0.8rem;
`;

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
`;

const CancelButton = styled.button`
  background-color: #f5f5f5;
  color: #666;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: #e0e0e0;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const SaveButton = styled.button`
  background-color: #2e7d32;
  color: white;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background-color: #1b5e20;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(46, 125, 50, 0.2);
  }

  &:disabled {
    background-color: #a5d6a7;
    cursor: not-allowed;
    transform: none !important;
    box-shadow: none;
  }
`;

const PasswordHint = styled.small`
  display: block;
  color: #666;
  font-size: 0.8rem;
  margin-top: 0.3rem;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: rgba(255, 255, 255, 0.8);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
`;

const Spinner = styled.div`
  width: 40px;
  height: 40px;
  border: 4px solid rgba(46, 125, 50, 0.2);
  border-radius: 50%;
  border-top-color: #2e7d32;
  animation: ${spin} 1s linear infinite;
  margin-bottom: 1rem;
`;

const LoadingText = styled.p`
  color: #2e7d32;
  font-weight: 500;
`;

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    avatar: '/default-avatar.jpg',
    role: 'officer',
    isApproved: false,
    department: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await axios.get(`http://localhost:8000/api/user/profile`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setUserData({
          name: response.data.data.name || '',
          email: response.data.data.email || '',
          phone: response.data.data.phone || '',
          bio: response.data.data.bio || 'Tell us about yourself',
          avatar: response.data.data.avatar || '/default-avatar.jpg',
          role: response.data.data.role || '',
          isApproved: response.data.data.isApproved || false,
          // department: response.data.data.department || ''
        });
      } catch (err) {
        console.error('Failed to fetch user data:', err);
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      try {
        setLoading(true);
        const formData = new FormData();
        formData.append('avatar', file);
        
        const token = localStorage.getItem('token');
        const response = await axios.post(
          `http://localhost:8000/api/user/avatar`, 
          formData, 
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        );

        setUserData(prev => ({ 
          ...prev, 
          avatar: response.data.avatar || prev.avatar 
        }));
        setError('');
      } catch (err) {
        console.error('Failed to upload avatar:', err);
        setError(err.response?.data?.message || 'Failed to upload avatar. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await axios.put(
        `http://localhost:8000/api/user/profile`, 
        userData, 
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setUserData(prev => ({
        ...prev,
        ...response.data.data
      }));
      setIsEditing(false);
      setError('');
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Passwords don't match!");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      await axios.put(
        `http://localhost:8000/api/user/password`, 
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        }, 
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setError('');
      alert('Password changed successfully!');
    } catch (err) {
      console.error('Failed to change password:', err);
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setActiveTab('profile');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (loading && !error) {
    return (
      <LoadingContainer>
        <Spinner />
        <LoadingText>Loading...</LoadingText>
      </LoadingContainer>
    );
  }

  return (
    <DashboardContainer>
      <DashboardSidebar>
        <UserCard>
          <UserAvatar 
            src={`http://localhost:8000${userData.avatar}`}
            alt="User" 
          />
          <UserName>{userData.name}</UserName>
          <UserEmail>{userData.email}</UserEmail>
          <UserStatus>
            <RoleBadge role={userData.role}>
              {userData.role.toUpperCase()}
            </RoleBadge>
          </UserStatus>
        </UserCard>

        <DashboardNav>
          <NavButton 
            active={activeTab === 'profile'}
            onClick={() => setActiveTab('profile')}
            disabled={loading}
          >
            <i className="fas fa-user"></i> Profile
          </NavButton>
          <NavButton 
            active={activeTab === 'edit'}
            onClick={() => {
              setActiveTab('edit');
              setIsEditing(true);
            }}
            disabled={loading}
          >
            <i className="fas fa-edit"></i> Edit Profile
          </NavButton>
          <NavButton 
            active={activeTab === 'password'}
            onClick={() => setActiveTab('password')}
            disabled={loading}
          >
            <i className="fas fa-lock"></i> Change Password
          </NavButton>
          <LogoutButton 
            onClick={handleLogout} 
            disabled={loading}
          >
            <i className="fas fa-sign-out-alt"></i> Logout
          </LogoutButton>
        </DashboardNav>
      </DashboardSidebar>

      <DashboardContent>
        {error && (
          <ErrorMessage>
            <i className="fas fa-exclamation-circle"></i> {error}
          </ErrorMessage>
        )}

        {activeTab === 'profile' && (
          <ContentSection>
            <h2>Officer Profile</h2>
            <ProfileInfo>
              <ProfileAvatar>
                <img 
                  src={`http://localhost:8000${userData.avatar}`}
                  alt="User" 
                />
              </ProfileAvatar>
              <ProfileDetails>
                <p><strong>Name:</strong> {userData.name}</p>
                <p><strong>Email:</strong> {userData.email}</p>
                {userData.phone && <p><strong>Phone:</strong> {userData.phone}</p>}
                <p><strong>Bio:</strong> {userData.bio || 'No bio provided'}</p>
                {/* {userData.department && <p><strong>Department:</strong> {userData.department}</p>} */}
              </ProfileDetails>
            </ProfileInfo>
            <EditButton
              onClick={() => {
                setActiveTab('edit');
                setIsEditing(true);
              }}
              disabled={loading}
            >
              <i className="fas fa-edit"></i> Edit Profile
            </EditButton>
          </ContentSection>
        )}

        {activeTab === 'edit' && (
          <ContentSection>
            <h2>Edit Profile</h2>
            <form onSubmit={handleSubmitProfile}>
              <FormGroup>
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={userData.name}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                />
              </FormGroup>
              <FormGroup>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={userData.email}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                />
              </FormGroup>
              <FormGroup>
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={userData.phone}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </FormGroup>
              <FormGroup>
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={userData.bio}
                  onChange={handleInputChange}
                  rows="4"
                  disabled={loading}
                />
              </FormGroup>
              <FormGroup>
                <label>Profile Picture</label>
                <AvatarUpload>
                  <AvatarPreview>
                    <img 
                      src={`http://localhost:8000${userData.avatar}`}
                      alt="Preview" 
                    />
                  </AvatarPreview>
                  <AvatarUploadControls>
                    <AvatarUploadInput
                      type="file"
                      id="avatarUpload"
                      accept="image/jpeg, image/png, image/webp"
                      onChange={handleImageChange}
                      disabled={loading}
                    />
                    <AvatarUploadLabel htmlFor="avatarUpload" style={{color:"white"}}>
                      <i className="fas fa-camera"></i> Choose Image
                    </AvatarUploadLabel>
                    <AvatarUploadHint>
                      JPEG, PNG, or WebP, max 2MB
                    </AvatarUploadHint>
                  </AvatarUploadControls>
                </AvatarUpload>
              </FormGroup>
              <FormActions>
                <CancelButton 
                  type="button" 
                  onClick={handleCancelEdit}
                  disabled={loading}
                >
                  Cancel
                </CancelButton>
                <SaveButton type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Saving...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i> Save Changes
                    </>
                  )}
                </SaveButton>
              </FormActions>
            </form>
          </ContentSection>
        )}

        {activeTab === 'password' && (
          <ContentSection>
            <h2>Change Password</h2>
            <form onSubmit={handleSubmitPassword}>
              <FormGroup>
                <label>Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  disabled={loading}
                />
              </FormGroup>
              <FormGroup>
                <label>New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength="6"
                  disabled={loading}
                />
                <PasswordHint>
                  Password must be at least 6 characters
                </PasswordHint>
              </FormGroup>
              <FormGroup>
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  disabled={loading}
                />
              </FormGroup>
              <FormActions>
                <SaveButton type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Updating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-key"></i> Change Password
                    </>
                  )}
                </SaveButton>
              </FormActions>
            </form>
          </ContentSection>
        )}
      </DashboardContent>
    </DashboardContainer>
  );
};

export default Dashboard;