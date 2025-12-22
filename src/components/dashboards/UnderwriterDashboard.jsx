/**
 * Underwriter Dashboard - EY Themed
 * Underwriter workflows: review submissions, eligibility checks, policy issuance
 */
import React, { useState } from 'react';
import { Container, Row, Col, Card, Badge } from 'react-bootstrap';
import sparkleIcon from '../../assets/images/sparkle.svg';

const UnderwriterDashboard = () => {
  const [userInfo] = useState(() => {
    const stored = localStorage.getItem('user_info');
    return stored ? JSON.parse(stored) : {};
  });

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Welcome Header */}
      <div className="mb-4 p-4 rounded shadow-sm" style={{ 
        background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.15) 100%)',
        border: '2px solid rgba(99,102,241,0.4)'
      }}>
        <h2 className="mb-1 fw-bold" style={{ color: 'var(--ey-dark, #2E2E38)' }}>
          Underwriter Dashboard
        </h2>
        <p className="text-muted mb-0 d-flex align-items-center">
          <img src={sparkleIcon} alt="AI" style={{ width: '20px', height: '20px', marginRight: '10px' }} />
          <span>Welcome, {userInfo.first_name || 'Underwriter'}! AI-assisted risk assessment ready</span>
        </p>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FEF3C7 100%)',
            borderLeft: '5px solid #F59E0B'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Pending Applications
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#F59E0B', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Awaiting review</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'rgba(245,158,11,0.15)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>⏳</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #D1FAE5 100%)',
            borderLeft: '5px solid #10B981'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Approved Today
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#10B981', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Policies issued</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'rgba(16,185,129,0.15)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>✅</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FEE2E2 100%)',
            borderLeft: '5px solid #EF4444'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    High Risk Cases
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#EF4444', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Requiring attention</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'rgba(239,68,68,0.15)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>⚠️</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* AI Tools Section */}
      <Row>
        <Col>
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F3F4F6 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">
                <img src={sparkleIcon} alt="AI" style={{ width: '24px', marginRight: '10px' }} />
                AI-Powered Tools
              </h4>
              <Row className="g-3">
                <Col md={6}>
                  <div className="p-3 rounded" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <h6 className="fw-bold mb-2">🎯 Risk Assessment</h6>
                    <p className="text-muted small mb-0">AI-powered analysis of applicant risk profiles</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="p-3 rounded" style={{ background: 'rgba(255,230,0,0.12)', border: '1px solid rgba(255,230,0,0.3)' }}>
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
