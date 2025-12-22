/**
 * View Claims Component - EY Themed
 * Display customer's submitted claims in a data grid
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Spinner, Alert, Breadcrumb, Form, InputGroup, Modal, ListGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const ViewClaims = () => {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRow, setSelectedRow] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);

  useEffect(() => {
    fetchClaims();
  }, []);

  useEffect(() => {
    filterClaims();
  }, [claims, searchTerm, statusFilter]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      const response = await customerAPI.getClaims();
      setClaims(response.data.claims || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching claims:', err);
      setError('Failed to load claims. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterClaims = () => {
    let filtered = [...claims];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(claim =>
        claim.claim_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.claim_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.policy_number.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(claim => claim.status.toLowerCase() === statusFilter.toLowerCase());
    }

    setFilteredClaims(filtered);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Submitted': { variant: 'primary', icon: '' },
      'Under Review': { variant: 'info', icon: '' },
      'Approved': { variant: 'success', icon: '' },
      'Denied': { variant: 'danger', icon: '' },
      'Settled': { variant: 'success', icon: '' },
      'Pending': { variant: 'warning', icon: '' }
    };

    const config = statusMap[status] || { variant: 'secondary', icon: '' };
    return (
      <Badge bg={config.variant} className="px-3 py-2">
        {config.icon} {status}
      </Badge>
    );
  };

  const formatCurrency = (amount) => {
    if (!amount) return '-';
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

  const handleViewDetails = () => {
    if (!selectedRow) return;
    setSelectedClaim(selectedRow);
    setShowDetailsModal(true);
  };

  const handleRowClick = (claim) => {
    setSelectedRow(selectedRow?.claim_id === claim.claim_id ? null : claim);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedClaim(null);
  };

  const handleDownloadDocument = (documentUrl) => {
    if (documentUrl) {
      window.open(documentUrl, '_blank');
    } else {
      alert('Document not available for download');
    }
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

  return (
    <Container fluid className="py-4">
      {/* Breadcrumb Navigation */}
      <Breadcrumb className="mb-3">
        <Breadcrumb.Item onClick={() => navigate('/customer/dashboard')} style={{ cursor: 'pointer' }}>
           Dashboard
        </Breadcrumb.Item>
        <Breadcrumb.Item active>My Claims</Breadcrumb.Item>
      </Breadcrumb>

      {/* Header */}
      <div className="mb-4">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="d-flex align-items-center">
            <img src={sparkleIcon} alt="" style={{ width: '32px', height: '32px', marginRight: '12px' }} />
            <h2 className="mb-0 fw-bold">My Claims</h2>
          </div>
          <Button 
            variant="warning" 
            className="fw-bold"
            onClick={() => navigate('/customer/file-claim')}
          >
             File New Claim
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Claims Table */}
      <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
        <Card.Body className="p-3">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="mb-0 fw-bold">My Claims</h4>
            <Button 
              size="sm" 
              onClick={fetchClaims}
              variant="outline-secondary"
              disabled={loading}
            >
              {loading ? <Spinner animation="border" size="sm" /> : ' Refresh'}
            </Button>
          </div>

          {/* Filters */}
          <Row className="mb-3">
            <Col md={6}>
              <InputGroup size="sm">
                <Form.Control
                  type="text"
                  placeholder=" Search by claim number, type, or policy..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <Button variant="outline-secondary" onClick={() => setSearchTerm('')}>
                    
                  </Button>
                )}
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                size="sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="under review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="settled">Settled</option>
                <option value="denied">Denied</option>
              </Form.Select>
            </Col>
            <Col md={3} className="text-muted small d-flex align-items-center">
              Showing {filteredClaims.length} of {claims.length} claims
            </Col>
          </Row>

          {/* Action Buttons */}
          {filteredClaims.length > 0 && (
            <div className="mb-3 d-flex gap-2">
              <Button 
                size="sm" 
                variant="outline-primary"
                onClick={handleViewDetails}
                disabled={!selectedRow}
                style={{ minWidth: '120px' }}
              >
                 View Details
              </Button>
              <Button 
                size="sm" 
                variant="outline-info"
                disabled={!selectedRow}
                title="Download documents"
                style={{ minWidth: '140px' }}
              >
                 Documents ({selectedRow?.documents_count || 0})
              </Button>
              <Button 
                size="sm" 
                variant="outline-warning"
                onClick={() => navigate('/customer/file-claim')}
                style={{ minWidth: '130px' }}
              >
                 File New Claim
              </Button>
            </div>
          )}

          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="warning" />
              <p className="mt-3 text-muted">Loading your claims...</p>
            </div>
          ) : filteredClaims.length === 0 ? (
            <div className="text-center py-5">
              <span style={{ fontSize: '64px' }}></span>
              <h5 className="mt-3 text-muted">
                {claims.length === 0 ? 'No Claims Filed Yet' : 'No Claims Match Your Search'}
              </h5>
              <p className="text-muted">
                {claims.length === 0 
                  ? 'File your first claim to get started' 
                  : 'Try adjusting your search or filter criteria'}
              </p>
              {claims.length === 0 && (
                <Button 
                  className="mt-3"
                  style={{ 
                    backgroundColor: 'var(--ey-yellow, #FFE600)', 
                    color: 'var(--ey-dark, #2E2E38)',
                    border: 'none'
                  }}
                  onClick={() => navigate('/customer/file-claim')}
                >
                   File Your First Claim
                </Button>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead style={{ backgroundColor: 'rgba(99,102,241,0.08)' }}>
                  <tr>
                    <th style={{ width: '50px' }}></th>
                    <th>Claim #</th>
                    <th>Policy</th>
                    <th>Claim Type</th>
                    <th>Date of Loss</th>
                    <th>Status</th>
                    <th className="text-end">Estimated</th>
                    <th className="text-end">Settlement</th>
                    <th className="text-center">Docs</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClaims.map((claim) => (
                    <tr 
                      key={claim.claim_id}
                      onClick={() => handleRowClick(claim)}
                      style={{ 
                        cursor: 'pointer',
                        backgroundColor: selectedRow?.claim_id === claim.claim_id ? 'rgba(99,102,241,0.08)' : 'transparent'
                      }}
                    >
                      <td className="text-center">
                        <Form.Check 
                          type="radio"
                          name="selectedClaim"
                          checked={selectedRow?.claim_id === claim.claim_id}
                          onChange={() => handleRowClick(claim)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>
                      <td>
                        <strong className="text-primary">{claim.claim_number}</strong>
                        <br />
                        <small className="text-muted">
                          {formatDate(claim.created_date)}
                        </small>
                      </td>
                      <td>
                        <Badge bg="secondary" className="px-2 py-1">
                          {claim.policy_number}
                        </Badge>
                      </td>
                      <td>
                        <div>{claim.claim_type}</div>
                        {claim.vehicle_info && (
                          <small className="text-muted">{claim.vehicle_info}</small>
                        )}
                        {claim.hospital_info && (
                          <small className="text-muted">{claim.hospital_info}</small>
                        )}
                      </td>
                      <td>{formatDate(claim.date_of_loss)}</td>
                      <td>{getStatusBadge(claim.status)}</td>
                      <td className="text-end">
                        <strong>{formatCurrency(claim.estimated_amount)}</strong>
                      </td>
                      <td className="text-end">
                        {claim.settlement_amount ? (
                          <strong className="text-success">
                            {formatCurrency(claim.settlement_amount)}
                          </strong>
                        ) : claim.approved_amount ? (
                          <span className="text-info">
                            {formatCurrency(claim.approved_amount)}
                          </span>
                        ) : (
                          <span className="text-muted">Pending</span>
                        )}
                      </td>
                      <td className="text-center">
                        {claim.documents_count > 0 ? (
                          <Badge bg="info" pill>
                            {claim.documents_count}
                          </Badge>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Summary Stats */}
      {claims.length > 0 && (
        <Row className="mt-4">
          <Col md={3}>
            <Card className="shadow-sm border-0 h-100" style={{ 
              background: 'linear-gradient(145deg, #FFFFFF 0%, #EBF4FF 100%)',
              borderLeft: '5px solid #2E6FF3'
            }}>
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                      Total Claims
                    </h6>
                    <h1 className="mb-0 fw-bold" style={{ color: '#2E6FF3', fontSize: '2.5rem' }}>{claims.length}</h1>
                  </div>
                  <div className="rounded-circle p-2" style={{ 
                    background: 'linear-gradient(135deg, rgba(46,111,243,0.15) 0%, rgba(37,99,235,0.15) 100%)',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '28px' }}></span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="shadow-sm border-0 h-100" style={{ 
              background: 'linear-gradient(145deg, #FFFFFF 0%, #FFF8E1 100%)',
              borderLeft: '5px solid #F59E0B'
            }}>
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                      Pending Review
                    </h6>
                    <h1 className="mb-0 fw-bold" style={{ color: '#F59E0B', fontSize: '2.5rem' }}>
                      {claims.filter(c => c.status === 'Submitted' || c.status === 'Under Review').length}
                    </h1>
                  </div>
                  <div className="rounded-circle p-2" style={{ 
                    background: 'linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(217,119,6,0.15) 100%)',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '28px' }}></span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="shadow-sm border-0 h-100" style={{ 
              background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FFF4 100%)',
              borderLeft: '5px solid #10B981'
            }}>
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                      Approved
                    </h6>
                    <h1 className="mb-0 fw-bold" style={{ color: '#10B981', fontSize: '2.5rem' }}>
                      {claims.filter(c => c.status === 'Approved' || c.status === 'Settled').length}
                    </h1>
                  </div>
                  <div className="rounded-circle p-2" style={{ 
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.15) 100%)',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '28px' }}></span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="shadow-sm border-0 h-100" style={{ 
              background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FDF4 100%)',
              borderLeft: '5px solid #059669'
            }}>
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>

      {/* Claim Details Modal */}
      <Modal show={showDetailsModal} onHide={handleCloseModal} size="xl" centered>
        <Modal.Header closeButton style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)', borderBottom: '3px solid #FFE600' }}>
          <Modal.Title className="fw-bold">
            <span style={{ fontSize: '24px', marginRight: '10px' }}>📋</span>
            {selectedClaim?.claim_number}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {selectedClaim && (
            <>
              {/* Status and Overview */}
              <Row className="mb-4">
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100" style={{ 
                    background: 'linear-gradient(145deg, #FFFFFF 0%, #EBF4FF 100%)',
                    borderLeft: '5px solid #2E6FF3'
                  }}>
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.7rem' }}>Policy</h6>
                      <h5 className="mb-0 fw-bold" style={{ color: '#2E6FF3' }}>{selectedClaim.policy_number}</h5>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100" style={{ 
                    background: 'linear-gradient(145deg, #FFFFFF 0%, #FFF8E1 100%)',
                    borderLeft: '5px solid #F59E0B'
                  }}>
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.7rem' }}>Estimated</h6>
                      <h5 className="mb-0 fw-bold" style={{ color: '#F59E0B' }}>{formatCurrency(selectedClaim.estimated_amount)}</h5>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100" style={{ 
                    background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FFF4 100%)',
                    borderLeft: '5px solid #10B981'
                  }}>
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.7rem' }}>Approved</h6>
                      <h5 className="mb-0 fw-bold" style={{ color: '#10B981' }}>
                        {selectedClaim.approved_amount ? formatCurrency(selectedClaim.approved_amount) : 'Pending'}
                      </h5>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="shadow-sm border-0 h-100" style={{ 
                    background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FDF4 100%)',
                    borderLeft: '5px solid #059669'
                  }}>
                    <Card.Body className="p-3">
                      <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.7rem' }}>Status</h6>
                      <div>{getStatusBadge(selectedClaim.status)}</div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Row>
                {/* Claim Information */}
                <Col md={8}>
                  <Card className="shadow-sm border-0 mb-3" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
                    <Card.Body className="p-3">
                      <h5 className="mb-3 fw-bold">📋 Claim Information</h5>
                      
                      <Table borderless size="sm" className="mb-0">
                        <tbody>
                          <tr>
                            <td className="text-muted" style={{ width: '40%' }}>Claim Type</td>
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

                  {/* Additional Details based on Claim Type */}
                  {(selectedClaim.vehicle_info || selectedClaim.driver_license || selectedClaim.police_report_number) && (
                    <Card className="shadow-sm border-0 mb-3" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
                      <Card.Body className="p-3">
                        <h5 className="mb-3 fw-bold">🚗 Vehicle/Auto Information</h5>
                        
                        <Table borderless size="sm" className="mb-0">
                          <tbody>
                            {selectedClaim.vehicle_info && (
                              <tr>
                                <td className="text-muted" style={{ width: '40%' }}>Vehicle Information</td>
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
                            {selectedClaim.accident_type && (
                              <tr>
                                <td className="text-muted">Accident Type</td>
                                <td className="fw-bold">{selectedClaim.accident_type}</td>
                              </tr>
                            )}
                          </tbody>
                        </Table>
                      </Card.Body>
                    </Card>
                  )}

                  {(selectedClaim.hospital_info || selectedClaim.diagnosis || selectedClaim.treatment_date) && (
                    <Card className="shadow-sm border-0 mb-3" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
                      <Card.Body className="p-3">
                        <h5 className="mb-3 fw-bold">🏥 Health/Medical Information</h5>
                        
                        <Table borderless size="sm" className="mb-0">
                          <tbody>
                            {selectedClaim.hospital_info && (
                              <tr>
                                <td className="text-muted" style={{ width: '40%' }}>Hospital/Provider</td>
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
                    <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
                      <Card.Body className="p-3">
                        <h5 className="mb-3 fw-bold">🏠 Property Information</h5>
                        
                        <Table borderless size="sm" className="mb-0">
                          <tbody>
                            {selectedClaim.property_address && (
                              <tr>
                                <td className="text-muted" style={{ width: '40%' }}>Property Address</td>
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
                  <Card className="shadow-sm border-0 mb-3" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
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
                                  <div style={{ fontSize: '0.9rem' }}>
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
                          <span style={{ fontSize: '36px' }}>📭</span>
                          <p className="text-muted mt-2 mb-0" style={{ fontSize: '0.9rem' }}>No documents uploaded</p>
                        </div>
                      )}
                    </Card.Body>
                  </Card>

                  {/* Status Timeline */}
                  <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
                    <Card.Body className="p-3">
                      <h5 className="mb-3 fw-bold">📊 Status Timeline</h5>
                      
                      <ListGroup variant="flush">
                        <ListGroup.Item className="px-0 py-2 border-0 border-bottom">
                          <div className="d-flex align-items-start">
                            <div className="me-2">
                              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" 
                                   style={{ width: '28px', height: '28px', fontSize: '14px' }}>
                                ✓
                              </div>
                            </div>
                            <div style={{ fontSize: '0.9rem' }}>
                              <div className="fw-bold">Claim Submitted</div>
                              <small className="text-muted">{formatDate(selectedClaim.created_date)}</small>
                            </div>
                          </div>
                        </ListGroup.Item>
                        
                        {selectedClaim.status !== 'Submitted' && (
                          <ListGroup.Item className="px-0 py-2 border-0 border-bottom">
                            <div className="d-flex align-items-start">
                              <div className="me-2">
                                <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center" 
                                     style={{ width: '28px', height: '28px', fontSize: '14px' }}>
                                  ✓
                                </div>
                              </div>
                              <div style={{ fontSize: '0.9rem' }}>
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
                                <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center" 
                                     style={{ width: '28px', height: '28px', fontSize: '14px' }}>
                                  ✓
                                </div>
                              </div>
                              <div style={{ fontSize: '0.9rem' }}>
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
        <Modal.Footer style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
          <Button variant="secondary" onClick={handleCloseModal}>
            Close
          </Button>
          {selectedClaim?.documents_blob_url && (
            <Button 
              variant="primary" 
              onClick={() => handleDownloadDocument(selectedClaim.documents_blob_url)}
            >
              📥 Download Documents
            </Button>
          )}
        </Modal.Footer>
      </Modal>
                      Total Settled
                    </h6>
                    <h1 className="mb-0 fw-bold" style={{ color: '#059669', fontSize: '1.75rem' }}>
                      {formatCurrency(
                        claims
                          .filter(c => c.settlement_amount)
                          .reduce((sum, c) => sum + c.settlement_amount, 0)
                      )}
                    </h1>
                  </div>
                  <div className="rounded-circle p-2" style={{ 
                    background: 'linear-gradient(135deg, rgba(5,150,105,0.15) 0%, rgba(4,120,87,0.15) 100%)',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '28px' }}></span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ViewClaims;
