/**
 * Login Component
 * Handles user authentication with JWT
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { authAPI } from '../../services/api';
import eyLogo from '../../assets/images/EY_logo_6.gif';

const LoginForm = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Call login API
      console.log('Attempting login...');
      const response = await authAPI.login(formData.username, formData.password);
      console.log('Login response:', response.data);
      
      // Store JWT token and user info in localStorage
      const { access_token, role, user } = response.data;
      console.log('Storing token and redirecting to:', `/dashboard/${role}`);
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('user_role', role);
      localStorage.setItem('user_info', JSON.stringify(user));

      // Update App state and redirect to role-specific dashboard
      onLoginSuccess(role);
      navigate(`/dashboard/${role}`);
    } catch (err) {
      console.error('Login error:', err);
      setError(
        err.response?.data?.error || 'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <img src={eyLogo} alt="EY Logo" style={{ height: '60px', marginBottom: '20px' }} />
                <h2 className="fw-bold mb-3">AI-First-Insure</h2>
                <h5 className="text-primary mb-3">Revolutionizing Insurance with Artificial Intelligence</h5>
                <p className="text-muted mb-2" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                  Experience the future of insurance powered by cutting-edge AI technology. Our intelligent platform streamlines policy management, 
                  accelerates claims processing, and provides real-time risk assessment to deliver faster, smarter, and more personalized insurance solutions.
                </p>
                <p className="text-muted small">Sign in to access your AI-powered insurance dashboard</p>
              </div>

              {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter username"
                    required
                    autoFocus
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    required
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </Form>

              <div className="mt-4">
                <Card className="bg-light">
                  <Card.Body className="p-3">
                    <small className="text-muted">
                      <strong>Demo Credentials:</strong>
                      <br />
                      Customer: customer1 / password123
                      <br />
                      Underwriter: underwriter1 / password123
                      <br />
                      Adjuster: adjuster1 / password123
                      <br />
                      SIU: siu1 / password123
                    </small>
                  </Card.Body>
                </Card>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LoginForm;
