/**
 * Claim Details Component - EY Themed
 * Display full details of a selected claim
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert, Breadcrumb, Table, ListGroup } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const ClaimDetails = () => {
  const navigate = useNavigate();
  const { claimId } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClaimDetails();
  }, [claimId]);

  const fetchClaimDetails = async () => {
    try {
      setLoading(true);
      const response = await customerAPI.getClaims();
      const claims = response.data.claims || [];
      const foundClaim = claims.find(c => c.claim_id === parseInt(claimId));
      
      if (foundClaim) {
        setClaim(foundClaim);
        setError(null);
      } else {
        setError('Claim not found');
      }
    } catch (err) {
      console.error('Error fetching claim details:', err);
      setError('Failed to load claim details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Submitted': { variant: 'primary', icon: '📝' },
      'Under Review': { variant: 'info', icon: '🔍' },
      'Approved': { variant: 'success', icon: '✅' },
      'Denied': { variant: 'danger', icon: '❌' },
      'Settled': { variant: 'success', icon: '💰' },
      'Pending': { variant: 'warning', icon: '⏳' }
    };

    const config = statusMap[status] || { variant: 'secondary', icon: '📄' };
    return (
      <Badge bg={config.variant} className="px-3 py-2" style={{ fontSize: '1rem' }}>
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
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateShort = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDownloadDocument = (documentUrl) => {
    if (documentUrl) {
      window.open(documentUrl, '_blank');
    } else {
      alert('Document not available for download');
    }
  };

  if (loading) {
    return (
      <Container fluid className="py-4">
        <div className="text-center py-5">
          <Spinner animation="border" variant="warning" />
          <p className="mt-3 text-muted">Loading claim details...</p>
        </div>
      </Container>
    );
  }

  if (error || !claim) {
    return (
      <Container fluid className="py-4">
        <Alert variant="danger">
          {error || 'Claim not found'}
          <div className="mt-3">
            <Button variant="outline-primary" onClick={() => navigate('/customer/claims')}>
              ← Back to Claims
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Breadcrumb Navigation */}
      <Breadcrumb className="mb-3">
        <Breadcrumb.Item onClick={() => navigate('/customer/dashboard')} style={{ cursor: 'pointer' }}>
          🏠 Dashboard
        </Breadcrumb.Item>
        <Breadcrumb.Item onClick={() => navigate('/customer/claims')} style={{ cursor: 'pointer' }}>
          My Claims
        </Breadcrumb.Item>
        <Breadcrumb.Item active>{claim.claim_number}</Breadcrumb.Item>
      </Breadcrumb>

      {/* Header */}
      <div className="mb-4">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="d-flex align-items-center">
            <img src={sparkleIcon} alt="" style={{ width: '32px', height: '32px', marginRight: '12px' }} />
            <div>
              <h2 className="mb-0 fw-bold">{claim.claim_number}</h2>
              <p className="text-muted mb-0">Filed on {formatDateShort(claim.created_date)}</p>
            </div>
          </div>
          <div className="d-flex gap-2">
            <Button 
              variant="outline-secondary" 
              onClick={() => navigate('/customer/claims')}
            >
              ← Back to Claims
            </Button>
            {getStatusBadge(claim.status)}
          </div>
        </div>
      </div>

      {/* Claim Overview Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #EBF4FF 100%)',
            borderLeft: '5px solid #2E6FF3'
          }}>
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem' }}>Policy Number</h6>
              <h4 className="mb-0 fw-bold" style={{ color: '#2E6FF3' }}>{claim.policy_number}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #FFF8E1 100%)',
            borderLeft: '5px solid #F59E0B'
          }}>
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem' }}>Estimated Amount</h6>
              <h4 className="mb-0 fw-bold" style={{ color: '#F59E0B' }}>{formatCurrency(claim.estimated_amount)}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FFF4 100%)',
            borderLeft: '5px solid #10B981'
          }}>
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem' }}>Approved Amount</h6>
              <h4 className="mb-0 fw-bold" style={{ color: '#10B981' }}>
                {claim.approved_amount ? formatCurrency(claim.approved_amount) : 'Pending'}
              </h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100" style={{ 
            background: 'linear-gradient(145deg, #FFFFFF 0%, #F0FDF4 100%)',
            borderLeft: '5px solid #059669'
          }}>
            <Card.Body className="p-3">
              <h6 className="text-muted mb-2 text-uppercase" style={{ fontSize: '0.75rem' }}>Settlement Amount</h6>
              <h4 className="mb-0 fw-bold" style={{ color: '#059669' }}>
                {claim.settlement_amount ? formatCurrency(claim.settlement_amount) : 'Not Settled'}
              </h4>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Claim Information */}
        <Col md={8}>
          <Card className="shadow-sm border-0 mb-4" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-4 fw-bold">📋 Claim Information</h4>
              
              <Table borderless className="mb-0">
                <tbody>
                  <tr>
                    <td className="text-muted" style={{ width: '40%' }}>Claim Type</td>
                    <td className="fw-bold">{claim.claim_type}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Date of Loss</td>
                    <td className="fw-bold">{formatDateShort(claim.date_of_loss)}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Location of Loss</td>
                    <td className="fw-bold">{claim.location_of_loss || '-'}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Description</td>
                    <td className="fw-bold">{claim.description || '-'}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Created Date</td>
                    <td className="fw-bold">{formatDate(claim.created_date)}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Last Updated</td>
                    <td className="fw-bold">{formatDate(claim.updated_date)}</td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          {/* Additional Details based on Claim Type */}
          {(claim.vehicle_info || claim.driver_license || claim.police_report_number) && (
            <Card className="shadow-sm border-0 mb-4" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
              <Card.Body className="p-4">
                <h4 className="mb-4 fw-bold">🚗 Vehicle/Auto Information</h4>
                
                <Table borderless className="mb-0">
                  <tbody>
                    {claim.vehicle_info && (
                      <tr>
                        <td className="text-muted" style={{ width: '40%' }}>Vehicle Information</td>
                        <td className="fw-bold">{claim.vehicle_info}</td>
                      </tr>
                    )}
                    {claim.driver_license && (
                      <tr>
                        <td className="text-muted">Driver License</td>
                        <td className="fw-bold">{claim.driver_license}</td>
                      </tr>
                    )}
                    {claim.police_report_number && (
                      <tr>
                        <td className="text-muted">Police Report Number</td>
                        <td className="fw-bold">{claim.police_report_number}</td>
                      </tr>
                    )}
                    {claim.accident_type && (
                      <tr>
                        <td className="text-muted">Accident Type</td>
                        <td className="fw-bold">{claim.accident_type}</td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}

          {(claim.hospital_info || claim.diagnosis || claim.treatment_date) && (
            <Card className="shadow-sm border-0 mb-4" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
              <Card.Body className="p-4">
                <h4 className="mb-4 fw-bold">🏥 Health/Medical Information</h4>
                
                <Table borderless className="mb-0">
                  <tbody>
                    {claim.hospital_info && (
                      <tr>
                        <td className="text-muted" style={{ width: '40%' }}>Hospital/Provider</td>
                        <td className="fw-bold">{claim.hospital_info}</td>
                      </tr>
                    )}
                    {claim.diagnosis && (
                      <tr>
                        <td className="text-muted">Diagnosis</td>
                        <td className="fw-bold">{claim.diagnosis}</td>
                      </tr>
                    )}
                    {claim.treatment_date && (
                      <tr>
                        <td className="text-muted">Treatment Date</td>
                        <td className="fw-bold">{formatDateShort(claim.treatment_date)}</td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}

          {(claim.property_address || claim.damage_type) && (
            <Card className="shadow-sm border-0 mb-4" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
              <Card.Body className="p-4">
                <h4 className="mb-4 fw-bold">🏠 Property Information</h4>
                
                <Table borderless className="mb-0">
                  <tbody>
                    {claim.property_address && (
                      <tr>
                        <td className="text-muted" style={{ width: '40%' }}>Property Address</td>
                        <td className="fw-bold">{claim.property_address}</td>
                      </tr>
                    )}
                    {claim.damage_type && (
                      <tr>
                        <td className="text-muted">Damage Type</td>
                        <td className="fw-bold">{claim.damage_type}</td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}
        </Col>

        {/* Documents Section */}
        <Col md={4}>
          <Card className="shadow-sm border-0" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-4 fw-bold">📎 Documents</h4>
              
              {claim.documents_count > 0 ? (
                <>
                  <div className="mb-3">
                    <Badge bg="info" pill className="px-3 py-2">
                      {claim.documents_count} {claim.documents_count === 1 ? 'Document' : 'Documents'} Uploaded
                    </Badge>
                  </div>
                  
                  <ListGroup variant="flush">
                    {claim.documents_blob_url && (
                      <ListGroup.Item className="px-0 py-3 border-0 border-bottom">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="fw-bold">📄 Claim Documents</div>
                            <small className="text-muted">Uploaded on {formatDateShort(claim.created_date)}</small>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline-primary"
                            onClick={() => handleDownloadDocument(claim.documents_blob_url)}
                          >
                            📥 View
                          </Button>
                        </div>
                      </ListGroup.Item>
                    )}
                  </ListGroup>

                  <div className="mt-3">
                    <Button 
                      variant="outline-success" 
                      size="sm" 
                      className="w-100"
                      onClick={() => alert('Upload additional documents feature coming soon!')}
                    >
                      ➕ Upload More Documents
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-4">
                  <span style={{ fontSize: '48px' }}>📭</span>
                  <p className="text-muted mt-3 mb-3">No documents uploaded yet</p>
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => alert('Upload documents feature coming soon!')}
                  >
                    ➕ Upload Documents
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Status Timeline */}
          <Card className="shadow-sm border-0 mt-4" style={{ background: 'linear-gradient(145deg, #FFFFFF 0%, #F9FAFB 100%)' }}>
            <Card.Body className="p-4">
              <h4 className="mb-4 fw-bold">📊 Status Timeline</h4>
              
              <ListGroup variant="flush">
                <ListGroup.Item className="px-0 py-3 border-0 border-bottom">
                  <div className="d-flex align-items-start">
                    <div className="me-3">
                      <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" 
                           style={{ width: '32px', height: '32px', fontSize: '16px' }}>
                        ✓
                      </div>
                    </div>
                    <div>
                      <div className="fw-bold">Claim Submitted</div>
                      <small className="text-muted">{formatDate(claim.created_date)}</small>
                    </div>
                  </div>
                </ListGroup.Item>
                
                {claim.status !== 'Submitted' && (
                  <ListGroup.Item className="px-0 py-3 border-0 border-bottom">
                    <div className="d-flex align-items-start">
                      <div className="me-3">
                        <div className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center" 
                             style={{ width: '32px', height: '32px', fontSize: '16px' }}>
                          ✓
                        </div>
                      </div>
                      <div>
                        <div className="fw-bold">Under Review</div>
                        <small className="text-muted">{formatDate(claim.updated_date)}</small>
                      </div>
                    </div>
                  </ListGroup.Item>
                )}
                
                {(claim.status === 'Approved' || claim.status === 'Settled') && (
                  <ListGroup.Item className="px-0 py-3 border-0">
                    <div className="d-flex align-items-start">
                      <div className="me-3">
                        <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center" 
                             style={{ width: '32px', height: '32px', fontSize: '16px' }}>
                          ✓
                        </div>
                      </div>
                      <div>
                        <div className="fw-bold">{claim.status}</div>
                        <small className="text-muted">{formatDate(claim.updated_date)}</small>
                      </div>
                    </div>
                  </ListGroup.Item>
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ClaimDetails;
