/**
 * SIU Dashboard - EY Themed
 */
import React, { useState } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import sparkleIcon from '../../assets/images/sparkle.svg';

const SIUDashboard = () => {
  const [userInfo] = useState(() => JSON.parse(localStorage.getItem('user_info') || '{}'));

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Welcome Header */}
      <div className="mb-4 p-4 rounded shadow-sm" style={{ 
        background: 'linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(249,115,22,0.15) 100%)',
        border: '2px solid rgba(239,68,68,0.4)'
      }}>
        <h2 className="mb-1 fw-bold" style={{ color: 'var(--ey-dark, #2E2E38)' }}>
          SIU Dashboard
        </h2>
        <p className="text-muted mb-0 d-flex align-items-center">
          <img src={sparkleIcon} alt="AI" style={{ width: '20px', height: '20px', marginRight: '10px' }} />
          <span>Welcome, {userInfo.first_name || 'Investigator'}! AI-powered fraud detection active</span>
        </p>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FEE2E2 100%)',
            borderLeft: '5px solid #EF4444'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Flagged Cases
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#EF4444', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>High fraud risk</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'rgba(239,68,68,0.15)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>🚨</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FEF3C7 100%)',
            borderLeft: '5px solid #F59E0B'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Under Investigation
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#F59E0B', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Active cases</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'rgba(245,158,11,0.15)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>🔍</span>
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
                    Closed Cases
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#10B981', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>This month</p>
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
      </Row>

      {/* AI Detection Tools */}
      <Row>
        <Col>
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F3F4F6 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">
                <img src={sparkleIcon} alt="AI" style={{ width: '24px', marginRight: '10px' }} />
                AI Detection Systems
              </h4>
              <Row className="g-3">
                <Col md={6}>
                  <div className="p-3 rounded" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <h6 className="fw-bold mb-2">🎯 Pattern Analysis</h6>
                    <p className="text-muted small mb-0">AI-powered detection of fraudulent patterns</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="p-3 rounded" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                    <h6 className="fw-bold mb-2">📊 Risk Scoring</h6>
                    <p className="text-muted small mb-0">Automated fraud risk assessment and scoring</p>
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

export default SIUDashboard;
