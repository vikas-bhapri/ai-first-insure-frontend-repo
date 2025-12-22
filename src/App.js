/**
 * Main App Component
 * React Router setup and authentication flow
 */
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container, Navbar, Nav, Button } from 'react-bootstrap';
import LoginForm from './components/auth/LoginForm';
import CustomerDashboard from './components/dashboards/CustomerDashboard';
import UnderwriterDashboard from './components/dashboards/UnderwriterDashboard';
import AdjusterDashboard from './components/dashboards/AdjusterDashboard';
import SIUDashboard from './components/dashboards/SIUDashboard';
import GetQuote from './components/customer/GetQuote';
import FileClaim from './components/customer/FileClaim';
import ViewClaims from './components/customer/ViewClaims';
import ClaimDetails from './components/customer/ClaimDetails';
import ReviewClaims from './components/adjuster/ReviewClaims';
import { authAPI } from './services/api';
import eyLogo from './assets/images/EY_logo_6.gif';
import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/styles/fonts.css';
import './assets/styles/ey-theme.css';
import './assets/styles/custom-theme.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('access_token');
    const role = localStorage.getItem('user_role');

    if (token && role) {
      try {
        // Verify token is still valid
        await authAPI.verifyToken();
        setIsAuthenticated(true);
        setUserRole(role);
      } catch (error) {
        // Token invalid, clear storage
        handleLogout();
      }
    }
    setLoading(false);
  };

  const handleLogin = (role) => {
    setIsAuthenticated(true);
    setUserRole(role);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_info');
    setIsAuthenticated(false);
    setUserRole(null);
  };

  // Protected Route Component
  const ProtectedRoute = ({ children, requiredRole }) => {
    if (loading) {
      return <Container className="mt-5"><h3>Loading...</h3></Container>;
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }

    if (requiredRole && userRole !== requiredRole) {
      return <Navigate to={`/dashboard/${userRole}`} />;
    }

    return children;
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <h3>Loading...</h3>
      </Container>
    );
  }

  return (
    <Router>
      {/* Navigation Bar */}
      {isAuthenticated && (
        <Navbar bg="dark" variant="dark" expand="lg" className="shadow-sm">
          <Container fluid style={{ paddingLeft: '5px', paddingRight: '5px' }}>
            <Navbar.Brand href="/" className="fw-bold d-flex align-items-center">
              <img src={eyLogo} alt="EY" style={{ height: '40px', marginRight: '15px' }} />
              <span style={{ color: 'var(--ey-yellow, #FFE600)' }}>AI-First-Insure</span>
            </Navbar.Brand>
            <Navbar.Toggle />
            <Navbar.Collapse className="justify-content-end">
              <Nav>
                <Navbar.Text className="me-3">
                  Role: <strong className="text-capitalize" style={{ color: 'var(--ey-yellow, #FFE600)' }}>{userRole}</strong>
                </Navbar.Text>
                <Button variant="warning" size="sm" onClick={handleLogout} style={{ backgroundColor: 'var(--ey-yellow, #FFE600)', color: 'var(--ey-dark, #2E2E38)', border: 'none', fontWeight: '600' }}>
                  Logout
                </Button>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>
      )}

      {/* Routes */}
      <Routes>
        {/* Login Route */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={`/dashboard/${userRole}`} />
            ) : (
              <LoginForm onLoginSuccess={handleLogin} />
            )
          }
        />

        {/* Dashboard Routes - Role-based */}
        <Route
          path="/dashboard/customer"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/get-quote"
          element={
            <ProtectedRoute requiredRole="customer">
              <GetQuote />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/file-claim"
          element={
            <ProtectedRoute requiredRole="customer">
              <FileClaim />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/claims"
          element={
            <ProtectedRoute requiredRole="customer">
              <ViewClaims />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/claims/:claimId"
          element={
            <ProtectedRoute requiredRole="customer">
              <ClaimDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/underwriter"
          element={
            <ProtectedRoute requiredRole="underwriter">
              <UnderwriterDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/adjuster"
          element={
            <ProtectedRoute requiredRole="adjuster">
              <AdjusterDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/adjuster/review-claims"
          element={
            <ProtectedRoute requiredRole="adjuster">
              <ReviewClaims />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/siu"
          element={
            <ProtectedRoute requiredRole="siu">
              <SIUDashboard />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to={`/dashboard/${userRole}`} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
