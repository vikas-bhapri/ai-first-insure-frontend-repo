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
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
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

  // Fetch data on component mount
  useEffect(() => {
    fetchQuotes();
    fetchClaims();
    fetchPolicies();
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

  const fetchClaims = async () => {
    try {
      const response = await customerAPI.getClaims();
      console.log('[INFO] Claims API Response:', response.data);
      if (response.data.claims) {
        setClaims(response.data.claims);
        console.log(`[INFO] Loaded ${response.data.claims.length} claims`);
      }
    } catch (err) {
      console.error('Error fetching claims:', err);
      // Don't show error for claims, just log it
    }
  };

  const fetchPolicies = async () => {
    try {
      const response = await customerAPI.getPolicies();
      console.log('[INFO] Policies API Response:', response.data);
      if (response.data.policies) {
        setPolicies(response.data.policies);
        console.log(`[INFO] Loaded ${response.data.policies.length} policies`);
      }
    } catch (err) {
      console.error('Error fetching policies:', err);
      // Don't show error for policies, just log it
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
        // Refresh all data to get updated status
        await fetchQuotes();
        await fetchPolicies();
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
    if (amount === null || amount === undefined) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Container fluid className="px-1 py-4">
      {/* Welcome Header with EY Theme */}
      <div className="mb-4 p-3 rounded shadow-sm page-header">
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1 page-title">
              Welcome back, {userInfo.first_name || 'Customer'}!
            </h2>
            <p className="text-muted mb-0 d-flex align-items-center">
              <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
              <span>AI-powered insurance at your fingertips</span>
            </p>
          </Col>
          <Col xs="auto">
            <Button 
              size="lg" 
              className="px-4 shadow-sm btn-ey-yellow"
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
          <Card className="shadow-sm border-0 h-100 stat-card-purple">
            <Card.Body className="p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Quote Requests
                  </h6>
                  <h1 className="mb-0 stat-value-purple">
                    {loading ? '...' : quotes.length}
                  </h1>
                  <p className="text-muted mb-0 mt-2 text-sm-custom">Total submitted</p>
                </div>
                <div className="icon-circle icon-circle-purple">
                  <span className="icon-emoji">📋</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-yellow">
            <Card.Body className="p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Open Claims
                  </h6>
                  <h1 className="mb-0 stat-value-yellow">
                    {loading ? '...' : claims.filter(c => c.status !== 'Settled' && c.status !== 'Closed').length}
                  </h1>
                  <p className="text-muted mb-0 mt-2 text-sm-custom">All up to date</p>
                </div>
                <div className="icon-circle icon-circle-yellow">
                  <span className="icon-emoji">📝</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0 h-100 stat-card-success">
            <Card.Body className="p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Total Coverage
                  </h6>
                  <h1 className="mb-0 stat-value-success">
                    {loading ? '...' : formatCurrency(policies.reduce((sum, p) => sum + (p.coverage_amount || 0), 0))}
                  </h1>
                  <p className="text-muted mb-0 mt-2 text-sm-custom">Protected value</p>
                </div>
                <div className="icon-circle icon-circle-success">
                  <span className="icon-emoji">💰</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>



      {/* Quick Actions Section */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 stat-card-purple h-100-percent">
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <h4 className="mb-2 action-card-title-purple">
                  💼 View My Quotes
                </h4>
                <p className="action-card-description mb-3">
                  Review all your quote requests, check status, and proceed with payment for approved quotes.
                </p>
              </div>
              <div className="text-end">
                <Button 
                  size="lg" 
                  className="px-4 shadow-sm"
                  variant="primary"
                  onClick={() => navigate('/customer/quotes')}
                >
                  👁️ View Quotes
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 stat-card-warning h-100-percent">
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <h4 className="mb-2 action-card-title-warning">
                  📋 File a New Claim
                </h4>
                <p className="action-card-description mb-3">
                  Submit a First Notice of Loss (FNOL). Our AI-powered system helps expedite the claims process.
                </p>
              </div>
              <div className="text-end">
                <Button 
                  size="lg" 
                  className="px-4 shadow-sm"
                  variant="warning"
                  onClick={() => navigate('/customer/file-claim')}
                >
                  📝 File New Claim
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 stat-card-primary h-100-percent">
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <h4 className="mb-2 action-card-title-primary">
                  📊 View My Claims
                </h4>
                <p className="action-card-description mb-3">
                  Track all your submitted claims, check status updates, and view settlement details.
                </p>
              </div>
              <div className="text-end">
                <Button 
                  size="lg" 
                  className="px-4 shadow-sm"
                  variant="primary"
                  onClick={() => navigate('/customer/claims')}
                >
                  👁️ View Claims
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* AI Chat Agent Section - New Feature */}
      <Row className="mb-3">
        <Col>
          <Card className="shadow-sm border-0 h-100-percent" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <Card.Body className="p-4">
              <Row className="align-items-center">
                <Col md={9}>
                  <h4 className="mb-2" style={{ color: 'white', fontWeight: '600' }}>
                    🤖 AI Quote Assistant - Get Quotes Through Chat!
                  </h4>
                  <p className="mb-0" style={{ color: 'rgba(255,255,255,0.9)' }}>
                    Try our new AI-powered chat assistant! Get personalized insurance quotes for Auto or Health insurance through a natural conversation. Our AI agent will guide you step-by-step and submit your quote - all in one chat session.
                  </p>
                </Col>
                <Col md={3} className="text-end">
                  <Button 
                    size="lg" 
                    className="px-4 shadow"
                    variant="light"
                    onClick={() => navigate('/customer/chat-agent')}
                    style={{ fontWeight: '600' }}
                  >
                    💬 Chat with Agent
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Policy Documents Section */}
      <Row className="mb-3">
        <Col>
          <Card className="shadow-sm border-0 stat-card-success h-100-percent">
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <h4 className="mb-2 action-card-title-success">
                  📄 My Policy Documents
                </h4>
                <p className="action-card-description mb-3">
                  View and download your policy documents, including policy certificates and related files.
                </p>
              </div>
              <div className="text-end">
                <Button 
                  size="lg" 
                  className="px-4 shadow-sm"
                  variant="success"
                  onClick={() => navigate('/customer/policies')}
                >
                  📄 View Policies
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quote Details Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
        <Modal.Header closeButton className="bg-light-purple">
          <Modal.Title className="fw-bold">
            Quote Details - {selectedQuote?.quote_number || `Q-${selectedQuote?.quote_id}`}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedQuote && (
            <Container>
              <Row className="mb-4">
                <Col>
                  <div className="p-3 rounded ai-box-warning">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted">Status</small>
                        <div className="mt-1">{getStatusBadge(selectedQuote.status)}</div>
                      </div>
                      <div className="text-end">
                        <small className="text-muted">Quote Number</small>
                        <div className="fw-bold mt-1 text-purple">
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
                      <h6 className="fw-bold mb-3 text-purple">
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
                      <h6 className="fw-bold mb-3 text-purple">
                        💰 Coverage Details
                      </h6>
                      <table className="table table-sm table-borderless">
                        <tbody>
                          <tr>
                            <td className="text-muted">Quoted Premium:</td>
                            <td className="fw-bold text-success">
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
                      <h6 className="fw-bold mb-3 text-purple">
                        👤 Customer Information
                      </h6>
                      <table className="table table-sm table-borderless">
                        <tbody>
                          <tr>
                            <td className="text-muted table-cell-200">Name:</td>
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
                        <h6 className="fw-bold mb-3 text-purple">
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
                        <h6 className="fw-bold mb-3 text-purple">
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
                        <h6 className="fw-bold mb-3 text-purple">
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
            <Button className="btn-ey-yellow">
              ✅ Accept Quote
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={handleCloseDeleteModal} centered>
        <Modal.Header closeButton className="bg-light-danger">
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
              <div className="p-3 rounded ai-box-danger">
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
        <Modal.Header closeButton className="bg-light-success">
          <Modal.Title className="fw-bold text-success">
            💳 Make Payment
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {quoteForPayment && (
            <div>
              <div className="p-3 rounded mb-3 ai-box-success">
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
                  <h4 className="mb-0 fw-bold text-success">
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
            className="btn-ey-yellow"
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
