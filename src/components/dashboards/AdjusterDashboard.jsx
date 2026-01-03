/**
 * Claims Adjuster Dashboard - EY Themed
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import sparkleIcon from '../../assets/images/sparkle.svg';
import { adjusterAPI } from '../../services/api';

const AdjusterDashboard = () => {
  const navigate = useNavigate();
  const [userInfo] = useState(() => JSON.parse(localStorage.getItem('user_info') || '{}'));
  const [stats, setStats] = useState({
    activeClaims: 0,
    settledToday: 0,
    totalPayout: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await adjusterAPI.getClaims();
      if (response.data && response.data.claims) {
        const claims = response.data.claims;
        const today = new Date().toISOString().split('T')[0];
        
        // Active claims (Submitted or Under Review)
        const activeClaims = claims.filter(c => 
          c.status === 'Submitted' || c.status === 'Under Review'
        ).length;
        
        // Settled today (Approved or Settled today)
        const settledToday = claims.filter(c => {
          if (c.status === 'Approved' || c.status === 'Settled') {
            const updatedDate = c.updated_date ? c.updated_date.split(' ')[0] : null;
            return updatedDate === today;
          }
          return false;
        }).length;
        
        // Total payout this month (Approved + Settled amounts)
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const totalPayout = claims
          .filter(c => {
            if (c.status === 'Approved' || c.status === 'Settled') {
              const updatedDate = c.updated_date ? new Date(c.updated_date) : null;
              return updatedDate && 
                     updatedDate.getMonth() === currentMonth && 
                     updatedDate.getFullYear() === currentYear;
            }
            return false;
          })
          .reduce((sum, c) => sum + (parseFloat(c.approved_amount) || parseFloat(c.settlement_amount) || 0), 0);
        
        setStats({
          activeClaims,
          settledToday,
          totalPayout
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Welcome Header */}
      <div className="mb-4 p-4 rounded shadow-sm page-header">
        <h2 className="mb-1 fw-bold page-title">
          Claims Adjuster Dashboard
        </h2>
        <p className="text-muted mb-0 d-flex align-items-center">
          <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
          <span>Welcome, {userInfo.first_name || 'Adjuster'}! AI-powered claims processing</span>
        </p>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-primary">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Active Claims
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-primary">
                    {loading ? '...' : stats.activeClaims}
                  </h1>
                  <p className="text-muted mb-0 mt-2 text-sm-custom">Under review</p>
                </div>
                <div className="icon-circle icon-circle-primary">
                  <span className="icon-emoji">📂</span>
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
                    Settled Today
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-success">
                    {loading ? '...' : stats.settledToday}
                  </h1>
                  <p className="text-muted mb-0 mt-2 text-sm-custom">Claims resolved</p>
                </div>
                <div className="icon-circle icon-circle-success">
                  <span className="icon-emoji">✅</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-warning">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Total Payout
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-warning">
                    {loading ? '...' : formatCurrency(stats.totalPayout)}
                  </h1>
                  <p className="text-muted mb-0 mt-2 text-sm-custom">This month</p>
                </div>
                <div className="icon-circle icon-circle-warning">
                  <span className="icon-emoji">💵</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm border-0 bg-light-gray">
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">Quick Actions</h4>
              <Row className="g-3">
                <Col md={4}>
                  <Button 
                    variant="primary"
                    className="w-100 py-3 btn-lg-text"
                    onClick={() => navigate('/adjuster/review-claims')}
                  >
                    📋 Review Claims
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant="outline-primary"
                    className="w-100 py-3 btn-lg-text"
                  >
                    🔍 Search Claims
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant="outline-success"
                    className="w-100 py-3 btn-lg-text"
                  >
                    📊 Reports
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* AI Tools */}
      <Row>
        <Col>
          <Card className="shadow-sm border-0 bg-light-gray">
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">
                <img src={sparkleIcon} alt="AI" className="icon-md me-2" />
                AI Assistance
              </h4>
              <Row className="g-3">
                <Col md={6}>
                  <div className="p-3 rounded ai-box-primary">
                    <h6 className="fw-bold mb-2">🔍 Damage Assessment</h6>
                    <p className="text-muted small mb-0">AI-powered image analysis for claim validation</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="p-3 rounded ai-box-success">
                    <h6 className="fw-bold mb-2">📋 Document Verification</h6>
                    <p className="text-muted small mb-0">Automated review of supporting documents</p>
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

export default AdjusterDashboard;
