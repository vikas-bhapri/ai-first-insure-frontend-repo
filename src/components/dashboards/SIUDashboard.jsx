/**
 * SIU Dashboard - EY Themed
 */
import React, { useState } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import sparkleIcon from '../../assets/images/sparkle.svg';
import FraudAgentChat from '../siu/FraudAgentChat';

const SIUDashboard = () => {
  const [userInfo] = useState(() => JSON.parse(localStorage.getItem('user_info') || '{}'));
  const [showChat, setShowChat] = useState(false);

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Welcome Header */}
      <div className="mb-4 p-4 rounded shadow-sm page-header-danger-orange">
        <h2 className="mb-1 fw-bold page-title">
          SIU Dashboard
        </h2>
        <p className="text-muted mb-0 d-flex align-items-center">
          <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
          <span>Welcome, {userInfo.first_name || 'Investigator'}! AI-powered fraud detection active</span>
        </p>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-danger">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Flagged Cases
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-danger">0</h1>
                  <p className="text-muted mb-0 mt-2 stat-subtitle">High fraud risk</p>
                </div>
                <div className="rounded-circle p-3 stat-icon-danger">
                  <span className="icon-emoji-lg">🚨</span>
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
                    Under Investigation
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-warning">0</h1>
                  <p className="text-muted mb-0 mt-2 stat-subtitle">Active cases</p>
                </div>
                <div className="rounded-circle p-3 stat-icon-warning">
                  <span className="icon-emoji-lg">🔍</span>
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
                    Closed Cases
                  </h6>
                  <h1 className="mb-0 fw-bold stat-value-success">0</h1>
                  <p className="text-muted mb-0 mt-2 stat-subtitle">This month</p>
                </div>
                <div className="rounded-circle p-3 stat-icon-success">
                  <span className="icon-emoji-lg">✅</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* AI Detection Tools */}
      <Row>
        <Col>
          <Card className="shadow-sm border-0 bg-gradient-gray">
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">
                <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
                AI Detection Systems
              </h4>
              <Row className="g-3">
                <Col md={4}>
                  <div className="p-3 rounded bg-light-danger-bordered">
                    <h6 className="fw-bold mb-2">🎯 Pattern Analysis</h6>
                    <p className="text-muted small mb-0">AI-powered detection of fraudulent patterns</p>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="p-3 rounded bg-light-warning-bordered">
                    <h6 className="fw-bold mb-2">📊 Risk Scoring</h6>
                    <p className="text-muted small mb-0">Automated fraud risk assessment and scoring</p>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="p-3 rounded bg-light-success-bordered">
                    <h6 className="fw-bold mb-2">🤖 AI Fraud Agent</h6>
                    <p className="text-muted small mb-2">Chat with AI to analyze fraud patterns</p>
                    <Button 
                      variant="success" 
                      size="sm" 
                      className="w-100"
                      onClick={() => setShowChat(true)}
                    >
                      💬 Chat with Agent
                    </Button>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Fraud Agent Chat */}
      <FraudAgentChat 
        isOpen={showChat}
        onClose={() => setShowChat(false)}
      />
    </Container>
  );
};

export default SIUDashboard;
