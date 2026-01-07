/**
 * Main App Component
 * React Router setup and authentication flow
 */
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container, Navbar, Nav, Button } from 'react-bootstrap';
import LoginForm from './components/auth/LoginForm';
import Register from './components/auth/Register';
import HomePage from './components/common/HomePage';
import CustomerDashboard from './components/dashboards/CustomerDashboard';
import UnderwriterDashboard from './components/dashboards/UnderwriterDashboard';
import AdjusterDashboard from './components/dashboards/AdjusterDashboard';
import SIUDashboard from './components/dashboards/SIUDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import GetQuote from './components/customer/GetQuote';
import FileClaim from './components/customer/FileClaim';
import ViewClaims from './components/customer/ViewClaims';
import ViewQuotes from './components/customer/ViewQuotes';
import ClaimDetails from './components/customer/ClaimDetails';
import ViewPolicies from './components/customer/ViewPolicies';
import ReviewClaims from './components/adjuster/ReviewClaims';
import ReviewQuotes from './components/underwriter/ReviewQuotes';
import ChatAgent from './components/ChatAgent';
import eyLogo from './assets/images/EY_logo_6.gif';
import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/styles/fonts.css';
import './assets/styles/ey-theme.css';
import './assets/styles/custom-theme.css';
import './assets/styles/app-components.css';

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
      // Set authenticated state from localStorage
      // Token verification happens on protected API calls
      setIsAuthenticated(true);
      setUserRole(role);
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
    console.log('[ProtectedRoute] Loading:', loading, 'Auth:', isAuthenticated, 'UserRole:', userRole, 'RequiredRole:', requiredRole);
    
    if (loading) {
      return <Container className="mt-5"><h3>Loading...</h3></Container>;
    }

    if (!isAuthenticated) {
      console.log('[ProtectedRoute] Not authenticated, redirecting to login');
      return <Navigate to="/login" />;
    }

    // Allow admin to access all routes, or check if user has required role
    if (requiredRole && userRole !== requiredRole && userRole !== 'admin') {
      console.log('[ProtectedRoute] Role mismatch, redirecting to dashboard');
      return <Navigate to={`/dashboard/${userRole}`} />;
    }

    console.log('[ProtectedRoute] Access granted');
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
            <Navbar.Brand href="/home" className="fw-bold d-flex align-items-center">
              <img src={eyLogo} alt="EY" style={{ height: '40px', marginRight: '15px' }} />
              <span style={{ color: 'var(--ey-yellow, #FFE600)' }}>AI-First-Insure</span>
            </Navbar.Brand>
            <Navbar.Toggle />
            <Navbar.Collapse className="justify-content-end">
              <Nav className="align-items-center">
                <Navbar.Text className="me-3">
                  <span style={{ color: 'white' }}>Welcome, </span>
                  <strong style={{ color: 'var(--ey-yellow, #FFE600)' }}>
                    {JSON.parse(localStorage.getItem('user') || '{}').firstName} {JSON.parse(localStorage.getItem('user') || '{}').lastName}
                  </strong>
                  <span 
                    className="ms-2 text-capitalize" 
                    style={{ 
                      backgroundColor: 'var(--ey-yellow, #FFE600)', 
                      color: 'var(--ey-dark, #2E2E38)', 
                      padding: '4px 12px', 
                      borderRadius: '12px',
                      fontSize: '0.85rem',
                      fontWeight: '600'
                    }}
                  >
                    {userRole}
                  </span>
                </Navbar.Text>
                <Button variant="warning" size="sm" onClick={handleLogout} style={{ backgroundColor: 'var(--ey-yellow, #FFE600)', color: 'var(--ey-dark, #2E2E38)', border: 'none', fontWeight: '600' }}>
                  LOGOUT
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
              <Navigate to="/home" />
            ) : (
              <LoginForm onLoginSuccess={handleLogin} />
            )
          }
        />

        {/* Registration Route */}
        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to="/home" />
            ) : (
              <Register />
            )
          }
        />

        {/* Home Page - Landing page after login */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        {/* Dashboard Routes - Role-based */}
        <Route
          path="/customer"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/customer"
          element={<Navigate to="/customer" replace />}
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
          path="/customer/quotes"
          element={
            <ProtectedRoute requiredRole="customer">
              <ViewQuotes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/chat-agent"
          element={
            <ProtectedRoute requiredRole="customer">
              <ChatAgent />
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
          path="/customer/policies"
          element={
            <ProtectedRoute requiredRole="customer">
              <ViewPolicies />
            </ProtectedRoute>
          }
        />

        <Route
          path="/underwriter"
          element={
            <ProtectedRoute requiredRole="underwriter">
              <UnderwriterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/underwriter"
          element={<Navigate to="/underwriter" replace />}
        />

        <Route
          path="/underwriter/review-quotes"
          element={
            <ProtectedRoute requiredRole="underwriter">
              <ReviewQuotes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/adjuster"
          element={
            <ProtectedRoute requiredRole="adjuster">
              <AdjusterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/adjuster"
          element={<Navigate to="/adjuster" replace />}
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
          path="/siu"
          element={
            <ProtectedRoute requiredRole="siu">
              <SIUDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/siu"
          element={<Navigate to="/siu" replace />}
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin"
          element={<Navigate to="/admin" replace />}
        />

        {/* Default Route */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/home" />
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
