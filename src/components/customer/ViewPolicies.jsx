/**
 * View Policies Component
 * Displays customer's policy documents with download functionality
 */
import React, { useState, useEffect } from 'react';
import { customerAPI } from '../../services/api';
import { Container, Card, Button, Alert, Spinner, Badge, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const ViewPolicies = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPolicyDocuments();
  }, []);

  const fetchPolicyDocuments = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await customerAPI.getPolicyDocuments();
      
      if (response.data.success) {
        setDocuments(response.data.documents || []);
      } else {
        setError('Failed to load policy documents');
      }
    } catch (err) {
      console.error('Error fetching policy documents:', err);
      setError(err.response?.data?.error || 'Failed to load policy documents');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (documentUrl, fileName) => {
    try {
      window.open(documentUrl, '_blank');
    } catch (err) {
      console.error('Error downloading document:', err);
      setError('Failed to download document');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(2)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(2)} MB`;
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Active': 'success',
      'Expired': 'danger',
      'Cancelled': 'warning',
      'Pending': 'info'
    };
    return <Badge bg={statusMap[status] || 'secondary'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading policy documents...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">
          📄 My Policy Documents
        </h2>
        <Button 
          variant="outline-secondary"
          onClick={() => navigate('/customer/dashboard')}
        >
          ← Back to Dashboard
        </Button>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {documents.length === 0 ? (
        <Card className="text-center shadow-sm empty-state-card">
          <Card.Body>
            <div className="icon-4xl mb-3">📄</div>
            <h5 className="text-muted">No policy documents found</h5>
            <p className="text-muted mt-2">
              Policy documents will appear here once your quotes are bound.
            </p>
            <Button 
              variant="primary"
              className="mt-3"
              onClick={() => navigate('/customer/get-quote')}
            >
              Request a Quote
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <>
          <Row className="g-3">
            {documents.map((doc) => (
              <Col xs={12} key={doc.document_id}>
                <Card className="shadow-sm border-0 policy-card">
                  <Card.Body className="p-4">
                    <Row className="align-items-center">
                      <Col md={8}>
                        <div className="d-flex align-items-center mb-2">
                          <span className="icon-2xl me-3">📄</span>
                          <div>
                            <h5 className="mb-1 fw-bold">{doc.file_name}</h5>
                            <p className="text-muted mb-0 small">{doc.description}</p>
                          </div>
                        </div>

                        <div className="d-flex gap-2 flex-wrap mt-3">
                          <Badge bg="primary" pill>
                            Policy: {doc.policy_number}
                          </Badge>
                          {getStatusBadge(doc.policy_status)}
                          <Badge bg="secondary" pill>
                            {formatFileSize(doc.file_size)}
                          </Badge>
                          <Badge bg="info" pill>
                            Uploaded: {doc.uploaded_at}
                          </Badge>
                        </div>

                        {doc.effective_date && doc.expiry_date && (
                          <p className="text-muted small mt-2 mb-0">
                            <strong>Coverage Period:</strong> {doc.effective_date} to {doc.expiry_date}
                          </p>
                        )}
                      </Col>

                      <Col md={4} className="text-md-end mt-3 mt-md-0">
                        <Button
                          variant="success"
                          size="lg"
                          className="fw-bold px-4"
                          onClick={() => handleDownload(doc.download_url, doc.file_name)}
                        >
                          ⬇️ Download PDF
                        </Button>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {/* Summary Card */}
          <Card className="mt-4 shadow-sm border-0 bg-gradient-blue-light">
            <Card.Body>
              <p className="mb-0 text-muted">
                <strong>Total Documents:</strong> {documents.length}
              </p>
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  );
};

export default ViewPolicies;
