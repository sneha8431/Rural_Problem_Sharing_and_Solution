import React, { useState } from 'react';
import axios from 'axios';
import styled, { keyframes } from 'styled-components';

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

// Styled components
const Container = styled.div`
  max-width: 400px;
  margin: 2rem auto;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 20px rgba(46, 125, 50, 0.1);
  animation: ${fadeIn} 0.5s ease-out;
  border: 1px solid rgba(46, 125, 50, 0.1);

  @media (max-width: 480px) {
    padding: 1.5rem;
    margin: 1rem;
  }
`;

const Title = styled.h2`
  color: #2e7d32;
  text-align: center;
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
  position: relative;

  &:after {
    content: '';
    display: block;
    width: 60px;
    height: 4px;
    background: linear-gradient(to right, #2e7d32, #4caf50);
    margin: 0.5rem auto 0;
    border-radius: 2px;
  }
`;

const Message = styled.p`
  color: ${props => props.error ? '#d32f2f' : '#2e7d32'};
  background: ${props => props.error ? 'rgba(211, 47, 47, 0.1)' : 'rgba(46, 125, 50, 0.1)'};
  padding: 0.8rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  text-align: center;
  animation: ${fadeIn} 0.3s ease-out;
  border-left: 4px solid ${props => props.error ? '#d32f2f' : '#2e7d32'};
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Label = styled.label`
  color: #2e7d32;
  font-weight: 500;
  margin-bottom: -0.5rem;
  display: block;
  font-size: 0.95rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 1rem;
  transition: all 0.3s ease;
  margin-bottom: 0.5rem;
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

const Button = styled.button`
  background: linear-gradient(to right, #2e7d32, #4caf50);
  color: white;
  border: none;
  padding: 0.8rem;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 0.5rem;
  box-shadow: 0 4px 6px rgba(46, 125, 50, 0.1);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 10px rgba(46, 125, 50, 0.15);
    animation: ${pulse} 1s infinite;
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    background: #a5d6a7;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
    animation: none;
  }
`;

const ErrorInput = styled(Input)`
  border-color: #d32f2f;
  animation: ${shake} 0.5s ease;

  &:focus {
    border-color: #d32f2f;
    box-shadow: 0 0 0 3px rgba(211, 47, 47, 0.2);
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

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:8000/api/user/send-code', { email });
      setMessage('Verification code sent to your email (code: ' + res.data.code + ')');
      setCodeSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Error sending code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    try {
      const res = await axios.post('http://localhost:8000/api/user/forgot-password', {
        email,
        code,
        newPassword,
        confirmPassword,
      });
      setMessage(res.data.message);
      setEmail('');
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
      setCodeSent(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error resetting password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container>
      <Title>Forgot Password</Title>
      {message && <Message>{message}</Message>}
      {error && <Message error>{error}</Message>}

      {!codeSent ? (
        <Form onSubmit={handleSendCode}>
          <Label>Email:</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Enter your email address"
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner /> Sending...
              </>
            ) : 'Send Verification Code'}
          </Button>
        </Form>
      ) : (
        <Form onSubmit={handleResetPassword}>
          <Label>Verification Code:</Label>
          <Input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            placeholder="Enter the verification code"
          />

          <Label>New Password:</Label>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="Enter new password"
          />

          <Label>Confirm Password:</Label>
          {error === 'Passwords do not match' ? (
            <ErrorInput
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirm your new password"
            />
          ) : (
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirm your new password"
            />
          )}

          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner /> Resetting...
              </>
            ) : 'Reset Password'}
          </Button>
        </Form>
      )}
    </Container>
  );
};

export default ForgotPassword;