/**
 * View Quotes Component - EY Themed
 * Display customer's quote requests in a data grid
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Spinner, Alert, Breadcrumb, Form, InputGroup, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const ViewQuotes = () => {
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState([]);
  const [filteredQuotes, setFilteredQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRow, setSelectedRow] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [quoteForPayment, setQuoteForPayment] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [policyDocument, setPolicyDocument] = useState(null);
  const [loadingPolicy, setLoadingPolicy] = useState(false);

  useEffect(() => {
    fetchQuotes();
  }, []);

  useEffect(() => {
    filterQuotes();
  }, [quotes, searchTerm, statusFilter]);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const response = await customerAPI.getQuotes();
      setQuotes(response.data.quotes || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching quotes:', err);
      setError('Failed to load quotes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterQuotes = () => {
    let filtered = [...quotes];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(quote =>
        quote.quote_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.line_of_business?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.coverage_type?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(quote => quote.status === statusFilter);
    }

    setFilteredQuotes(filtered);
  };

  const handleRowClick = (quote) => {
    setSelectedRow(selectedRow?.quote_id === quote.quote_id ? null : quote);
  };

  const handleViewDetails = async () => {
    if (!selectedRow) return;
    
    try {
      setLoading(true);
      // Fetch complete quote details from backend
      const response = await customerAPI.getQuoteById(selectedRow.quote_id);
      setSelectedQuote(response.data.quote);
      setShowDetailsModal(true);
    } catch (err) {
      console.error('Error fetching quote details:', err);
      setError('Failed to load quote details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditQuote = async () => {
    if (!selectedRow) return;
    
    try {
      setLoading(true);
      // Fetch complete quote details before navigating to edit form
      const response = await customerAPI.getQuoteById(selectedRow.quote_id);
      const fullQuoteData = response.data.quote;
      
      // Navigate to edit form with complete quote data
      navigate('/customer/get-quote', { state: { editQuote: fullQuoteData } });
    } catch (err) {
      console.error('Error fetching quote for editing:', err);
      setError('Failed to load quote data for editing. Please try again.');
      setLoading(false);
    }
  };

  const handleDeleteClick = () => {
    if (!selectedRow) return;
    setQuoteToDelete(selectedRow);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!quoteToDelete) return;

    try {
      setIsDeleting(true);
      await customerAPI.deleteQuote(quoteToDelete.quote_id);
      setQuotes(quotes.filter(q => q.quote_id !== quoteToDelete.quote_id));
      setShowDeleteModal(false);
      setQuoteToDelete(null);
      setSelectedRow(null);
    } catch (err) {
      console.error('Error deleting quote:', err);
      alert('Failed to delete quote. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePayNowClick = () => {
    if (!selectedRow) return;
    if (selectedRow.status !== 'Quoted') {
      alert('Only quoted policies can be paid for.');
      return;
    }
    setQuoteForPayment(selectedRow);
    setShowPaymentModal(true);
  };

  const handleProcessPayment = async () => {
    if (!quoteForPayment) return;

    try {
      setIsProcessingPayment(true);
      const response = await customerAPI.processPayment({
        quote_id: quoteForPayment.quote_id,
        amount: quoteForPayment.quoted_premium || 0,
        payment_method: 'Credit Card'
      });

      if (response.data.success) {
        alert('Payment processed successfully! Your policy is now active.');
        setShowPaymentModal(false);
        setQuoteForPayment(null);
        setSelectedRow(null);
        fetchQuotes();
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleViewPolicyDocument = async (quote) => {
    try {
      setLoadingPolicy(true);
      setShowPolicyModal(true);
      
      // Fetch policy document for this specific quote
      const response = await customerAPI.getPolicyDocumentByQuote(quote.quote_id);
      
      console.log('Policy document response:', response.data);
      
      if (response.data.success && response.data.document) {
        console.log('Policy document data:', response.data.document);
        console.log('Preview URL:', response.data.document.preview_url);
        console.log('Download URL:', response.data.document.download_url);
        setPolicyDocument(response.data.document);
      } else {
        alert('Policy document not found. It may not have been generated yet.');
        setShowPolicyModal(false);
      }
    } catch (err) {
      console.error('Error fetching policy document:', err);
      if (err.response?.status === 404) {
        alert('Policy document not found. Please contact the underwriter to generate it.');
      } else {
        alert('Failed to load policy document. Please try again.');
      }
      setShowPolicyModal(false);
    } finally {
      setLoadingPolicy(false);
    }
  };

  const handleDownloadPolicy = () => {
    if (!policyDocument || !policyDocument.download_url) {
      alert('Download URL not available');
      return;
    }
    
    // Open the blob URL in a new tab to download
    window.open(policyDocument.download_url, '_blank');
  };

  const getStatusBadgeVariant = (status) => {
    const statusMap = {
      'Pending': 'warning',
      'In Review': 'info',
      'Quoted': 'success',
      'Bound': 'primary',
      'Declined': 'danger',
      'Expired': 'secondary'
    };
    return statusMap[status] || 'secondary';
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
    if (!amount) return 'Pending';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <>
      <Container fluid className="py-4">
        {/* Breadcrumb */}
        <Breadcrumb className="mb-3">
          <Breadcrumb.Item onClick={() => navigate('/customer/dashboard')} className="breadcrumb-clickable">
            Dashboard
          </Breadcrumb.Item>
          <Breadcrumb.Item active>My Quote Requests</Breadcrumb.Item>
        </Breadcrumb>

        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex align-items-center">
              <img src={sparkleIcon} alt="AI" className="icon-md me-3" />
              <div>
                <h2 className="mb-1 fw-bold page-title">My Quote Requests</h2>
                <p className="text-muted mb-0">View and manage your insurance quote requests</p>
              </div>
            </div>
          </Col>
          <Col xs="auto" className="d-flex align-items-center">
            <Button
              variant="warning"
              onClick={() => navigate('/customer/get-quote')}
              className="fw-bold"
            >
              ✨ GET NEW QUOTE
            </Button>
          </Col>
        </Row>

        {/* Filters */}
        <Card className="mb-3 border-0 shadow-sm bg-light-gray">
          <Card.Body className="p-3">
            <Row>
              <Col md={6}>
                <InputGroup size="sm">
                  <Form.Control
                    type="text"
                    placeholder="🔍 Search by quote number, line of business..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={3}>
                <Form.Select
                  size="sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Review">In Review</option>
                  <option value="Quoted">Quoted</option>
                  <option value="Bound">Bound</option>
                  <option value="Declined">Declined</option>
                  <option value="Expired">Expired</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Button
                  size="sm"
                  variant="outline-secondary"
                  onClick={fetchQuotes}
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? <Spinner animation="border" size="sm" /> : '🔄 REFRESH'}
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Action Buttons */}
        {selectedRow && (
          <Card className="mb-3 border-0 bg-warning-light">
            <Card.Body className="py-2">
              <Row className="align-items-center">
                <Col>
                  <small className="text-muted">
                    <i className="bi bi-info-circle me-2"></i>
                    Selected: <strong>{selectedRow.quote_number}</strong>
                  </small>
                </Col>
                <Col xs="auto">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handleViewDetails}
                    className="me-2"
                  >
                    <i className="bi bi-eye me-1"></i>
                    View Details
                  </Button>
                  {['Pending'].includes(selectedRow.status) && (
                    <Button
                      variant="outline-warning"
                      size="sm"
                      onClick={handleEditQuote}
                      className="me-2"
                    >
                      <i className="bi bi-pencil me-1"></i>
                      Edit Quote
                    </Button>
                  )}
                  {selectedRow.status === 'Quoted' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={handlePayNowClick}
                      className="me-2"
                    >
                      <i className="bi bi-credit-card me-1"></i>
                      Pay Now
                    </Button>
                  )}
                  {selectedRow.status === 'Bound' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleViewPolicyDocument(selectedRow)}
                      className="me-2"
                    >
                      <i className="bi bi-file-earmark-pdf me-1"></i>
                      View Policy
                    </Button>
                  )}
                  {['Pending', 'In Review'].includes(selectedRow.status) && (
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={handleDeleteClick}
                    >
                      <i className="bi bi-trash me-1"></i>
                      Delete
                    </Button>
                  )}
                </Col>
              </Row>
            </Card.Body>
          </Card>
        )}

        {/* Quotes Table */}
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-0">
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3 text-muted">Loading quotes...</p>
              </div>
            ) : error ? (
              <Alert variant="danger" className="m-3">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </Alert>
            ) : filteredQuotes.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-inbox icon-empty-state"></i>
                <p className="mt-3 text-muted">
                  {searchTerm || statusFilter !== 'all'
                    ? 'No quotes match your search criteria'
                    : 'No quote requests yet. Click "Get New Quote" to start!'}
                </p>
              </div>
            ) : (
              <Table hover responsive className="mb-0">
                <thead className="table-header-light">
                  <tr>
                    <th className="table-cell-50"></th>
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
                  {filteredQuotes.map((quote) => (
                    <tr
                      key={quote.quote_id}
                      onClick={() => handleRowClick(quote)}
                      className={`table-row-clickable ${selectedRow?.quote_id === quote.quote_id ? 'table-row-selected' : ''}`}
                    >
                      <td className="text-center">
                        <Form.Check
                          type="radio"
                          checked={selectedRow?.quote_id === quote.quote_id}
                          onChange={() => {}}
                        />
                      </td>
                      <td>
                        <span className="text-primary fw-bold">{quote.quote_number}</span>
                      </td>
                      <td>{quote.line_of_business}</td>
                      <td>{quote.coverage_type || 'N/A'}</td>
                      <td>{formatDate(quote.request_date)}</td>
                      <td>{formatDate(quote.effective_from)}</td>
                      <td>
                        <Badge
                          bg={getStatusBadgeVariant(quote.status)}
                          className="px-3 py-2 badge-uppercase"
                        >
                          {quote.status}
                        </Badge>
                      </td>
                      <td className="fw-bold">{formatCurrency(quote.quoted_premium)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>

        {/* Summary Stats */}
        {!loading && quotes.length > 0 && (
          <Row className="mt-3">
            <Col md={12}>
              <small className="text-muted">
                Showing {filteredQuotes.length} of {quotes.length} quote{quotes.length !== 1 ? 's' : ''}
              </small>
            </Col>
          </Row>
        )}
      </Container>

      {/* Quote Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="xl">
        <Modal.Header closeButton className="modal-header-dark">
          <Modal.Title>📋 Quote Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          {selectedQuote && (
            <div>
              {/* Quote Information */}
              <Card className="mb-3 border-0 shadow-sm">
                <Card.Header className="card-header-light">
                  📊 Quote Information
                </Card.Header>
                <Card.Body>
                  <Row className="mb-2">
                    <Col md={6}>
                      <strong>Quote Number:</strong>
                      <p className="text-primary">{selectedQuote.quote_number}</p>
                    </Col>
                    <Col md={6}>
                      <strong>Status:</strong>
                      <p>
                        <Badge bg={getStatusBadgeVariant(selectedQuote.status)} className="px-3 py-2">
                          {selectedQuote.status}
                        </Badge>
                      </p>
                    </Col>
                  </Row>
                  <Row className="mb-2">
                    <Col md={6}>
                      <strong>Line of Business:</strong>
                      <p>{selectedQuote.line_of_business}</p>
                    </Col>
                    <Col md={6}>
                      <strong>Coverage Type:</strong>
                      <p>{selectedQuote.coverage_type || 'N/A'}</p>
                    </Col>
                  </Row>
                  <Row className="mb-2">
                    <Col md={6}>
                      <strong>Requested Date:</strong>
                      <p>{formatDate(selectedQuote.request_date)}</p>
                    </Col>
                    <Col md={6}>
                      <strong>Effective From:</strong>
                      <p>{formatDate(selectedQuote.effective_from)}</p>
                    </Col>
                  </Row>
                  <Row className="mb-2">
                    <Col md={6}>
                      <strong>Requested Coverage Limit:</strong>
                      <p>{selectedQuote.requested_limit ? formatCurrency(selectedQuote.requested_limit) : 'N/A'}</p>
                    </Col>
                    <Col md={6}>
                      <strong>Requested Deductible:</strong>
                      <p>{selectedQuote.requested_deductible ? formatCurrency(selectedQuote.requested_deductible) : 'N/A'}</p>
                    </Col>
                  </Row>
                  {selectedQuote.quoted_premium && (
                    <Row className="mb-2">
                      <Col md={12}>
                        <strong>Quoted Premium:</strong>
                        <p className="h4 text-success mb-0">{formatCurrency(selectedQuote.quoted_premium)}</p>
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>

              {/* Personal Information */}
              <Card className="mb-3 border-0 shadow-sm">
                <Card.Header className="card-header-light">
                  👤 Personal Information
                </Card.Header>
                <Card.Body>
                  <Row className="mb-2">
                    <Col md={6}>
                      <strong>Full Name:</strong>
                      <p>{selectedQuote.customer_name || 'N/A'}</p>
                    </Col>
                    <Col md={6}>
                      <strong>Email:</strong>
                      <p>{selectedQuote.email || 'N/A'}</p>
                    </Col>
                  </Row>
                  <Row className="mb-2">
                    <Col md={6}>
                      <strong>Phone:</strong>
                      <p>{selectedQuote.phone || 'N/A'}</p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Auto Insurance Details - Show only if lineOfBusiness is Auto */}
              {selectedQuote.line_of_business === 'Auto' && (
                <Card className="mb-3 border-0 shadow-sm">
                  <Card.Header className="card-header-light">
                    🚗 Auto Insurance Details
                  </Card.Header>
                  <Card.Body>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Vehicle Make:</strong>
                        <p>{selectedQuote.auto_vehicle_make || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Vehicle Model:</strong>
                        <p>{selectedQuote.auto_vehicle_model || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Vehicle Year:</strong>
                        <p>{selectedQuote.auto_vehicle_year || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>VIN:</strong>
                        <p>{selectedQuote.auto_vehicle_vin || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Vehicle Usage:</strong>
                        <p>{selectedQuote.auto_vehicle_usage || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Annual Mileage:</strong>
                        <p>{selectedQuote.auto_annual_mileage || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Driver Age:</strong>
                        <p>{selectedQuote.auto_driver_age || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Driver License:</strong>
                        <p>{selectedQuote.auto_driver_license || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Accidents (Last 5 Years):</strong>
                        <p>{selectedQuote.auto_accidents || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Previous Carrier:</strong>
                        <p>{selectedQuote.auto_previous_carrier || 'N/A'}</p>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              )}

              {/* Health Insurance Details - Show only if lineOfBusiness is Health */}
              {selectedQuote.line_of_business === 'Health' && (
                <Card className="mb-3 border-0 shadow-sm">
                  <Card.Header className="card-header-light">
                    🏥 Health Insurance Details
                  </Card.Header>
                  <Card.Body>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Number of People Covered:</strong>
                        <p>{selectedQuote.health_num_people || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Dependents:</strong>
                        <p>{selectedQuote.health_dependents || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Pre-existing Conditions:</strong>
                        <p>{selectedQuote.health_pre_existing || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Pre-existing Details:</strong>
                        <p>{selectedQuote.health_pre_existing_details || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Smoker Status:</strong>
                        <p>{selectedQuote.health_smoker_status || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Annual Income:</strong>
                        <p>{selectedQuote.health_annual_income || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Previous Insurance:</strong>
                        <p>{selectedQuote.health_previous_insurance || 'N/A'}</p>
                      </Col>
                      <Col md={6}>
                        <strong>Previous Insurance Details:</strong>
                        <p>{selectedQuote.health_previous_insurance_details || 'N/A'}</p>
                      </Col>
                    </Row>
                    <Row className="mb-2">
                      <Col md={6}>
                        <strong>Preferred Network:</strong>
                        <p>{selectedQuote.health_preferred_network || 'N/A'}</p>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              )}

              {/* Additional Notes */}
              {selectedQuote.additional_notes && (
                <Card className="mb-3 border-0 shadow-sm">
                  <Card.Header className="card-header-light">
                    📝 Additional Notes
                  </Card.Header>
                  <Card.Body>
                    <p className="mb-0">{selectedQuote.additional_notes}</p>
                  </Card.Body>
                </Card>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Policy Document Viewer Modal */}
      <Modal show={showPolicyModal} onHide={() => setShowPolicyModal(false)} size="xl" fullscreen="lg-down">
        <Modal.Header closeButton className="modal-header-dark">
          <Modal.Title>
            <i className="bi bi-file-earmark-pdf me-2"></i>
            Policy Document
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '85vh', overflowY: 'auto' }}>
          {loadingPolicy ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Loading policy document...</p>
            </div>
          ) : policyDocument ? (
            <div>
              <Card className="mb-3 border-0 shadow-sm">
                <Card.Body>
                  <Row className="mb-3">
                    <Col md={6}>
                      <strong>Policy Number:</strong>
                      <p>{policyDocument.policy_number}</p>
                    </Col>
                    <Col md={6}>
                      <strong>File Name:</strong>
                      <p>{policyDocument.file_name}</p>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={6}>
                      <strong>Effective Date:</strong>
                      <p>{policyDocument.effective_date || 'N/A'}</p>
                    </Col>
                    <Col md={6}>
                      <strong>Expiry Date:</strong>
                      <p>{policyDocument.expiry_date || 'N/A'}</p>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={6}>
                      <strong>Status:</strong>
                      <Badge bg="success">{policyDocument.policy_status}</Badge>
                    </Col>
                    <Col md={6}>
                      <strong>Document Size:</strong>
                      <p>{(policyDocument.file_size / 1024).toFixed(2)} KB</p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* PDF Viewer */}
              <Card className="border-0 shadow-sm">
                <Card.Header className="card-header-light">
                  📄 Document Preview
                </Card.Header>
                <Card.Body className="p-0">
                  {policyDocument.preview_url ? (
                    <div style={{ position: 'relative', width: '100%', minHeight: '600px' }}>
                      <iframe
                        src={`${policyDocument.preview_url}#toolbar=1&navpanes=1&scrollbar=1&zoom=125`}
                        style={{
                          width: '100%',
                          height: '600px',
                          border: 'none',
                          borderRadius: '4px'
                        }}
                        title="Policy Document Preview"
                        onError={(e) => {
                          console.error('Failed to load PDF in iframe:', e);
                          e.target.style.display = 'none';
                        }}
                      />
                      <div style={{ 
                        textAlign: 'center', 
                        padding: '10px',
                        backgroundColor: '#f8f9fa',
                        borderTop: '1px solid #dee2e6'
                      }}>
                        <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
                          If the PDF doesn't load, click Download PDF below
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-file-earmark-pdf icon-3xl text-danger"></i>
                      <p className="mt-3">PDF preview not available</p>
                      <p className="text-muted">Click Download PDF to view the document</p>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-exclamation-circle icon-3xl text-warning"></i>
              <p className="mt-3">No policy document found</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPolicyModal(false)}>
            Close
          </Button>
          {policyDocument && policyDocument.preview_url && (
            <Button 
              variant="info" 
              onClick={() => window.open(policyDocument.preview_url, '_blank')}
              className="me-2"
            >
              <i className="bi bi-box-arrow-up-right me-2"></i>
              Open in New Tab
            </Button>
          )}
          {policyDocument && policyDocument.download_url && (
            <Button variant="primary" onClick={handleDownloadPolicy}>
              <i className="bi bi-download me-2"></i>
              Download PDF
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete quote <strong>{quoteToDelete?.quote_number}</strong>?
          This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Payment Modal */}
      <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Process Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Process payment for quote <strong>{quoteForPayment?.quote_number}</strong>?</p>
          <p className="h4 text-success">Amount: {formatCurrency(quoteForPayment?.quoted_premium)}</p>
          <Alert variant="info" className="mt-3">
            <i className="bi bi-info-circle me-2"></i>
            Upon successful payment, your policy will be activated immediately.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={handleProcessPayment}
            disabled={isProcessingPayment}
          >
            {isProcessingPayment ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Processing...
              </>
            ) : (
              'Confirm Payment'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ViewQuotes;
