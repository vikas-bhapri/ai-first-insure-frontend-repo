/**
 * Claims Adjuster Dashboard - EY Themed
 */
import React, { useState } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import sparkleIcon from '../../assets/images/sparkle.svg';

const AdjusterDashboard = () => {
  const navigate = useNavigate();
  const [userInfo] = useState(() => JSON.parse(localStorage.getItem('user_info') || '{}'));

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Welcome Header */}
      <div className="mb-4 p-4 rounded shadow-sm" style={{ 
        background: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(16,185,129,0.15) 100%)',
        border: '2px solid rgba(59,130,246,0.4)'
      }}>
        <h2 className="mb-1 fw-bold" style={{ color: 'var(--ey-dark, #2E2E38)' }}>
          Claims Adjuster Dashboard
        </h2>
        <p className="text-muted mb-0 d-flex align-items-center">
          <img src={sparkleIcon} alt="AI" style={{ width: '20px', height: '20px', marginRight: '10px' }} />
          <span>Welcome, {userInfo.first_name || 'Adjuster'}! AI-powered claims processing</span>
        </p>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #DBEAFE 100%)',
            borderLeft: '5px solid #3B82F6'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Active Claims
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#3B82F6', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Under review</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'rgba(59,130,246,0.15)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>📂</span>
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
                    Settled Today
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#10B981', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Claims resolved</p>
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
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FEF3C7 100%)',
            borderLeft: '5px solid #EAB308'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Total Payout
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#EAB308', fontSize: '2.5rem' }}>$0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>This month</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'rgba(234,179,8,0.15)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>💵</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F3F4F6 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">Quick Actions</h4>
              <Row className="g-3">
                <Col md={4}>
                  <Button 
                    variant="primary"
                    className="w-100 py-3"
                    onClick={() => navigate('/adjuster/review-claims')}
                    style={{
                      background: 'linear-gradient(145deg, #2E6FF3 0%, #1E40AF 100%)',
                      border: 'none',
                      fontSize: '1.1rem'
                    }}
                  >
                    📋 Review Claims
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant="outline-primary"
                    className="w-100 py-3"
                    style={{ fontSize: '1.1rem' }}
                  >
                    🔍 Search Claims
                  </Button>
                </Col>
                <Col md={4}>
                  <Button 
                    variant="outline-success"
                    className="w-100 py-3"
                    style={{ fontSize: '1.1rem' }}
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
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F3F4F6 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">
                <img src={sparkleIcon} alt="AI" style={{ width: '24px', marginRight: '10px' }} />
                AI Assistance
              </h4>
              <Row className="g-3">
                <Col md={6}>
                  <div className="p-3 rounded" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
                    <h6 className="fw-bold mb-2">🔍 Damage Assessment</h6>
                    <p className="text-muted small mb-0">AI-powered image analysis for claim validation</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="p-3 rounded" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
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
