import React from 'react';
import styled, { keyframes } from 'styled-components';

// Animations
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideUp = keyframes`
  from { 
    opacity: 0;
    transform: translateY(20px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
`;

// Styled components
const AboutContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  background: linear-gradient(135deg, #ffffff 0%, #f5faf7 100%);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #333;

  @media (max-width: 768px) {
    padding: 30px 15px;
  }
`;

const AboutHeader = styled.div`
  text-align: center;
  margin-bottom: 50px;
  padding: 30px 0;
  background-color: rgba(46, 125, 50, 0.05);
  border-radius: 12px;
  border-bottom: 4px solid #2e7d32;

  @media (max-width: 768px) {
    margin-bottom: 30px;
    padding: 20px 0;
  }
`;

const AboutTitle = styled.h1`
  font-size: 2.8rem;
  color: #2e7d32;
  margin-bottom: 15px;
  animation: ${fadeIn} 1s ease-out;
  font-weight: 700;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const AboutSubtitle = styled.p`
  font-size: 1.3rem;
  color: #666;
  animation: ${slideUp} 0.8s ease-out;
  animation-delay: 0.3s;
  animation-fill-mode: both;

  @media (max-width: 768px) {
    font-size: 1.1rem;
  }
`;

const AboutContent = styled.div`
  animation: ${fadeIn} 1s ease-out;
  animation-delay: 0.5s;
  animation-fill-mode: both;
`;

const AboutSection = styled.section`
  margin-bottom: 50px;
  padding: 30px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 768px) {
    padding: 20px;
    margin-bottom: 30px;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.8rem;
  color: #2e7d32;
  margin-bottom: 20px;
  position: relative;
  padding-bottom: 10px;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 60px;
    height: 3px;
    background-color: #2e7d32;
  }

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const SectionText = styled.p`
  font-size: 1.1rem;
  line-height: 1.6;
  color: #555;

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const StepsContainer = styled.div`
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 30px;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const StepCard = styled.div`
  flex: 1;
  min-width: 250px;
  padding: 25px;
  background-color: white;
  border-radius: 10px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  text-align: center;
  transition: all 0.3s ease;
  border-top: 4px solid #2e7d32;

  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    animation: ${pulse} 1s ease infinite;
  }

  @media (max-width: 768px) {
    margin-bottom: 20px;
  }
`;

const StepNumber = styled.div`
  width: 50px;
  height: 50px;
  margin: 0 auto 20px;
  background-color: #2e7d32;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  animation: ${float} 3s ease-in-out infinite;
`;

const StepTitle = styled.h3`
  font-size: 1.3rem;
  color: #2e7d32;
  margin-bottom: 15px;
`;

const StepText = styled.p`
  font-size: 1rem;
  color: #666;
  line-height: 1.5;
`;

const CommitmentList = styled.ul`
  list-style-type: none;
  padding: 0;
`;

const CommitmentItem = styled.li`
  padding: 15px 0 15px 30px;
  font-size: 1.1rem;
  position: relative;
  line-height: 1.6;
  border-bottom: 1px solid #eee;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(10px);
    color: #2e7d32;
  }

  &::before {
    content: '✓';
    position: absolute;
    left: 0;
    color: #2e7d32;
    font-weight: bold;
  }

  @media (max-width: 768px) {
    font-size: 1rem;
    padding: 10px 0 10px 25px;
  }
`;

const AboutFooter = styled.div`
  text-align: center;
  margin-top: 50px;
  padding: 20px;
  background-color: rgba(46, 125, 50, 0.05);
  border-radius: 12px;
  animation: ${fadeIn} 1s ease-out;
  animation-delay: 0.7s;
  animation-fill-mode: both;

  p {
    font-size: 1.1rem;
    color: #2e7d32;
    font-weight: 500;
  }

  @media (max-width: 768px) {
    margin-top: 30px;
    padding: 15px;

    p {
      font-size: 1rem;
    }
  }
`;

const About = () => {
  return (
    <AboutContainer>
      <AboutHeader>
        <AboutTitle>Village Complaints Portal</AboutTitle>
        <AboutSubtitle>Your voice matters in our community</AboutSubtitle>
      </AboutHeader>

      <AboutContent>
        <AboutSection>
          <SectionTitle>About This Portal</SectionTitle>
          <SectionText>
            Our Village Complaints Portal is a dedicated platform for residents to report issues,
            concerns, and suggestions regarding our village community. We believe in transparent
            and efficient problem resolution.
          </SectionText>
        </AboutSection>

        <AboutSection>
          <SectionTitle>How It Works</SectionTitle>
          <StepsContainer>
            <StepCard>
              <StepNumber>1</StepNumber>
              <StepTitle>Submit Complaint</StepTitle>
              <StepText>Fill out the simple complaint form with details of your issue.</StepText>
            </StepCard>
            <StepCard>
              <StepNumber>2</StepNumber>
              <StepTitle>Review Process</StepTitle>
              <StepText>Our team verifies and categorizes your complaint.</StepText>
            </StepCard>
            <StepCard>
              <StepNumber>3</StepNumber>
              <StepTitle>Resolution</StepTitle>
              <StepText>Appropriate authorities work to resolve the issue.</StepText>
            </StepCard>
          </StepsContainer>
        </AboutSection>

        <AboutSection>
          <SectionTitle>Our Commitment</SectionTitle>
          <CommitmentList>
            <CommitmentItem>Quick response to all valid complaints</CommitmentItem>
            <CommitmentItem>Transparent tracking of complaint status</CommitmentItem>
            <CommitmentItem>Regular updates on resolution progress</CommitmentItem>
            <CommitmentItem>Confidentiality of complainant information</CommitmentItem>
          </CommitmentList>
        </AboutSection>
      </AboutContent>

      <AboutFooter>
        <p>Have questions? Contact our support team at complaints@ourvillage.gov</p>
      </AboutFooter>
    </AboutContainer>
  );
};

export default About;