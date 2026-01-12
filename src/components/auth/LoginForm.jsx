/**
 * Login Component
 * Handles user authentication with JWT
 */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
      // Call SQL Server authentication API
      console.log('Attempting SQL Server login...');
      const response = await authAPI.login(formData.username, formData.password);
      console.log('Login response:', response.data);
      
      // Store JWT token, user info, and permissions in localStorage
      const { access_token, role, user, permissions } = response.data;
      console.log('Storing token and redirecting to: /home');
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('role', role);
      localStorage.setItem('user_role', role);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('user_info', JSON.stringify(user));
      localStorage.setItem('user_permissions', JSON.stringify(permissions || []));

      // Update App state and redirect to home page
      onLoginSuccess(role);
      navigate('/home');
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
                <img src={eyLogo} alt="EY Logo" className="logo-height-60" />
                <h2 className="fw-bold mb-3">AI-First-Insure</h2>
                <h5 className="text-primary mb-3">Revolutionizing Insurance with Artificial Intelligence</h5>
                <p className="text-muted mb-2 text-login-subtitle">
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

                {/* OR Divider */}
                <div className="d-flex align-items-center my-3">
                  <hr className="flex-grow-1" />
                  <span className="px-3 text-muted small">OR</span>
                  <hr className="flex-grow-1" />
                </div>

                {/* SSO Login - Coming Soon */}
                <Button
                  variant="outline-secondary"
                  className="w-100"
                  disabled
                  style={{ cursor: 'not-allowed', opacity: 0.6 }}
                >
                  <i className="bi bi-building me-2"></i>
                  SSO Login
                  <span className="badge bg-secondary ms-2 small">Coming Soon</span>
                </Button>

                <div className="text-center mt-3">
                  <small>
                    Don't have an account?{' '}
                    <Link to="/register" className="text-decoration-none">
                      Register here
                    </Link>
                  </small>
                </div>
              </Form>

              <div className="mt-4">
                <Card className="bg-light">
                  <Card.Body className="p-3">
                    <small className="text-muted">
                      <strong>Test Account:</strong>
                      <br />
                      Username: alice / SecurePass123!
                      <br />
                      Role: Underwriter
                      <br />
                      <em className="d-block mt-2">Or create a new account using the registration link above</em>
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
