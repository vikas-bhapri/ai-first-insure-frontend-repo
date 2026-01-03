/**
 * Underwriter Dashboard - EY Themed
 * Underwriter workflows: review submissions, eligibility checks, policy issuance
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { underwriterAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const UnderwriterDashboard = () => {
  const navigate = useNavigate();
  const [userInfo] = useState(() => {
    const stored = localStorage.getItem('user_info');
    return stored ? JSON.parse(stored) : {};
  });
  const [stats, setStats] = useState({
    pending_quotes: 0,
    approved_today: 0,
    high_risk_quotes: 0
  });

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const response = await underwriterAPI.getDashboardStats();
      console.log('📊 Dashboard stats:', response.data);
      setStats(response.data);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      // Set default values on error
      setStats({
        pending_quotes: 0,
        approved_today: 0,
        high_risk_quotes: 0
      });
    }
  };

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Welcome Header */}
      <div className="mb-4 p-4 rounded shadow-sm page-header-purple">
        <h2 className="mb-1 fw-bold page-title">
          Underwriter Dashboard
        </h2>
        <p className="text-muted mb-0 d-flex align-items-center">
          <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
          <span>Welcome, {userInfo.first_name || 'Underwriter'}! AI-assisted risk assessment ready</span>
        </p>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-warning">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Pending Applications
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-warning">{stats.pending_quotes}</h1>
                  <p className="text-muted mb-0 mt-2 stat-subtitle">Awaiting review</p>
                </div>
                <div className="rounded-circle p-3 stat-icon-warning">
                  <span className="icon-emoji-lg">⏳</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-success">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Approved Today
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-success">{stats.approved_today}</h1>
                  <p className="text-muted mb-0 mt-2 stat-subtitle">Policies issued</p>
                </div>
                <div className="rounded-circle p-3 stat-icon-success">
                  <span className="icon-emoji-lg">✅</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-danger">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    High Risk Cases
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-danger">{stats.high_risk_quotes}</h1>
                  <p className="text-muted mb-0 mt-2 stat-subtitle">Requiring attention</p>
                </div>
                <div className="rounded-circle p-3 stat-icon-danger">
                  <span className="icon-emoji-lg">⚠️</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* AI Tools Section */}
      <Row>
        <Col>
          <Card className="shadow-sm border-0 bg-gradient-gray">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0 fw-bold">
                  <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
                  Quick Actions
                </h4>
                <Button 
                  variant="primary"
                  onClick={() => navigate('/underwriter/review-quotes')}
                  className="d-flex align-items-center btn-ey-yellow"
                >
                  📋 Review Quotes
                </Button>
              </div>
              <Row className="g-3">
                <Col md={6}>
                  <div className="p-3 rounded bg-light-purple-bordered">
                    <h6 className="fw-bold mb-2">🎯 Risk Assessment</h6>
                    <p className="text-muted small mb-0">AI-powered analysis of applicant risk profiles</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="p-3 rounded bg-light-yellow-bordered">
                    <h6 className="fw-bold mb-2">📊 Document Analysis</h6>
                    <p className="text-muted small mb-0">Automated review of application documents</p>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default UnderwriterDashboard;
