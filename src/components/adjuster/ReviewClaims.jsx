/**
 * Adjuster - Review Claims
 * View and process all submitted claims for adjudication
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Spinner, Alert, Breadcrumb, Form, InputGroup, Modal, ListGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { adjusterAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const ReviewClaims = () => {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRow, setSelectedRow] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewData, setReviewData] = useState({
    status: '',
    approved_amount: '',
    adjuster_notes: ''
  });
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showFraudModal, setShowFraudModal] = useState(false);
  const [fraudAnalysis, setFraudAnalysis] = useState(null);
  const [analyzingFraud, setAnalyzingFraud] = useState(false);

  useEffect(() => {
    fetchClaims();
  }, []);

  useEffect(() => {
    filterClaims();
  }, [claims, searchTerm, statusFilter]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if user is authenticated
      const token = localStorage.getItem('access_token');
      const userRole = localStorage.getItem('user_role');
      
      console.log('🔍 Fetching claims - Token:', token ? 'Present' : 'Missing', 'Role:', userRole);
      
      if (!token) {
        setError('Please login to view claims.');
        setLoading(false);
        return;
      }
      
      if (userRole !== 'adjuster' && userRole !== 'admin') {
        setError('Access denied. Adjuster role required.');
        setLoading(false);
        return;
      }
      
      const data = await adjusterAPI.getAllClaims();
      console.log('📊 Claims data received:', data);
      setClaims(data.claims || []);
    } catch (err) {
      console.error('❌ Error fetching claims:', err);
      console.error('Error details:', err.response?.data || err.message);
      setError(`Failed to load claims: ${err.response?.data?.error || err.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  const filterClaims = () => {
    let filtered = [...claims];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(claim =>
        claim.claim_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.policy_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.claim_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(claim => claim.status?.toLowerCase() === statusFilter.toLowerCase());
    }

    setFilteredClaims(filtered);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Submitted': { bg: 'primary', text: 'Submitted' },
      'Under Review': { bg: 'info', text: 'Under Review' },
      'Approved': { bg: 'success', text: 'Approved' },
      'Denied': { bg: 'danger', text: 'Denied' },
      'Settled': { bg: 'secondary', text: 'Settled' },
      'Pending': { bg: 'warning', text: 'Pending' }
    };
    const statusInfo = statusMap[status] || { bg: 'secondary', text: status || 'Unknown' };
    return <Badge bg={statusInfo.bg} className="px-3 py-2">{statusInfo.text}</Badge>;
  };

  const formatCurrency = (amount) => {
    if (!amount) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateLong = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewDetails = () => {
    if (!selectedRow) return;
    setSelectedClaim(selectedRow);
    setShowDetailsModal(true);
  };

  const handleReviewClaim = () => {
    if (!selectedRow) return;
    setSelectedClaim(selectedRow);
    setReviewData({
      status: selectedRow.status || '',
      approved_amount: selectedRow.approved_amount || selectedRow.estimated_amount || '',
      adjuster_notes: ''
    });
    setUploadedFiles([]);
    setShowReviewModal(true);
  };

  const handleRowClick = (claim) => {
    setSelectedRow(selectedRow?.claim_id === claim.claim_id ? null : claim);
  };

  const handleCloseDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedClaim(null);
  };

  const handleCloseReviewModal = () => {
    setShowReviewModal(false);
    setSelectedClaim(null);
    setReviewData({ status: '', approved_amount: '', adjuster_notes: '' });
    setUploadedFiles([]);
  };

  const handleDownloadDocument = (documentUrl) => {
    if (documentUrl) {
      window.open(documentUrl, '_blank');
    } else {
      alert('Document not available for download');
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setUploadedFiles(files);
  };

  const handleRemoveFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleFraudAnalysis = async () => {
    if (!selectedRow) return;
    
    try {
      setAnalyzingFraud(true);
      setFraudAnalysis(null);
      
      console.log('🔍 Starting fraud analysis for claim:', selectedRow.claim_id);
      
      const response = await adjusterAPI.analyzeFraud(selectedRow.claim_id);
      
      console.log('✅ Fraud analysis response:', response);
      
      // Access response.data since axios wraps the response
      if (response.data && response.data.success) {
        setFraudAnalysis(response.data.analysis);
        setShowFraudModal(true);
      } else {
        alert(`Fraud analysis failed: ${response.data?.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('❌ Error analyzing fraud:', err);
      alert(`Failed to analyze claim: ${err.response?.data?.error || err.message}`);
    } finally {
      setAnalyzingFraud(false);
    }
  };

  const handleCloseFraudModal = () => {
    setShowFraudModal(false);
    setFraudAnalysis(null);
  };

  const getRiskColor = (score) => {
    if (score >= 80) return '#DC2626'; // Critical - Red
    if (score >= 60) return '#EA580C'; // High - Orange
    if (score >= 30) return '#F59E0B'; // Medium - Yellow
    return '#10B981'; // Low - Green
  };

  const getRiskBadge = (level) => {
    const levelMap = {
      'Critical': { bg: 'danger', icon: '🚨' },
      'High': { bg: 'warning', icon: '⚠️' },
      'Medium': { bg: 'info', icon: '📊' },
      'Low': { bg: 'success', icon: '✅' }
    };
    const info = levelMap[level] || { bg: 'secondary', icon: '❓' };
    return <Badge bg={info.bg} className="px-3 py-2">{info.icon} {level}</Badge>;
  };

  const handleSubmitReview = async () => {
    try {
      if (!selectedClaim) return;

      // Create FormData to handle file uploads
      const formData = new FormData();
      formData.append('status', reviewData.status);
      formData.append('approved_amount', parseFloat(reviewData.approved_amount) || 0);
      formData.append('adjuster_notes', reviewData.adjuster_notes);
      
      // Append files if any
      if (uploadedFiles.length > 0) {
        uploadedFiles.forEach((file, index) => {
          formData.append('documents', file);
        });
      }

      await adjusterAPI.updateClaimStatus(selectedClaim.claim_id, formData);

      alert('Claim review submitted successfully!');
      handleCloseReviewModal();
      fetchClaims(); // Refresh the list
    } catch (err) {
      console.error('Error submitting review:', err);
      alert(`Failed to submit review: ${err.response?.data?.error || err.message}`);
    }
  };

  // Calculate summary stats
  const totalClaims = claims.length;
  const pendingClaims = claims.filter(c => c.status === 'Submitted' || c.status === 'Under Review').length;
  const approvedClaims = claims.filter(c => c.status === 'Approved').length;
  const totalSettled = claims
    .filter(c => c.status === 'Approved' || c.status === 'Settled')
    .reduce((sum, c) => sum + (parseFloat(c.approved_amount) || parseFloat(c.settlement_amount) || 0), 0);

  return (
    <Container fluid className="mt-4 mb-5">
      {/* Header with Breadcrumb */}
      <Breadcrumb className="mb-3">
        <Breadcrumb.Item onClick={() => navigate('/dashboard/adjuster')} className="breadcrumb-clickable">
          Dashboard
        </Breadcrumb.Item>
        <Breadcrumb.Item active>Review Claims</Breadcrumb.Item>
      </Breadcrumb>

      <div className="mb-4 p-4 rounded shadow-sm bg-gradient-blue-green">
        <h2 className="mb-1 fw-bold text-ey-dark">
          📋 Claims Review
        </h2>
        <p className="text-muted mb-0 d-flex align-items-center">
          <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
          <span>Review and process submitted claims with AI assistance</span>
        </p>
      </div>

      {/* Summary Cards */}
      <Row className="mb-4 g-4">
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 detail-card-blue">
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Total Claims</h6>
              <h3 className="mb-0 fw-bold text-blue">{totalClaims}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 detail-card-warning">
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Pending Review</h6>
              <h3 className="mb-0 fw-bold text-warning-color">{pendingClaims}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 detail-card-success">
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Approved</h6>
              <h3 className="mb-0 fw-bold text-success-color">{approvedClaims}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 detail-card-green">
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Total Settled</h6>
              <h3 className="mb-0 fw-bold text-green">{formatCurrency(totalSettled)}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Command Bar */}
      <Card className="shadow-sm border-0 mb-3 bg-gradient-gray">
        <Card.Body className="p-3">
          <Row className="align-items-center">
            <Col md={6}>
              <div className="d-flex gap-2">
                <Button 
                  variant="primary" 
                  size="sm"
                  disabled={!selectedRow}
                  onClick={handleViewDetails}
                  className={selectedRow ? 'btn-gradient-blue' : 'btn-gradient-blue-disabled'}
                >
                  👁️ View Details
                </Button>
                <Button 
                  variant="success" 
                  size="sm"
                  disabled={!selectedRow}
                  onClick={handleReviewClaim}
                  className={selectedRow ? 'btn-gradient-green' : 'btn-gradient-blue-disabled'}
                >
                  ✍️ Review/Update
                </Button>
                <Button 
                  variant="warning" 
                  size="sm"
                  disabled={!selectedRow || analyzingFraud}
                  onClick={handleFraudAnalysis}
                  className={(selectedRow && !analyzingFraud) ? 'btn-gradient-warning' : 'btn-gradient-blue-disabled'}
                >
                  {analyzingFraud ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-1" />
                      Analyzing...
                    </>
                  ) : (
                    <>🔍 AI Fraud Analysis</>
                  )}
                </Button>
                <Button 
                  variant="outline-secondary" 
                  size="sm"
                  disabled={!selectedRow || !selectedRow.documents_blob_url}
                  onClick={() => selectedRow && handleDownloadDocument(selectedRow.documents_blob_url)}
                >
                  📎 Documents
                </Button>
              </div>
            </Col>
            <Col md={6}>
              <InputGroup size="sm">
                <Form.Control
                  type="text"
                  placeholder="Search by claim #, policy #, type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Form.Select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="select-max-w-180"
                >
                  <option value="all">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="under review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="denied">Denied</option>
                  <option value="settled">Settled</option>
                </Form.Select>
              </InputGroup>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Claims Table */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading claims...</p>
        </div>
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : (
        <Row>
          <Col>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-0">
                <div className="overflow-x-auto">
                  <Table hover responsive className="mb-0">
                    <thead className="table-header-light">
                      <tr>
                        <th className="table-col-40px"></th>
                        <th>Claim #</th>
                        <th>Policy #</th>
                        <th>Type</th>
                        <th>Date of Loss</th>
                        <th>Estimated Amount</th>
                        <th>Approved Amount</th>
                        <th>Status</th>
                        <th>Submitted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredClaims.length === 0 ? (
                        <tr>
                          <td colSpan="9" className="text-center py-4 text-muted">
                            {searchTerm || statusFilter !== 'all' ? 'No claims match your filters' : 'No claims to review'}
                          </td>
                        </tr>
                      ) : (
                        filteredClaims.map((claim) => (
                          <tr 
                            key={claim.claim_id}
                            onClick={() => handleRowClick(claim)}
                            className={`table-row-clickable ${selectedRow?.claim_id === claim.claim_id ? 'table-row-selected' : ''}`}
                          >
                            <td>
                              <Form.Check 
                                type="radio"
                                name="selectedClaim"
                                checked={selectedRow?.claim_id === claim.claim_id}
                                onChange={() => handleRowClick(claim)}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </td>
                            <td className="fw-bold text-primary">{claim.claim_number}</td>
                            <td>{claim.policy_number}</td>
                            <td>{claim.claim_type}</td>
                            <td>{formatDate(claim.date_of_loss)}</td>
                            <td>{formatCurrency(claim.estimated_amount)}</td>
                            <td>{claim.approved_amount ? formatCurrency(claim.approved_amount) : '-'}</td>
                            <td>{getStatusBadge(claim.status)}</td>
                            <td>{formatDate(claim.created_date)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Claim Details Modal */}
      <Modal show={showDetailsModal} onHide={handleCloseDetailsModal} size="xl" centered>
        <Modal.Header closeButton className="modal-header-gradient-blue">
          <Modal.Title className="fw-bold">
            <span className="icon-24px me-2">📋</span>
            {selectedClaim?.claim_number}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scroll">
          {selectedClaim && (
            <>
              {/* Status and Overview */}
              <Row className="mb-4">
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100 detail-card-blue">
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Policy</h6>
                      <h5 className="mb-0 fw-bold text-blue">{selectedClaim.policy_number}</h5>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100 detail-card-warning">
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Estimated</h6>
                      <h5 className="mb-0 fw-bold text-warning-color">{formatCurrency(selectedClaim.estimated_amount)}</h5>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100 detail-card-success">
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Approved</h6>
                      <h5 className="mb-0 fw-bold text-success-color">
                        {selectedClaim.approved_amount ? formatCurrency(selectedClaim.approved_amount) : 'Pending'}
                      </h5>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100 detail-card-green">
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase stat-label-sm">Status</h6>
                      <div>{getStatusBadge(selectedClaim.status)}</div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Row>
                {/* Claim Information */}
                <Col md={8}>
                  <Card className="shadow-sm border-0 mb-3 bg-gradient-gray">
                    <Card.Body className="p-3">
                      <h5 className="mb-3 fw-bold">📋 Claim Information</h5>
                      
                      <Table borderless size="sm" className="mb-0">
                        <tbody>
                          <tr>
                            <td className="text-muted table-col-40">Claim Type</td>
                            <td className="fw-bold">{selectedClaim.claim_type}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Date of Loss</td>
                            <td className="fw-bold">{formatDate(selectedClaim.date_of_loss)}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Location of Loss</td>
                            <td className="fw-bold">{selectedClaim.location_of_loss || '-'}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Description</td>
                            <td className="fw-bold">{selectedClaim.description || '-'}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Created Date</td>
                            <td className="fw-bold">{formatDateLong(selectedClaim.created_date)}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Last Updated</td>
                            <td className="fw-bold">{formatDateLong(selectedClaim.updated_date)}</td>
                          </tr>
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>

                  {/* Type-specific details */}
                  {(selectedClaim.vehicle_info || selectedClaim.driver_license || selectedClaim.police_report_number) && (
                    <Card className="shadow-sm border-0 mb-3 bg-gradient-gray">
                      <Card.Body className="p-3">
                        <h5 className="mb-3 fw-bold">🚗 Vehicle/Auto Information</h5>
                        
                        <Table borderless size="sm" className="mb-0">
                          <tbody>
                            {selectedClaim.vehicle_info && (
                              <tr>
                                <td className="text-muted table-col-40">Vehicle Information</td>
                                <td className="fw-bold">{selectedClaim.vehicle_info}</td>
                              </tr>
                            )}
                            {selectedClaim.driver_license && (
                              <tr>
                                <td className="text-muted">Driver License</td>
                                <td className="fw-bold">{selectedClaim.driver_license}</td>
                              </tr>
                            )}
                            {selectedClaim.police_report_number && (
                              <tr>
                                <td className="text-muted">Police Report Number</td>
                                <td className="fw-bold">{selectedClaim.police_report_number}</td>
                              </tr>
                            )}
                          </tbody>
                        </Table>
                      </Card.Body>
                    </Card>
                  )}

                  {(selectedClaim.hospital_info || selectedClaim.diagnosis || selectedClaim.treatment_date) && (
                    <Card className="shadow-sm border-0 mb-3 bg-gradient-gray">
                      <Card.Body className="p-3">
                        <h5 className="mb-3 fw-bold">🏥 Health/Medical Information</h5>
                        
                        <Table borderless size="sm" className="mb-0">
                          <tbody>
                            {selectedClaim.hospital_info && (
                              <tr>
                                <td className="text-muted table-col-40">Hospital/Provider</td>
                                <td className="fw-bold">{selectedClaim.hospital_info}</td>
                              </tr>
                            )}
                            {selectedClaim.diagnosis && (
                              <tr>
                                <td className="text-muted">Diagnosis</td>
                                <td className="fw-bold">{selectedClaim.diagnosis}</td>
                              </tr>
                            )}
                            {selectedClaim.treatment_date && (
                              <tr>
                                <td className="text-muted">Treatment Date</td>
                                <td className="fw-bold">{formatDate(selectedClaim.treatment_date)}</td>
                              </tr>
                            )}
                          </tbody>
                        </Table>
                      </Card.Body>
                    </Card>
                  )}

                  {(selectedClaim.property_address || selectedClaim.damage_type) && (
                    <Card className="shadow-sm border-0 bg-gradient-gray">
                      <Card.Body className="p-3">
                        <h5 className="mb-3 fw-bold">🏠 Property Information</h5>
                        
                        <Table borderless size="sm" className="mb-0">
                          <tbody>
                            {selectedClaim.property_address && (
                              <tr>
                                <td className="text-muted table-col-40">Property Address</td>
                                <td className="fw-bold">{selectedClaim.property_address}</td>
                              </tr>
                            )}
                            {selectedClaim.damage_type && (
                              <tr>
                                <td className="text-muted">Damage Type</td>
                                <td className="fw-bold">{selectedClaim.damage_type}</td>
                              </tr>
                            )}
                          </tbody>
                        </Table>
                      </Card.Body>
                    </Card>
                  )}
                </Col>

                {/* Documents and Timeline */}
                <Col md={4}>
                  {/* Documents Section */}
                  <Card className="shadow-sm border-0 mb-3 bg-gradient-gray">
                    <Card.Body className="p-3">
                      <h5 className="mb-3 fw-bold">📎 Documents</h5>
                      
                      {selectedClaim.documents_count > 0 ? (
                        <>
                          <div className="mb-3">
                            <Badge bg="info" pill className="px-3 py-2">
                              {selectedClaim.documents_count} {selectedClaim.documents_count === 1 ? 'Document' : 'Documents'}
                            </Badge>
                          </div>
                          
                          <ListGroup variant="flush">
                            {selectedClaim.documents_blob_url && (
                              <ListGroup.Item className="px-0 py-2 border-0 border-bottom">
                                <div className="d-flex justify-content-between align-items-center">
                                  <div className="text-size-sm">
                                    <div className="fw-bold">📄 Claim Documents</div>
                                    <small className="text-muted">Uploaded {formatDate(selectedClaim.created_date)}</small>
                                  </div>
                                  <Button 
                                    size="sm" 
                                    variant="outline-primary"
                                    onClick={() => handleDownloadDocument(selectedClaim.documents_blob_url)}
                                  >
                                    📥
                                  </Button>
                                </div>
                              </ListGroup.Item>
                            )}
                          </ListGroup>
                        </>
                      ) : (
                        <div className="text-center py-3">
                          <span className="icon-36px">📭</span>
                          <p className="text-muted mt-2 mb-0 text-size-sm">No documents uploaded</p>
                        </div>
                      )}
                    </Card.Body>
                  </Card>

                  {/* Status Timeline */}
                  <Card className="shadow-sm border-0 bg-gradient-gray">
                    <Card.Body className="p-3">
                      <h5 className="mb-3 fw-bold">📊 Status Timeline</h5>
                      
                      <ListGroup variant="flush">
                        <ListGroup.Item className="px-0 py-2 border-0 border-bottom">
                          <div className="d-flex align-items-start">
                            <div className="me-2">
                              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center icon-28px"> 
                                ✓
                              </div>
                            </div>
                            <div className="text-size-sm">
                              <div className="fw-bold">Claim Submitted</div>
                              <small className="text-muted">{formatDate(selectedClaim.created_date)}</small>
                            </div>
                          </div>
                        </ListGroup.Item>
                        
                        {selectedClaim.status !== 'Submitted' && (
                          <ListGroup.Item className="px-0 py-2 border-0 border-bottom">
                            <div className="d-flex align-items-start">
                              <div className="me-2">
                                <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center icon-28px">
                                  ✓
                                </div>
                              </div>
                              <div className="text-size-sm">
                                <div className="fw-bold">Under Review</div>
                                <small className="text-muted">{formatDate(selectedClaim.updated_date)}</small>
                              </div>
                            </div>
                          </ListGroup.Item>
                        )}
                        
                        {(selectedClaim.status === 'Approved' || selectedClaim.status === 'Settled') && (
                          <ListGroup.Item className="px-0 py-2 border-0">
                            <div className="d-flex align-items-start">
                              <div className="me-2">
                                <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center icon-28px">
                                  ✓
                                </div>
                              </div>
                              <div className="text-size-sm">
                                <div className="fw-bold">{selectedClaim.status}</div>
                                <small className="text-muted">{formatDate(selectedClaim.updated_date)}</small>
                              </div>
                            </div>
                          </ListGroup.Item>
                        )}
                      </ListGroup>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </>
          )}
        </Modal.Body>
        <Modal.Footer className="bg-gradient-gray">
          <Button variant="secondary" onClick={handleCloseDetailsModal}>
            Close
          </Button>
          <Button 
            variant="success" 
            onClick={() => {
              handleCloseDetailsModal();
              handleReviewClaim();
            }}
          >
            ✍️ Review Claim
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Review/Update Claim Modal */}
      <Modal show={showReviewModal} onHide={handleCloseReviewModal} centered>
        <Modal.Header closeButton className="modal-header-gradient-green">
          <Modal.Title className="fw-bold">
            <span className="icon-24px me-2">✍️</span>
            Review Claim: {selectedClaim?.claim_number}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedClaim && (
            <>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Claim Status</Form.Label>
                <Form.Select 
                  value={reviewData.status}
                  onChange={(e) => setReviewData({...reviewData, status: e.target.value})}
                >
                  <option value="">-- Select Status --</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Denied">Denied</option>
                  <option value="Settled">Settled</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Approved Amount</Form.Label>
                <InputGroup>
                  <InputGroup.Text>$</InputGroup.Text>
                  <Form.Control
                    type="number"
                    step="0.01"
                    value={reviewData.approved_amount}
                    onChange={(e) => setReviewData({...reviewData, approved_amount: e.target.value})}
                    placeholder="0.00"
                  />
                </InputGroup>
                <Form.Text className="text-muted">
                  Estimated Amount: {formatCurrency(selectedClaim.estimated_amount)}
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Adjuster Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={reviewData.adjuster_notes}
                  onChange={(e) => setReviewData({...reviewData, adjuster_notes: e.target.value})}
                  placeholder="Add notes about your review decision..."
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Upload Additional Documents</Form.Label>
                <Form.Control
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />
                <Form.Text className="text-muted">
                  Upload supporting documents (PDF, Images, Word files)
                </Form.Text>
                
                {uploadedFiles.length > 0 && (
                  <div className="mt-2">
                    <small className="text-success fw-bold">Selected files:</small>
                    <ListGroup variant="flush" className="mt-1">
                      {uploadedFiles.map((file, index) => (
                        <ListGroup.Item key={index} className="px-0 py-1 border-0 d-flex justify-content-between align-items-center">
                          <small>📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)</small>
                          <Button 
                            size="sm" 
                            variant="outline-danger" 
                            onClick={() => handleRemoveFile(index)}
                            className="btn-xs"
                          >
                            ✕
                          </Button>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </div>
                )}
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer className="bg-gradient-gray">
          <Button variant="secondary" onClick={handleCloseReviewModal}>
            Cancel
          </Button>
          <Button 
            variant="success" 
            onClick={handleSubmitReview}
            disabled={!reviewData.status}
          >
            💾 Submit Review
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Fraud Analysis Modal */}
      <Modal show={showFraudModal} onHide={handleCloseFraudModal} size="lg" centered>
        <Modal.Header closeButton className="modal-header-gradient-warning">
          <Modal.Title className="fw-bold">
            <span className="icon-24px me-2">🔍</span>
            AI Fraud Detection Analysis
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-scroll">
          {fraudAnalysis && (
            <>
              {/* Risk Score Card */}
              <Card className="mb-3 shadow-sm border-0" style={{ 
                background: `linear-gradient(145deg, #FFFFFF 0%, ${getRiskColor(fraudAnalysis.fraud_risk_score)}15 100%)`,
                borderLeft: `5px solid ${getRiskColor(fraudAnalysis.fraud_risk_score)}`
              }}>
                <Card.Body className="p-4">
                  <Row className="align-items-center">
                    <Col md={6}>
                      <h6 className="text-muted mb-2 text-uppercase text-xs">Fraud Risk Score</h6>
                      <div className="d-flex align-items-center">
                        <h1 className="mb-0 fw-bold fraud-score-display" style={{ 
                          color: getRiskColor(fraudAnalysis.fraud_risk_score)
                        }}>
                          {fraudAnalysis.fraud_risk_score}
                        </h1>
                        <span className="ms-2 text-muted">/100</span>
                      </div>
                    </Col>
                    <Col md={6} className="text-end">
                      <h6 className="text-muted mb-2 text-uppercase text-xs">Risk Level</h6>
                      {getRiskBadge(fraudAnalysis.risk_level)}
                      <div className="mt-3">
                        <Badge bg={fraudAnalysis.requires_investigation ? 'danger' : 'success'} className="px-3 py-2">
                          {fraudAnalysis.requires_investigation ? '⚠️ Investigation Required' : '✅ Standard Review'}
                        </Badge>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Recommendation */}
              <Card className="mb-3 shadow-sm border-0">
                <Card.Header className="card-header-gradient-gray fw-bold">
                  🤖 AI Recommendation
                </Card.Header>
                <Card.Body>
                  <p className="mb-0">{fraudAnalysis.recommendation}</p>
                </Card.Body>
              </Card>

              {/* Rule Violations */}
              {fraudAnalysis.rule_violations && fraudAnalysis.rule_violations.length > 0 && (
                <Card className="mb-3 shadow-sm border-0">
                  <Card.Header className="card-header-gradient-red fw-bold">
                    🚨 Rule Violations ({fraudAnalysis.rule_violations.length})
                  </Card.Header>
                  <Card.Body className="p-0">
                    <ListGroup variant="flush">
                      {fraudAnalysis.rule_violations.map((violation, index) => (
                        <ListGroup.Item key={index}>
                          <div className="d-flex justify-content-between align-items-start">
                            <div className="flex-grow-1">
                              <div className="fw-bold">{violation.rule_name}</div>
                              <small className="text-muted">{violation.item || violation.details}</small>
                              {violation.variance && (
                                <div className="mt-1">
                                  <Badge bg="warning" text="dark">{violation.variance}</Badge>
                                  {violation.charged && (
                                    <small className="text-muted ms-2">
                                      Charged: ${violation.charged.toFixed(2)} vs Expected: ${violation.expected?.toFixed(2)}
                                    </small>
                                  )}
                                </div>
                              )}
                            </div>
                            <Badge bg={
                              violation.severity === 'Critical' ? 'danger' :
                              violation.severity === 'High' ? 'warning' :
                              violation.severity === 'Medium' ? 'info' : 'secondary'
                            }>
                              {violation.severity}
                            </Badge>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card.Body>
                </Card>
              )}

              {/* Flagged Items from AI */}
              {fraudAnalysis.flagged_items && fraudAnalysis.flagged_items.length > 0 && (
                <Card className="mb-3 shadow-sm border-0">
                  <Card.Header className="card-header-gradient-orange fw-bold">
                    ⚡ AI-Detected Issues ({fraudAnalysis.flagged_items.length})
                  </Card.Header>
                  <Card.Body className="p-0">
                    <ListGroup variant="flush">
                      {fraudAnalysis.flagged_items.map((item, index) => (
                        <ListGroup.Item key={index}>
                          <div className="d-flex justify-content-between">
                            <div>
                              <div className="fw-bold">{item.line_item || item.issue}</div>
                              <small className="text-muted">{item.details}</small>
                            </div>
                            <Badge bg={
                              item.severity === 'Critical' ? 'danger' :
                              item.severity === 'High' ? 'warning' :
                              'info'
                            }>
                              {item.severity}
                            </Badge>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card.Body>
                </Card>
              )}

              {/* Provider Risk */}
              {fraudAnalysis.provider_risk && (
                <Card className="mb-3 shadow-sm border-0">
                  <Card.Header className="card-header-gradient-blue-light fw-bold">
                    🏥 Provider Risk Assessment
                  </Card.Header>
                  <Card.Body>
                    <Row>
                      <Col md={6}>
                        <small className="text-muted">Provider Risk Score</small>
                        <h5 className="mb-0">{fraudAnalysis.provider_risk.risk_score}/100</h5>
                      </Col>
                      <Col md={6}>
                        <small className="text-muted">Network Status</small>
                        <h5 className="mb-0">
                          {fraudAnalysis.provider_risk.is_in_network ? (
                            <Badge bg="success">In Network ✅</Badge>
                          ) : (
                            <Badge bg="danger">Out of Network ⚠️</Badge>
                          )}
                        </h5>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              )}

              {/* AI Analysis Details */}
              {fraudAnalysis.ai_analysis && fraudAnalysis.ai_analysis.reasoning && (
                <Card className="mb-3 shadow-sm border-0">
                  <Card.Header className="card-header-gradient-purple fw-bold">
                    💡 AI Analysis Details
                  </Card.Header>
                  <Card.Body>
                    <p className="mb-0 whitespace-pre-wrap">{fraudAnalysis.ai_analysis.reasoning}</p>
                  </Card.Body>
                </Card>
              )}

              {/* No Issues Found */}
              {(!fraudAnalysis.rule_violations || fraudAnalysis.rule_violations.length === 0) && 
               (!fraudAnalysis.flagged_items || fraudAnalysis.flagged_items.length === 0) && (
                <Alert variant="success">
                  <strong>✅ No Fraud Indicators Detected</strong>
                  <p className="mb-0 mt-2">This claim passed all fraud detection checks and appears legitimate based on cost benchmarks, policy compliance, and provider validation.</p>
                </Alert>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer className="bg-gradient-gray">
          <Button variant="secondary" onClick={handleCloseFraudModal}>
            Close
          </Button>
          {fraudAnalysis && fraudAnalysis.requires_investigation && (
            <Button variant="danger" onClick={() => {
              handleCloseFraudModal();
              handleReviewClaim();
            }}>
              🚨 Start Investigation
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ReviewClaims;
