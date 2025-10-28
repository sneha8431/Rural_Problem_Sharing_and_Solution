import React, { useState } from 'react';
import { useNavigate, Link, data } from 'react-router-dom';
import axios from 'axios';
import styled, { keyframes } from 'styled-components';

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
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
const LoginContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #ffffff 0%, #f5faf7 100%);
  padding: 20px;
`;

const LoginCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 100, 0, 0.1);
  width: 100%;
  max-width: 450px;
  padding: 40px;
  animation: ${fadeIn} 0.6s ease-out;
  border: 1px solid rgba(0, 128, 0, 0.1);

  @media (max-width: 576px) {
    padding: 30px 20px;
    border-radius: 12px;
  }
`;

const LoginHeader = styled.div`
  text-align: center;
  margin-bottom: 30px;
`;

const LoginTitle = styled.h2`
  color: #2e7d32;
  font-size: 28px;
  margin-bottom: 8px;
  font-weight: 600;
`;

const LoginSubtitle = styled.p`
  color: #666;
  font-size: 16px;
  margin: 0;
`;

const ErrorMessage = styled.div`
  background-color: #ffebee;
  color: #d32f2f;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  border-left: 4px solid #d32f2f;
  animation: ${shake} 0.5s ease;
`;

const LoginForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const FormLabel = styled.label`
  color: #2e7d32;
  font-weight: 500;
  margin-bottom: 8px;
  font-size: 14px;
`;

const FormInput = styled.input`
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
  background-color: #f9f9f9;

  &:focus {
    border-color: #2e7d32;
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.2);
    outline: none;
    background-color: white;
  }

  &:hover {
    border-color: #bdbdbd;
  }

  &::placeholder {
    color: #9e9e9e;
  }
`;

const InputError = styled(FormInput)`
  border-color: #d32f2f;
  animation: ${shake} 0.5s ease;

  &:focus {
    border-color: #d32f2f;
    box-shadow: 0 0 0 3px rgba(211, 47, 47, 0.2);
  }
`;

const ErrorText = styled.span`
  color: #d32f2f;
  font-size: 13px;
  margin-top: 5px;
`;

const FormOptions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -10px;
`;

const RememberMe = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const RememberCheckbox = styled.input`
  accent-color: #2e7d32;
  width: 16px;
  height: 16px;
  cursor: pointer;
`;

const ForgotPassword = styled(Link)`
  color: #2e7d32;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s ease;

  &:hover {
    color: #1b5e20;
    text-decoration: underline;
  }
`;

const LoginButton = styled.button`
  background-color: #2e7d32;
  color: white;
  border: none;
  padding: 14px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 10px;

  &:hover {
    background-color: #1b5e20;
    animation: ${pulse} 1s infinite;
    box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
  }

  &:active {
    transform: scale(0.98);
  }

  &:disabled {
    background-color: #81c784;
    cursor: not-allowed;
    animation: none;
  }
`;

const Spinner = styled.span`
  width: 18px;
  height: 18px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: ${spin} 1s ease-in-out infinite;
`;

const LoginFooter = styled.div`
  text-align: center;
  margin-top: 25px;
  color: #666;
  font-size: 14px;
`;

const RegisterLink = styled(Link)`
  color: #2e7d32;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;

  &:hover {
    color: #1b5e20;
    text-decoration: underline;
  }
`;

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    console.log(e.target.value)
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (loginError) setLoginError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!validateForm()) return;
    setIsSubmitting(true);
    setLoginError('');
  
    try {
      console.log('Submitting login with:', formData);
      const response = await axios.post('http://localhost:8000/api/user/login', {
        email: formData.email.toLowerCase().trim(),
        password: formData.password
      });
      
      console.log('Login response:', response.data);
      localStorage.setItem('token', data.token);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("userId", response.data.user.id);
      localStorage.setItem("depId", response.data.user.department);
      
      // Normalize role to lowercase for comparison
      const userRole = response.data.user.role.toLowerCase();
      
      if (userRole === 'user') {
        navigate('/user/dashboard');
      } else if (userRole === 'admin') {
        navigate('/admin/profile');
      } else if (userRole === 'department' || userRole === 'officer') {
        navigate('/department/dashboard');
      } else {
        setLoginError('Unauthorized role');
      }
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Login failed. Please try again.';
 
      if (error.response) {
        console.error('Server response:', error.response.data);
        errorMessage = error.response.data.message || errorMessage;
      } else if (error.request) {
        console.error('No response received:', error.request);
        errorMessage = 'Network error. Please check your connection.';
      }
  
      setLoginError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LoginContainer>
      <LoginCard>
        <LoginHeader>
          <LoginTitle>Welcome Back</LoginTitle>
          <LoginSubtitle>Sign in to your account</LoginSubtitle>
        </LoginHeader>

        {loginError && <ErrorMessage>{loginError}</ErrorMessage>}

        <LoginForm onSubmit={handleSubmit}>
          <FormGroup>
            <FormLabel htmlFor="email">Email Address</FormLabel>
            {errors.email ? (
              <InputError
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
            ) : (
              <FormInput
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
            )}
            {errors.email && <ErrorText>{errors.email}</ErrorText>}
          </FormGroup>

          <FormGroup>
            <FormLabel htmlFor="password">Password</FormLabel>
            {errors.password ? (
              <InputError
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
              />
            ) : (
              <FormInput
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
              />
            )}
            {errors.password && <ErrorText>{errors.password}</ErrorText>}
          </FormGroup>

          <FormOptions>
            
            <ForgotPassword to="/forgot-password">Forgot password?</ForgotPassword>
          </FormOptions>

          <LoginButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner /> Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </LoginButton>
        </LoginForm>

        <LoginFooter>
          <p>Don't have an account? <RegisterLink to="/register">Sign up</RegisterLink></p>
        </LoginFooter>
      </LoginCard>
    </LoginContainer>
  );
};

export default Login;