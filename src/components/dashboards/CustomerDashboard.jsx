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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [quoteForPayment, setQuoteForPayment] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  // Fetch quotes on component mount
  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await customerAPI.getQuotes();
      console.log('📊 Quotes API Response:', response.data);
      console.log('📋 Quotes array:', response.data.quotes);
      console.log('🔢 Number of quotes:', response.data.quotes?.length);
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

  const handleViewQuote = () => {
    if (!selectedRow) return;
    setSelectedQuote(selectedRow);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedQuote(null);
  };

  const handleDeleteClick = () => {
    if (!selectedRow) return;
    setQuoteToDelete(selectedRow);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setQuoteToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!quoteToDelete) return;
    
    setIsDeleting(true);
    try {
      console.log('Deleting quote:', quoteToDelete.quote_id);
      const response = await customerAPI.deleteQuote(quoteToDelete.quote_id);
      console.log('Delete response:', response);
      
      // Remove the deleted quote from the list
      setQuotes(quotes.filter(q => q.quote_id !== quoteToDelete.quote_id));
      
      setShowDeleteModal(false);
      setQuoteToDelete(null);
      
      // Show success message
      setError(null);
    } catch (err) {
      console.error('Error deleting quote:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.error || err.message || 'Failed to delete quote');
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePaymentClick = () => {
    if (!selectedRow) return;
    setQuoteForPayment(selectedRow);
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setQuoteForPayment(null);
  };

  const handleConfirmPayment = async () => {
    if (!quoteForPayment) return;
    
    setIsProcessingPayment(true);
    try {
      // Call payment API endpoint (to be created in backend)
      const response = await customerAPI.processPayment({
        quote_id: quoteForPayment.quote_id,
        amount: quoteForPayment.quoted_premium
      });
      
      if (response.data.success) {
        // Refresh quotes to get updated status
        await fetchQuotes();
        setShowPaymentModal(false);
        setQuoteForPayment(null);
        setError(null);
        // Show success message
        alert('Payment successful! Your policy has been generated.');
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      setError(err.response?.data?.error || 'Failed to process payment');
    } finally {
      setIsProcessingPayment(false);
    }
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
    <Container fluid style={{ paddingLeft: '5px', paddingRight: '5px', paddingTop: '20px', paddingBottom: '20px' }}>
      {/* Welcome Header with EY Theme */}
      <div className="mb-4 p-3 rounded shadow-sm" style={{ 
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
      <Row className="mb-3 g-3">
        <Col md={4}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #F8F9FF 100%)',
            borderLeft: '5px solid var(--ey-purple, #6366F1)'
          }}>
            <Card.Body className="p-3">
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
                <div className="rounded-circle p-2" style={{ 
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.15) 100%)',
                  width: '50px',
                  height: '50px',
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
            <Card.Body className="p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Open Claims
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: 'var(--ey-dark, #2E2E38)', fontSize: '2.5rem' }}>0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>All up to date</p>
                </div>
                <div className="rounded-circle p-2" style={{ 
                  background: 'linear-gradient(135deg, rgba(255,230,0,0.3) 0%, rgba(234,179,8,0.2) 100%)',
                  width: '50px',
                  height: '50px',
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
            <Card.Body className="p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    Total Coverage
                  </h6>
                  <h1 className="mb-0 fw-bold" style={{ color: '#10B981', fontSize: '2.5rem' }}>$0</h1>
                  <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.875rem' }}>Protected value</p>
                </div>
                <div className="rounded-circle p-2" style={{ 
                  background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.15) 100%)',
                  width: '50px',
                  height: '50px',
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
      <Row className="mb-3">
        <Col>
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
            <Card.Body className="p-3">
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

              {/* Action Buttons */}
              {quotes.length > 0 && (
                <div className="mb-3 d-flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline-primary"
                    onClick={handleViewQuote}
                    disabled={!selectedRow}
                    style={{ minWidth: '100px' }}
                  >
                    👁️ View Details
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline-success"
                    onClick={handlePaymentClick}
                    disabled={!selectedRow || selectedRow?.status !== 'Quoted'}
                    style={{ minWidth: '120px' }}
                  >
                    💳 Pay Now
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline-danger"
                    onClick={handleDeleteClick}
                    disabled={!selectedRow || selectedRow?.status === 'Approved' || selectedRow?.status === 'Bound' || selectedRow?.status === 'Quoted'}
                    title={selectedRow?.status === 'Approved' || selectedRow?.status === 'Bound' || selectedRow?.status === 'Quoted' ? 'Cannot delete approved/bound/quoted requests' : 'Delete quote'}
                    style={{ minWidth: '100px' }}
                  >
                    🗑️ Delete
                  </Button>
                </div>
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
                        <th style={{ width: '50px' }}></th>
                        <th>Quote #</th>
                        <th>Business Line</th>
                        <th>Coverage Type</th>
                        <th>Requested Date</th>
                        <th>Effective From</th>
                        <th>Status</th>
                        <th>Premium</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotes.map((quote) => (
                        <tr 
                          key={quote.quote_id}
                          onClick={() => setSelectedRow(quote)}
                          style={{ 
                            cursor: 'pointer',
                            backgroundColor: selectedRow?.quote_id === quote.quote_id ? 'rgba(99,102,241,0.15)' : 'transparent',
                            borderLeft: selectedRow?.quote_id === quote.quote_id ? '4px solid var(--ey-purple, #6366F1)' : '4px solid transparent',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <td className="text-center">
                            <div style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              border: '2px solid var(--ey-purple, #6366F1)',
                              backgroundColor: selectedRow?.quote_id === quote.quote_id ? 'var(--ey-purple, #6366F1)' : 'transparent',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease'
                            }}>
                              {selectedRow?.quote_id === quote.quote_id && (
                                <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}>✓</span>
                              )}
                            </div>
                          </td>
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

      {/* Quick Actions Section */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm border-0" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FFF8E1 100%)',
            borderLeft: '5px solid #F59E0B',
            height: '100%'
          }}>
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <h4 className="mb-2 fw-bold" style={{ color: '#F59E0B' }}>
                  📋 File a New Claim
                </h4>
                <p className="text-muted mb-3">
                  Submit a First Notice of Loss (FNOL). Our AI-powered system helps expedite the claims process.
                </p>
              </div>
              <div className="text-end">
                <Button 
                  size="lg" 
                  className="fw-bold px-4 shadow-sm"
                  style={{ 
                    backgroundColor: '#F59E0B',
                    color: 'white',
                    border: 'none'
                  }}
                  onClick={() => navigate('/customer/file-claim')}
                >
                  📝 File New Claim
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm border-0" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #E8F4FD 100%)',
            borderLeft: '5px solid #2E6FF3',
            height: '100%'
          }}>
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <h4 className="mb-2 fw-bold" style={{ color: '#2E6FF3' }}>
                  📊 View My Claims
                </h4>
                <p className="text-muted mb-3">
                  Track all your submitted claims, check status updates, and view settlement details.
                </p>
              </div>
              <div className="text-end">
                <Button 
                  size="lg" 
                  className="fw-bold px-4 shadow-sm"
                  style={{ 
                    backgroundColor: '#2E6FF3',
                    color: 'white',
                    border: 'none'
                  }}
                  onClick={() => navigate('/customer/claims')}
                >
                  👁️ View Claims
                </Button>
              </div>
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

                {/* Auto Insurance Specific Details */}
                {selectedQuote.line_of_business === 'Auto' && (
                  <Col md={12}>
                    <Card className="border-0 shadow-sm">
                      <Card.Body>
                        <h6 className="fw-bold mb-3" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                          🚗 Auto Insurance Details
                        </h6>
                        <Row>
                          <Col md={6}>
                            <table className="table table-sm table-borderless">
                              <tbody>
                                <tr>
                                  <td className="text-muted">Vehicle Make:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_vehicle_make || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Vehicle Model:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_vehicle_model || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Year:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_vehicle_year || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">VIN:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_vin || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Annual Mileage:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_annual_mileage || 'N/A'}</td>
                                </tr>
                              </tbody>
                            </table>
                          </Col>
                          <Col md={6}>
                            <table className="table table-sm table-borderless">
                              <tbody>
                                <tr>
                                  <td className="text-muted">Primary Use:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_primary_use || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Number of Drivers:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_num_drivers || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">License Number:</td>
                                  <td className="fw-semibold">{selectedQuote.auto_drivers_license_number || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Accidents (Last 5 Years):</td>
                                  <td className="fw-semibold">{selectedQuote.auto_accidents_last_5_years || 'N/A'}</td>
                                </tr>
                                {selectedQuote.auto_accidents_details && (
                                  <tr>
                                    <td className="text-muted">Accident Details:</td>
                                    <td className="fw-semibold">{selectedQuote.auto_accidents_details}</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </Col>
                )}

                {/* Health Insurance Specific Details */}
                {selectedQuote.line_of_business === 'Health' && (
                  <Col md={12}>
                    <Card className="border-0 shadow-sm">
                      <Card.Body>
                        <h6 className="fw-bold mb-3" style={{ color: 'var(--ey-purple, #6366F1)' }}>
                          🏥 Health Insurance Details
                        </h6>
                        <Row>
                          <Col md={6}>
                            <table className="table table-sm table-borderless">
                              <tbody>
                                <tr>
                                  <td className="text-muted">People Covered:</td>
                                  <td className="fw-semibold">{selectedQuote.health_num_people_covered || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Dependents:</td>
                                  <td className="fw-semibold">{selectedQuote.health_dependents || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Pre-existing Conditions:</td>
                                  <td className="fw-semibold">{selectedQuote.health_pre_existing_conditions || 'N/A'}</td>
                                </tr>
                                {selectedQuote.health_pre_existing_details && (
                                  <tr>
                                    <td className="text-muted">Condition Details:</td>
                                    <td className="fw-semibold">{selectedQuote.health_pre_existing_details}</td>
                                  </tr>
                                )}
                                <tr>
                                  <td className="text-muted">Smoker Status:</td>
                                  <td className="fw-semibold">{selectedQuote.health_smoker_status || 'N/A'}</td>
                                </tr>
                              </tbody>
                            </table>
                          </Col>
                          <Col md={6}>
                            <table className="table table-sm table-borderless">
                              <tbody>
                                <tr>
                                  <td className="text-muted">Annual Income:</td>
                                  <td className="fw-semibold">{selectedQuote.health_annual_income || 'N/A'}</td>
                                </tr>
                                <tr>
                                  <td className="text-muted">Previous Insurance:</td>
                                  <td className="fw-semibold">{selectedQuote.health_previous_insurance || 'N/A'}</td>
                                </tr>
                                {selectedQuote.health_previous_insurance_details && (
                                  <tr>
                                    <td className="text-muted">Previous Insurance Details:</td>
                                    <td className="fw-semibold">{selectedQuote.health_previous_insurance_details}</td>
                                  </tr>
                                )}
                                <tr>
                                  <td className="text-muted">Preferred Network:</td>
                                  <td className="fw-semibold">{selectedQuote.health_preferred_network || 'N/A'}</td>
                                </tr>
                              </tbody>
                            </table>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </Col>
                )}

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

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={handleCloseDeleteModal} centered>
        <Modal.Header closeButton style={{ backgroundColor: 'rgba(220,38,38,0.08)' }}>
          <Modal.Title className="fw-bold text-danger">
            🗑️ Delete Quote Request
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {quoteToDelete && (
            <div>
              <p className="mb-3">
                Are you sure you want to delete this quote request? This action cannot be undone.
              </p>
              <div className="p-3 rounded" style={{ backgroundColor: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.2)' }}>
                <div className="mb-2">
                  <strong>Quote Number:</strong> {quoteToDelete.quote_number || `Q-${quoteToDelete.quote_id}`}
                </div>
                <div className="mb-2">
                  <strong>Business Line:</strong> {quoteToDelete.line_of_business}
                </div>
                <div className="mb-2">
                  <strong>Coverage Type:</strong> {quoteToDelete.coverage_type}
                </div>
                <div>
                  <strong>Status:</strong> {getStatusBadge(quoteToDelete.status)}
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseDeleteModal} disabled={isDeleting}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleConfirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Deleting...
              </>
            ) : (
              '🗑️ Delete Quote'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Payment Modal */}
      <Modal show={showPaymentModal} onHide={handleClosePaymentModal} centered>
        <Modal.Header closeButton style={{ backgroundColor: 'rgba(16,185,129,0.08)' }}>
          <Modal.Title className="fw-bold" style={{ color: '#10B981' }}>
            💳 Make Payment
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {quoteForPayment && (
            <div>
              <div className="p-3 rounded mb-3" style={{ backgroundColor: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <h6 className="fw-bold mb-3">Payment Summary</h6>
                <div className="mb-2">
                  <strong>Quote Number:</strong> {quoteForPayment.quote_number || `Q-${quoteForPayment.quote_id}`}
                </div>
                <div className="mb-2">
                  <strong>Business Line:</strong> {quoteForPayment.line_of_business}
                </div>
                <div className="mb-2">
                  <strong>Coverage Type:</strong> {quoteForPayment.coverage_type}
                </div>
                <div className="mb-3">
                  <strong>Status:</strong> {getStatusBadge(quoteForPayment.status)}
                </div>
                <hr />
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Total Amount:</h5>
                  <h4 className="mb-0 fw-bold" style={{ color: '#10B981' }}>
                    {formatCurrency(quoteForPayment.quoted_premium)}
                  </h4>
                </div>
              </div>
              <div className="alert alert-info">
                <strong>ℹ️ Note:</strong> Upon successful payment, your policy will be generated and activated immediately.
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClosePaymentModal} disabled={isProcessingPayment}>
            Cancel
          </Button>
          <Button 
            style={{ 
              backgroundColor: 'var(--ey-yellow, #FFE600)', 
              color: 'var(--ey-dark, #2E2E38)',
              border: 'none'
            }}
            onClick={handleConfirmPayment}
            disabled={isProcessingPayment}
          >
            {isProcessingPayment ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Processing...
              </>
            ) : (
              '💳 Confirm Payment'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default CustomerDashboard;
