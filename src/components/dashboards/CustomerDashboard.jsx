/**
 * Customer Dashboard - EY Themed
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Modal, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [userInfo] = useState(() => JSON.parse(localStorage.getItem('user_info') || '{}'));
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Fetch quotes on component mount
  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await customerAPI.getQuotes();
      if (response.data.success) {
        setQuotes(response.data.quotes || []);
      } else {
        setError('Failed to load quotes');
      }
    } catch (err) {
      console.error('Error fetching quotes:', err);
      setError(err.response?.data?.error || 'Failed to load quotes');
    } finally {
      setLoading(false);
    }
  };

  const handleViewQuote = (quote) => {
    setSelectedQuote(quote);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedQuote(null);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Pending': { bg: 'warning', text: 'Pending Review' },
      'Under Review': { bg: 'info', text: 'Under Review' },
      'Quoted': { bg: 'success', text: 'Quoted' },
      'Approved': { bg: 'success', text: 'Approved' },
      'Rejected': { bg: 'danger', text: 'Rejected' },
      'Expired': { bg: 'secondary', text: 'Expired' }
    };
    const config = statusMap[status] || { bg: 'secondary', text: status };
    return <Badge bg={config.bg}>{config.text}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Container className="mt-4 mb-5">
      {/* Welcome Header with EY Theme */}
      <div className="mb-4 p-4 rounded shadow-sm" style={{ 
        background: 'linear-gradient(135deg, rgba(255,230,0,0.15) 0%, rgba(99,102,241,0.15) 100%)',
        border: '2px solid rgba(255,230,0,0.4)'
      }}>
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1 fw-bold" style={{ color: 'var(--ey-dark, #2E2E38)' }}>
              Welcome back, {userInfo.first_name || 'Customer'}!
            </h2>
            <p className="text-muted mb-0 d-flex align-items-center">
              <img src={sparkleIcon} alt="AI" style={{ width: '20px', height: '20px', marginRight: '10px' }} />
              <span>AI-powered insurance at your fingertips</span>
            </p>
          </Col>
          <Col xs="auto">
            <Button 
              size="lg" 
              className="fw-bold px-4 shadow-sm" 
              style={{ 
                backgroundColor: 'var(--ey-yellow, #FFE600)', 
                color: 'var(--ey-dark, #2E2E38)',
                border: 'none'
              }}
              onClick={() => navigate('/customer/get-quote')}
            >
              ✨ Get New Quote
            </Button>
          </Col>
        </Row>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #F8F9FF 100%)',
            borderLeft: '5px solid var(--ey-purple, #6366F1)'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Quote Requests
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: 'var(--ey-purple, #6366F1)', fontSize: '2.5rem' }}>
                    {loading ? '...' : quotes.length}
                  </h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Total submitted</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.15) 100%)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>📋</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FFFEF8 100%)',
            borderLeft: '5px solid var(--ey-yellow, #FFE600)'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Open Claims
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: 'var(--ey-dark, #2E2E38)', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>All up to date</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'linear-gradient(135deg, rgba(255,230,0,0.3) 0%, rgba(234,179,8,0.2) 100%)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>📝</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FFF4 100%)',
            borderLeft: '5px solid #10B981'
          }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Total Coverage
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#10B981', fontSize: '2.5rem' }}>$0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Protected value</p>
                </div>
                <div className="rounded-circle p-3" style={{ 
                  background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.15) 100%)',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '28px' }}>💰</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quotes Table */}
      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="mb-0 fw-bold">My Quote Requests</h4>
                <Button 
                  size="sm" 
                  onClick={fetchQuotes}
                  variant="outline-secondary"
                  disabled={loading}
                >
                  {loading ? <Spinner animation="border" size="sm" /> : '🔄 Refresh'}
                </Button>
              </div>

              {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}

              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-3 text-muted">Loading your quotes...</p>
                </div>
              ) : quotes.length === 0 ? (
                <div className="text-center py-5">
                  <span style={{ fontSize: '64px' }}>📄</span>
                  <h5 className="mt-3 text-muted">No quote requests yet</h5>
                  <p className="text-muted">Click "Get New Quote" to submit your first request</p>
                  <Button 
                    className="mt-3"
                    style={{ 
                      backgroundColor: 'var(--ey-yellow, #FFE600)', 
                      color: 'var(--ey-dark, #2E2E38)',
                      border: 'none'
                    }}
                    onClick={() => navigate('/customer/get-quote')}
                  >
                    ✨ Get Your First Quote
                  </Button>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead style={{ backgroundColor: 'rgba(99,102,241,0.08)' }}>
                      <tr>
                        <th>Quote #</th>
                        <th>Business Line</th>
                        <th>Coverage Type</th>
                        <th>Requested Date</th>
                        <th>Effective From</th>
                        <th>Status</th>
                        <th>Premium</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotes.map((quote) => (
                        <tr key={quote.quote_id}>
                          <td className="fw-bold" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                            {quote.quote_number || `Q-${quote.quote_id}`}
                          </td>
                          <td>{quote.line_of_business}</td>
                          <td>{quote.coverage_type}</td>
                          <td>{formatDate(quote.request_date)}</td>
                          <td>{formatDate(quote.effective_from)}</td>
                          <td>{getStatusBadge(quote.status)}</td>
                          <td className="fw-semibold">
                            {quote.quoted_premium ? formatCurrency(quote.quoted_premium) : 'Pending'}
                          </td>
                          <td>
                            <Button 
                              size="sm" 
                              variant="outline-primary"
                              onClick={() => handleViewQuote(quote)}
                            >
                              👁️ View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row>
        <Col>
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-3 fw-bold">Quick Actions</h4>
              <Row className="g-3">
                <Col md={3}>
                  <Button variant="outline-primary" className="w-100 py-3">📄 View Policies</Button>
                </Col>
                <Col md={3}>
                  <Button variant="outline-warning" className="w-100 py-3">📋 File a Claim</Button>
                </Col>
                <Col md={3}>
                  <Button variant="outline-success" className="w-100 py-3">💳 Make Payment</Button>
                </Col>
                <Col md={3}>
                  <Button variant="outline-secondary" className="w-100 py-3">👤 Update Profile</Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quote Details Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
        <Modal.Header closeButton style={{ backgroundColor: 'rgba(99,102,241,0.08)' }}>
          <Modal.Title className="fw-bold">
            Quote Details - {selectedQuote?.quote_number || `Q-${selectedQuote?.quote_id}`}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedQuote && (
            <Container>
              <Row className="mb-4">
                <Col>
                  <div className="p-3 rounded" style={{ backgroundColor: 'rgba(255,230,0,0.1)', border: '1px solid rgba(255,230,0,0.3)' }}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted">Status</small>
                        <div className="mt-1">{getStatusBadge(selectedQuote.status)}</div>
                      </div>
                      <div className="text-end">
                        <small className="text-muted">Quote Number</small>
                        <div className="fw-bold mt-1" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                          {selectedQuote.quote_number || `Q-${selectedQuote.quote_id}`}
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>

              <Row className="g-3">
                <Col md={6}>
                  <Card className="border-0 shadow-sm h-100">
                    <Card.Body>
                      <h6 className="fw-bold mb-3" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                        📋 Policy Information
                      </h6>
                      <table className="table table-sm table-borderless">
                        <tbody>
                          <tr>
                            <td className="text-muted">Business Line:</td>
                            <td className="fw-semibold">{selectedQuote.line_of_business}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Coverage Type:</td>
                            <td className="fw-semibold">{selectedQuote.coverage_type}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Effective From:</td>
                            <td className="fw-semibold">{formatDate(selectedQuote.effective_from)}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Request Date:</td>
                            <td className="fw-semibold">{formatDate(selectedQuote.request_date)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card className="border-0 shadow-sm h-100">
                    <Card.Body>
                      <h6 className="fw-bold mb-3" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                        💰 Coverage Details
                      </h6>
                      <table className="table table-sm table-borderless">
                        <tbody>
                          <tr>
                            <td className="text-muted">Quoted Premium:</td>
                            <td className="fw-bold" style={{ color: '#10B981' }}>
                              {selectedQuote.quoted_premium ? formatCurrency(selectedQuote.quoted_premium) : 'Pending'}
                            </td>
                          </tr>
                          <tr>
                            <td className="text-muted">Requested Limit:</td>
                            <td className="fw-semibold">
                              {selectedQuote.requested_limit ? formatCurrency(selectedQuote.requested_limit) : 'N/A'}
                            </td>
                          </tr>
                          <tr>
                            <td className="text-muted">Requested Deductible:</td>
                            <td className="fw-semibold">
                              {selectedQuote.requested_deductible ? formatCurrency(selectedQuote.requested_deductible) : 'N/A'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={12}>
                  <Card className="border-0 shadow-sm">
                    <Card.Body>
                      <h6 className="fw-bold mb-3" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                        👤 Customer Information
                      </h6>
                      <table className="table table-sm table-borderless">
                        <tbody>
                          <tr>
                            <td className="text-muted" style={{ width: '200px' }}>Name:</td>
                            <td className="fw-semibold">{selectedQuote.customer_name || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Email:</td>
                            <td className="fw-semibold">{selectedQuote.email || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Phone:</td>
                            <td className="fw-semibold">{selectedQuote.phone || 'N/A'}</td>
                          </tr>
                        </tbody>
                      </table>
                    </Card.Body>
                  </Card>
                </Col>

                {selectedQuote.additional_notes && (
                  <Col md={12}>
                    <Card className="border-0 shadow-sm">
                      <Card.Body>
                        <h6 className="fw-bold mb-3" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                          📝 Additional Notes
                        </h6>
                        <p className="mb-0 text-muted">{selectedQuote.additional_notes}</p>
                      </Card.Body>
                    </Card>
                  </Col>
                )}
              </Row>
            </Container>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Close
          </Button>
          {selectedQuote?.status === 'Quoted' && (
            <Button 
              style={{ 
                backgroundColor: 'var(--ey-yellow, #FFE600)', 
                color: 'var(--ey-dark, #2E2E38)',
                border: 'none'
              }}
            >
              ✅ Accept Quote
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default CustomerDashboard;
