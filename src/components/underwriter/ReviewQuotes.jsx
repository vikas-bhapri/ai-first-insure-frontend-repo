/**
 * Review Quotes Component - Underwriter
 * View and process quote submissions from customers
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Form, Modal, Breadcrumb, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { underwriterAPI } from '../../services/api';

const ReviewQuotes = () => {
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showAIReviewModal, setShowAIReviewModal] = useState(false);
  const [aiReviewData, setAIReviewData] = useState(null);
  const [loadingAIReview, setLoadingAIReview] = useState(false);
  const [decision, setDecision] = useState('');
  const [premiumAmount, setPremiumAmount] = useState('');
  const [underwriterNotes, setUnderwriterNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching quotes from API...');
      const response = await underwriterAPI.getQuotes();
      console.log('📊 API Response:', response.data);
      
      if (response.data && response.data.quotes) {
        console.log(`✅ Found ${response.data.quotes.length} quotes`);
        setQuotes(response.data.quotes);
      } else {
        console.warn('⚠️ No quotes in response');
        setQuotes([]);
      }
    } catch (error) {
      console.error('❌ Error fetching quotes:', error);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleShowDecisionModal = () => {
    if (!selectedRow) return;
    setSelectedQuote(selectedRow);
    setDecision('');
    setPremiumAmount('');
    setUnderwriterNotes('');
    setShowDecisionModal(true);
  };

  const handleShowAIReview = async () => {
    if (!selectedRow) return;
    setSelectedQuote(selectedRow);
    setAIReviewData(null);
    setShowAIReviewModal(true);
    setLoadingAIReview(true);

    try {
      console.log('🤖 Fetching AI review for quote:', selectedRow.quote_id);
      const response = await underwriterAPI.getAIReview(selectedRow.quote_id);
      console.log('✅ AI Review received:', response.data);
      setAIReviewData(response.data);
    } catch (error) {
      console.error('❌ Error fetching AI review:', error);
      alert('Failed to load AI review: ' + (error.response?.data?.error || error.message));
      setShowAIReviewModal(false);
    } finally {
      setLoadingAIReview(false);
    }
  };

  const handleGeneratePolicyPDF = async () => {
    if (!selectedRow) return;
    try {
      console.log('📄 Generating policy PDF for quote:', selectedRow.quote_id);
      const response = await underwriterAPI.generatePolicyPDF(selectedRow.quote_id);
      
      // Download the PDF
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Policy_${selectedRow.quote_number}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert('✅ Policy PDF generated successfully!');
    } catch (error) {
      console.error('❌ Error generating policy PDF:', error);
      alert('Failed to generate policy PDF: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleRowClick = (quote) => {
    setSelectedRow(selectedRow?.quote_id === quote.quote_id ? null : quote);
  };

  const handleSubmitDecision = async () => {
    if (!decision) {
      alert('Please select a decision');
      return;
    }

    if (decision === 'Quoted' && !premiumAmount) {
      alert('Please enter premium amount for approved quotes');
      return;
    }

    try {
      setSubmitting(true);
      const response = await underwriterAPI.updateQuoteStatus(selectedQuote.quote_id, {
        status: decision,
        decision,
        premium_amount: premiumAmount ? parseFloat(premiumAmount) : null,
        underwriter_notes: underwriterNotes
      });

      if (response.data.success) {
        alert('Decision submitted successfully!');
        setShowDecisionModal(false);
        fetchQuotes(); // Refresh list
      }
    } catch (error) {
      console.error('Error submitting decision:', error);
      alert('Failed to submit decision: ' + (error.response?.data?.error || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  // Filter quotes
  const filteredQuotes = quotes.filter(q => {
    const matchesSearch = 
      q.quote_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.customer_email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All Status' || q.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  console.log('📊 Quotes state:', quotes.length, 'quotes');
  console.log('🔍 Filtered quotes:', filteredQuotes.length, 'quotes');
  console.log('🔎 Search term:', searchTerm);
  console.log('📌 Status filter:', statusFilter);

  // Calculate summary stats
  const totalQuotes = quotes.length;
  const pendingQuotes = quotes.filter(q => q.status === 'Pending' || q.status === 'In Review' || q.status === 'InReview').length;
  const approvedQuotes = quotes.filter(q => q.status === 'Bound').length;
  const totalPremium = quotes
    .filter(q => q.status === 'Bound')
    .reduce((sum, q) => sum + (parseFloat(q.quoted_premium) || 0), 0);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Pending': 'warning',
      'Under Review': 'info',
      'Approved': 'success',
      'Rejected': 'danger',
      'Quoted': 'primary'
    };
    return <Badge bg={statusMap[status] || 'secondary'}>{status}</Badge>;
  };

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Breadcrumb */}
      <Breadcrumb className="mb-3">
        <Breadcrumb.Item onClick={() => navigate('/dashboard/underwriter')} className="breadcrumb-clickable">
          Dashboard
        </Breadcrumb.Item>
        <Breadcrumb.Item active>Review Quotes</Breadcrumb.Item>
      </Breadcrumb>

      {/* Header */}
      <div className="page-header">
        <h2 className="page-title">
          📋 Quote Review
        </h2>
        <p className="page-subtitle">
          ✨ Review and process quote submissions with AI assistance
        </p>
      </div>

      {/* Summary Cards */}
      <Row className="mb-4 g-3">
        <Col md={3}>
          <Card className="shadow-sm border-0 stat-card stat-card-primary">
            <Card.Body>
              <h6 className="text-muted mb-2 text-uppercase stat-label">Total Quotes</h6>
              <h3 className="mb-0 fw-bold stat-value-primary">{totalQuotes}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 stat-card stat-card-warning">
            <Card.Body>
              <h6 className="text-muted mb-2 text-uppercase stat-label">Pending Review</h6>
              <h3 className="mb-0 fw-bold stat-value-warning">{pendingQuotes}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 stat-card stat-card-success">
            <Card.Body>
              <h6 className="text-muted mb-2 text-uppercase stat-label">Approved</h6>
              <h3 className="mb-0 fw-bold stat-value-success">{approvedQuotes}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 stat-card stat-card-purple">
            <Card.Body>
              <h6 className="text-muted mb-2 text-uppercase stat-label">Est. Premium</h6>
              <h3 className="mb-0 fw-bold stat-value-purple">{formatCurrency(totalPremium)}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters and Search */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body className="p-4">
          <Row className="align-items-center">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>🔍</InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search by quote #, customer name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option>All Status</option>
                <option>Pending</option>
                <option>In Review</option>
                <option>Quoted</option>
                <option>Bound</option>
                <option>Declined</option>
                <option>Expired</option>
              </Form.Select>
            </Col>
            <Col md={3} className="text-end">
              <Button variant="outline-primary" onClick={fetchQuotes}>
                🔄 Refresh
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Action Buttons - Show when row is selected */}
      {selectedRow && (
        <Card className="mb-3 border-0 shadow-sm alert-warning-custom">
          <Card.Body className="py-3">
            <Row className="align-items-center">
              <Col>
                <div className="d-flex align-items-center">
                  <span className="fw-bold me-2">Selected:</span>
                  <Badge bg="primary" className="me-2">{selectedRow.quote_number}</Badge>
                  <span className="text-muted">{selectedRow.customer_name}</span>
                </div>
              </Col>
              <Col xs="auto">
                <div className="d-flex gap-2">
                  {selectedRow.status === 'Bound' ? (
                    <Button
                      size="sm"
                      variant="success"
                      onClick={handleGeneratePolicyPDF}
                    >
                      📄 GENERATE POLICY PDF
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="info"
                        onClick={handleShowAIReview}
                      >
                        🤖 AI REVIEW
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={handleShowDecisionModal}
                        disabled={selectedRow.status === 'Quoted' || selectedRow.status === 'Declined' || selectedRow.status === 'Bound'}
                      >
                        {selectedRow.status === 'Quoted' || selectedRow.status === 'Declined' || selectedRow.status === 'Bound' ? '✓ PROCESSED' : '📝 REVIEW'}
                      </Button>
                    </>
                  )}
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Quotes Table */}
      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading quotes...</p>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="text-center py-5">
              <h4 className="text-muted">📭 No quotes found</h4>
              <p className="text-muted">No quotes match your search criteria</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-header-light">
                  <tr>
                    <th className="table-header-narrow"></th>
                    <th>Quote #</th>
                    <th>Customer</th>
                    <th>Type</th>
                    <th>Coverage</th>
                    <th>Limit Amount</th>
                    <th>Submitted</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotes.map((quote, index) => (
                    <tr 
                      key={index}
                      onClick={() => handleRowClick(quote)}
                      className={`table-row-clickable ${selectedRow?.quote_id === quote.quote_id ? 'table-row-selected' : ''}`}
                    >
                      <td className="text-center">
                        <div className={`table-cell-checkbox ${selectedRow?.quote_id === quote.quote_id ? 'table-cell-checkbox-checked' : ''}`}>
                          {selectedRow?.quote_id === quote.quote_id && (
                            <span className="table-cell-checkbox-icon">✓</span>
                          )}
                        </div>
                      </td>
                      <td className="fw-bold text-primary">{quote.quote_number}</td>
                      <td>
                        <div className="fw-bold">{quote.customer_name}</div>
                        <small className="text-muted">{quote.customer_email}</small>
                      </td>
                      <td>{quote.line_of_business}</td>
                      <td>{quote.coverage_type}</td>
                      <td className="fw-bold">{formatCurrency(quote.requested_limit_amount)}</td>
                      <td>
                        <small>{new Date(quote.created_date).toLocaleDateString()}</small>
                      </td>
                      <td>{getStatusBadge(quote.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Decision Modal */}
      <Modal show={showDecisionModal} onHide={() => setShowDecisionModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>📋 Review Quote: {selectedQuote?.quote_number}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedQuote && (
            <>
              {/* Quote Details */}
              <Card className="mb-3 border-0 bg-light-gray">
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <p className="mb-2"><strong>Customer:</strong> {selectedQuote.customer_name}</p>
                      <p className="mb-2"><strong>Email:</strong> {selectedQuote.customer_email}</p>
                      <p className="mb-2"><strong>Phone:</strong> {selectedQuote.customer_phone}</p>
                    </Col>
                    <Col md={6}>
                      <p className="mb-2"><strong>Type:</strong> {selectedQuote.line_of_business}</p>
                      <p className="mb-2"><strong>Coverage:</strong> {selectedQuote.coverage_type}</p>
                      <p className="mb-2"><strong>Limit:</strong> {formatCurrency(selectedQuote.requested_limit_amount)}</p>
                      <p className="mb-2"><strong>Deductible:</strong> {formatCurrency(selectedQuote.requested_deductible_amount)}</p>
                    </Col>
                  </Row>
                  
                  {/* Auto Insurance Details */}
                  {selectedQuote.line_of_business === 'Auto' && (
                    <div className="mt-3">
                      <h6 className="text-primary mb-2">🚗 Auto Insurance Details</h6>
                      <Row>
                        <Col md={6}>
                          {selectedQuote.auto_vehicle_make && (
                            <p className="mb-1"><strong>Make:</strong> {selectedQuote.auto_vehicle_make}</p>
                          )}
                          {selectedQuote.auto_vehicle_model && (
                            <p className="mb-1"><strong>Model:</strong> {selectedQuote.auto_vehicle_model}</p>
                          )}
                          {selectedQuote.auto_vehicle_year && (
                            <p className="mb-1"><strong>Year:</strong> {selectedQuote.auto_vehicle_year}</p>
                          )}
                          {selectedQuote.auto_vehicle_vin && (
                            <p className="mb-1"><strong>VIN:</strong> {selectedQuote.auto_vehicle_vin}</p>
                          )}
                          {selectedQuote.auto_vehicle_usage && (
                            <p className="mb-1"><strong>Usage:</strong> {selectedQuote.auto_vehicle_usage}</p>
                          )}
                        </Col>
                        <Col md={6}>
                          {selectedQuote.auto_annual_mileage && (
                            <p className="mb-1"><strong>Annual Mileage:</strong> {selectedQuote.auto_annual_mileage}</p>
                          )}
                          {selectedQuote.auto_driver_age && (
                            <p className="mb-1"><strong>Driver Age:</strong> {selectedQuote.auto_driver_age}</p>
                          )}
                          {selectedQuote.auto_driver_license && (
                            <p className="mb-1"><strong>License Number:</strong> {selectedQuote.auto_driver_license}</p>
                          )}
                          {selectedQuote.auto_accidents && (
                            <p className="mb-1"><strong>Accidents (5 yrs):</strong> {selectedQuote.auto_accidents}</p>
                          )}
                          {selectedQuote.auto_previous_carrier && (
                            <p className="mb-1"><strong>Previous Carrier:</strong> {selectedQuote.auto_previous_carrier}</p>
                          )}
                        </Col>
                      </Row>
                    </div>
                  )}
                  
                  {/* Health Insurance Details */}
                  {selectedQuote.line_of_business === 'Health' && (
                    <div className="mt-3">
                      <h6 className="text-primary mb-2">🏥 Health Insurance Details</h6>
                      <Row>
                        <Col md={6}>
                          {selectedQuote.health_num_people && (
                            <p className="mb-1"><strong>People Covered:</strong> {selectedQuote.health_num_people}</p>
                          )}
                          {selectedQuote.health_dependents && (
                            <p className="mb-1"><strong>Dependents:</strong> {selectedQuote.health_dependents}</p>
                          )}
                          {selectedQuote.health_smoker_status && (
                            <p className="mb-1"><strong>Smoker Status:</strong> {selectedQuote.health_smoker_status}</p>
                          )}
                          {selectedQuote.health_annual_income > 0 && (
                            <p className="mb-1"><strong>Annual Income:</strong> {selectedQuote.health_annual_income}</p>
                          )}
                          {selectedQuote.health_preferred_network && (
                            <p className="mb-1"><strong>Preferred Network:</strong> {selectedQuote.health_preferred_network}</p>
                          )}
                        </Col>
                        <Col md={6}>
                          {selectedQuote.health_pre_existing && (
                            <p className="mb-1"><strong>Pre-existing Conditions:</strong> {selectedQuote.health_pre_existing}</p>
                          )}
                          {selectedQuote.health_pre_existing_details && (
                            <p className="mb-1"><strong>Details:</strong> {selectedQuote.health_pre_existing_details}</p>
                          )}
                          {selectedQuote.health_previous_insurance && (
                            <p className="mb-1"><strong>Previous Insurance:</strong> {selectedQuote.health_previous_insurance}</p>
                          )}
                          {selectedQuote.health_previous_insurance_details && (
                            <p className="mb-1"><strong>Previous Details:</strong> {selectedQuote.health_previous_insurance_details}</p>
                          )}
                        </Col>
                      </Row>
                    </div>
                  )}
                  
                  {selectedQuote.additional_notes && (
                    <p className="mb-0 mt-3"><strong>Notes:</strong> {selectedQuote.additional_notes}</p>
                  )}
                </Card.Body>
              </Card>

              {/* Decision Form */}
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Decision *</Form.Label>
                  <Form.Select value={decision} onChange={(e) => setDecision(e.target.value)}>
                    <option value="">-- Select Decision --</option>
                    <option value="Quoted">✅ Approve Quote (Ready for Payment)</option>
                    <option value="Declined">❌ Decline Quote</option>
                    <option value="In Review">📋 Request Additional Information</option>
                  </Form.Select>
                </Form.Group>

                {decision === 'Quoted' && (
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Premium Amount * (Annual)</Form.Label>
                    <InputGroup>
                      <InputGroup.Text>$</InputGroup.Text>
                      <Form.Control
                        type="number"
                        placeholder="Enter premium amount"
                        value={premiumAmount}
                        onChange={(e) => setPremiumAmount(e.target.value)}
                        step="0.01"
                      />
                    </InputGroup>
                    <Form.Text className="text-muted">
                      Suggested: {formatCurrency(selectedQuote.requested_limit_amount * 0.05)} (5% of coverage)
                    </Form.Text>
                  </Form.Group>
                )}

                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Underwriter Notes</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Add any notes or comments..."
                    value={underwriterNotes}
                    onChange={(e) => setUnderwriterNotes(e.target.value)}
                  />
                </Form.Group>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDecisionModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmitDecision}
            disabled={submitting || !decision}
          >
            {submitting ? '⏳ Processing...' : '✅ Submit Decision'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* AI Review Modal */}
      <Modal show={showAIReviewModal} onHide={() => setShowAIReviewModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>🤖 AI-Powered Quote Review: {selectedQuote?.quote_number}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scrollable">
          {loadingAIReview ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading AI Review...</span>
              </div>
              <p className="mt-3">🤖 AI analyzing quote, documents, and eligibility...</p>
            </div>
          ) : aiReviewData ? (
            <>
              {/* Quote Details Section */}
              <Card className="mb-3">
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">📋 Quote Details</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <p><strong>Customer:</strong> {aiReviewData.quote_details.customer_name}</p>
                      <p><strong>Email:</strong> {aiReviewData.quote_details.email}</p>
                      <p><strong>DOB:</strong> {aiReviewData.quote_details.date_of_birth || 'N/A'}</p>
                      <p><strong>Gender:</strong> {aiReviewData.quote_details.gender || 'N/A'}</p>
                    </Col>
                    <Col md={6}>
                      <p><strong>Address:</strong> {aiReviewData.quote_details.address}</p>
                      <p><strong>City/State:</strong> {aiReviewData.quote_details.city}, {aiReviewData.quote_details.state} {aiReviewData.quote_details.zip_code}</p>
                      <p><strong>Line of Business:</strong> {aiReviewData.quote_details.line_of_business}</p>
                      <p><strong>Coverage:</strong> {formatCurrency(aiReviewData.quote_details.requested_limit_amount)}</p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Uploaded Documents Section */}
              <Card className="mb-3">
                <Card.Header className="bg-info text-white">
                  <h5 className="mb-0">📎 Uploaded Documents ({aiReviewData.documents.length})</h5>
                </Card.Header>
                <Card.Body>
                  {aiReviewData.documents.length === 0 ? (
                    <p className="text-muted">⚠️ No documents uploaded</p>
                  ) : (
                    <Table striped bordered hover size="sm">
                      <thead>
                        <tr>
                          <th>File Name</th>
                          <th>Type</th>
                          <th>Uploaded</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {aiReviewData.documents.map((doc, idx) => (
                          <tr key={idx}>
                            <td>{doc.file_name}</td>
                            <td><Badge bg="secondary">{doc.document_type}</Badge></td>
                            <td>{new Date(doc.uploaded_at).toLocaleString()}</td>
                            <td>
                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => window.open(doc.blob_url, '_blank')}
                              >
                                📄 View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>

              {/* AI Summary Section */}
              <Card className="mb-3">
                <Card.Header className="bg-success text-white">
                  <h5 className="mb-0">✨ AI-Generated Summary</h5>
                </Card.Header>
                <Card.Body>
                  <div className="p-3 ai-section">
                    {(() => {
                      let summaryContent = aiReviewData.ai_summary;
                      
                      // If it's a string, parse it to extract summary and structured data
                      if (typeof summaryContent === 'string') {
                        // Split the content at "**Extracted Data (JSON):**"
                        const parts = summaryContent.split(/\*\*Extracted Data \(JSON\):\*\*/);
                        
                        // Get the summary text (first part, remove "**Summary:**" prefix)
                        let summaryText = parts[0].replace(/\*\*Summary:\*\*\s*/i, '').trim();
                        
                        // Try to extract JSON data from the second part
                        let parsedData = null;
                        if (parts.length > 1) {
                          const jsonMatch = parts[1].match(/```json\s*([\s\S]*?)\s*```/);
                          if (jsonMatch) {
                            try {
                              parsedData = JSON.parse(jsonMatch[1]);
                            } catch (e) {
                              console.error('Failed to parse JSON from AI summary', e);
                            }
                          }
                        }
                        
                        return (
                          <>
                            {/* Summary Description */}
                            {summaryText && (
                              <div className="mb-4">
                                <p className="content-text-lg content-paragraph">
                                  {summaryText}
                                </p>
                              </div>
                            )}
                            
                            {/* Structured Data as Bullet Points */}
                            {parsedData && (
                              <>
                                {/* Applicant Information */}
                                {parsedData['Applicant Information'] && (
                                  <div className="mb-3">
                                    <h6 className="fw-bold text-primary mb-2">👤 Applicant Information</h6>
                                    <ul className="content-list">
                                      {Object.entries(parsedData['Applicant Information']).map(([key, value]) => (
                                        value && value !== 'null' && value !== null && (
                                          <li key={key}>
                                            <strong>{key}:</strong> {value}
                                          </li>
                                        )
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                
                                {/* Coverage Details */}
                                {parsedData['Coverage Details'] && (
                                  <div className="mb-3">
                                    <h6 className="fw-bold text-primary mb-2">📋 Coverage Details</h6>
                                    <ul className="content-list">
                                      {Object.entries(parsedData['Coverage Details']).map(([key, value]) => (
                                        <li key={key}>
                                          <strong>{key}:</strong> {value !== null && value !== 'null' ? value : 'Not specified'}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                
                                {/* Risk Factors */}
                                {parsedData['Risk Factors'] && (
                                  <div className="mb-3">
                                    <h6 className="fw-bold text-primary mb-2">⚠️ Risk Factors</h6>
                                    <ul className="content-list">
                                      {Object.entries(parsedData['Risk Factors']).map(([key, value]) => (
                                        <li key={key}>
                                          <strong>{key}:</strong> {value !== null && value !== 'null' ? value : 'Not provided'}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                
                                {/* Key Considerations for Underwriting */}
                                {parsedData['Key Considerations for Underwriting'] && Array.isArray(parsedData['Key Considerations for Underwriting']) && (
                                  <div className="mb-3">
                                    <h6 className="fw-bold text-danger mb-2">🔑 Key Considerations for Underwriting</h6>
                                    <ul className="content-list">
                                      {parsedData['Key Considerations for Underwriting'].map((point, idx) => (
                                        <li key={idx}>{point}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </>
                            )}
                            
                            {/* Fallback if no parsed data but we have summary */}
                            {!parsedData && summaryText && (
                              <p className="content-text-lg">
                                {summaryText}
                              </p>
                            )}
                            
                            {/* Ultimate fallback */}
                            {!summaryText && !parsedData && (
                              <p>No summary available</p>
                            )}
                          </>
                        );
                      }
                      
                      // If it's already an object
                      if (typeof summaryContent === 'object' && summaryContent !== null) {
                        return (
                          <>
                            {summaryContent.summary && (
                              <div className="mb-4">
                                <p className="content-text-lg">{summaryContent.summary}</p>
                              </div>
                            )}
                            {summaryContent.key_points && summaryContent.key_points.length > 0 && (
                              <div>
                                <h6 className="fw-bold text-primary mb-2">🔑 Key Points</h6>
                                <ul className="content-list">
                                  {summaryContent.key_points.map((point, idx) => (
                                    <li key={idx}>{point}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </>
                        );
                      }
                      
                      return <p>No summary available</p>;
                    })()}
                  </div>
                </Card.Body>
              </Card>

              {/* Eligibility Check Section */}
              <Card className="mb-3">
                <Card.Header className="bg-warning text-dark">
                  <h5 className="mb-0">🔍 RAG-Based Eligibility Check</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={12}>
                      <h6>Decision:</h6>
                      <Badge bg={
                        aiReviewData.eligibility_check.decision === 'approve' ? 'success' :
                        aiReviewData.eligibility_check.decision === 'deny' ? 'danger' : 'warning'
                      } className="mb-3 badge-lg">
                        {aiReviewData.eligibility_check.decision === 'approve' ? '✅ Approve' :
                         aiReviewData.eligibility_check.decision === 'deny' ? '❌ Deny' : '📋 Request Info'}
                      </Badge>
                    </Col>
                  </Row>
                  <div className="mt-3">
                    <h6>Reasoning:</h6>
                    <p className="content-preformatted">
                      {aiReviewData.eligibility_check.reasoning}
                    </p>
                  </div>
                  {aiReviewData.eligibility_check.cited_clauses && aiReviewData.eligibility_check.cited_clauses.length > 0 && (
                    <div className="mt-3">
                      <h6>Cited Policy Clauses:</h6>
                      {aiReviewData.eligibility_check.cited_clauses.map((clause, idx) => (
                        <div key={idx} className="mb-2 p-2 ai-item">
                          <small><strong>{clause.clause_id}</strong> - {clause.source}</small>
                          <p className="mb-0">{clause.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>

              {/* Recommendations Section */}
              <Card className="mb-3">
                <Card.Header className="bg-danger text-white">
                  <h5 className="mb-0">💡 Recommendations & Next Steps</h5>
                </Card.Header>
                <Card.Body>
                  {aiReviewData.recommendations.length === 0 ? (
                    <p className="text-muted">No specific recommendations at this time</p>
                  ) : (
                    <div>
                      {aiReviewData.recommendations.map((rec, idx) => (
                        <div key={idx} className={`mb-3 p-3 recommendation-box ${
                          rec.priority === 'high' ? 'recommendation-box-high' : 
                          rec.priority === 'medium' ? 'recommendation-box-medium' : 
                          'recommendation-box-low'
                        }`}>
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <Badge bg={rec.priority === 'high' ? 'danger' : rec.priority === 'medium' ? 'warning' : 'success'}>
                                {rec.priority.toUpperCase()}
                              </Badge>
                              <Badge bg="secondary" className="ms-2">{rec.category}</Badge>
                            </div>
                          </div>
                          <p className="mt-2 mb-1"><strong>{rec.message}</strong></p>
                          <small className="text-muted">Action: {rec.action}</small>
                        </div>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            </>
          ) : (
            <p className="text-muted">No AI review data available</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAIReviewModal(false)}>
            Close
          </Button>
          {aiReviewData && (
            <Button 
              variant="primary" 
              onClick={() => {
                setShowAIReviewModal(false);
                handleShowDecisionModal(selectedQuote);
              }}
            >
              📝 Make Decision
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ReviewQuotes;
