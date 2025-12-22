/**
 * File Claim (FNOL) Component - EY Themed
 * First Notice of Loss submission form
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Breadcrumb, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const FileClaim = () => {
  const navigate = useNavigate();
  const [userInfo] = useState(() => JSON.parse(localStorage.getItem('user_info') || '{}'));
  const [loading, setLoading] = useState(false);
  const [loadingPolicies, setLoadingPolicies] = useState(true);
  const [policies, setPolicies] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const [formData, setFormData] = useState({
    policy_number: '',
    claim_type: '',
    date_of_loss: '',
    time_of_loss: '',
    location_of_loss: '',
    description: '',
    estimated_loss_amount: '',
    police_report_filed: false,
    police_report_number: '',
    witnesses: '',
    contact_phone: '',
    contact_email: userInfo.email || '',
    // Auto-specific fields
    vehicle_make: '',
    vehicle_model: '',
    vehicle_year: '',
    vin: '',
    damage_description: '',
    other_party_name: '',
    other_party_insurance: '',
    // Health-specific fields
    hospital_name: '',
    doctor_name: '',
    diagnosis: '',
    treatment_date: '',
    medical_facility: '',
    injury_description: ''
  });

  // Helper function to determine if claim is auto-related
  const isAutoClaimType = () => {
    return formData.claim_type && formData.claim_type.toLowerCase().includes('auto');
  };

  // Helper function to determine if claim is health-related
  const isHealthClaimType = () => {
    return formData.claim_type && formData.claim_type.toLowerCase().includes('health');
  };

  // Fetch customer's policies on component mount
  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const response = await customerAPI.getPolicies();
        setPolicies(response.data.policies || []);
        
        // Auto-select first policy if available
        if (response.data.policies && response.data.policies.length > 0) {
          setFormData(prev => ({
            ...prev,
            policy_number: response.data.policies[0].policy_number
          }));
        }
      } catch (err) {
        console.error('Error fetching policies:', err);
        setError('Failed to load your policies. Please refresh the page.');
      } finally {
        setLoadingPolicies(false);
      }
    };

    fetchPolicies();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = files.map(file => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    }));
    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => {
      const updated = [...prev];
      if (updated[index].preview) {
        URL.revokeObjectURL(updated[index].preview);
      }
      updated.splice(index, 1);
      return updated;
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Create FormData object to support file uploads
      const submitData = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });
      
      // Append uploaded files
      uploadedFiles.forEach((fileObj) => {
        submitData.append('documents', fileObj.file);
      });
      
      console.log('📤 Submitting claim with', uploadedFiles.length, 'document(s)');
      
      const response = await customerAPI.submitClaim(submitData);
      if (response.data.success) {
        setSuccess(true);
        console.log('✅ Claim submitted:', response.data.claim_number);
        console.log('📎 Documents uploaded:', response.data.documents_uploaded);
        setTimeout(() => {
          navigate('/customer/claims');
        }, 2000);
      }
    } catch (err) {
      console.error('Error submitting claim:', err);
      setError(err.response?.data?.error || 'Failed to submit claim. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="py-4">
      {/* Breadcrumb Navigation */}
      <Breadcrumb className="mb-3">
        <Breadcrumb.Item onClick={() => navigate('/customer/dashboard')} style={{ cursor: 'pointer' }}>
          🏠 Dashboard
        </Breadcrumb.Item>
        <Breadcrumb.Item active>File Claim</Breadcrumb.Item>
      </Breadcrumb>

      {/* Header */}
      <div className="mb-4">
        <div className="d-flex align-items-center mb-2">
          <img src={sparkleIcon} alt="" style={{ width: '32px', height: '32px', marginRight: '12px' }} />
          <h2 className="mb-0 fw-bold">File a Claim (FNOL)</h2>
        </div>
        <p className="text-muted mb-0">
          First Notice of Loss - Submit your claim details and we'll process it immediately with AI-powered assistance
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess(false)}>
          ✅ Claim submitted successfully! Redirecting to your claims...
        </Alert>
      )}

      {/* Error Message */}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit}>
        <Row>
          {/* Left Column - Claim Information */}
          <Col lg={8}>
            {/* Policy Information */}
            <Card className="shadow-sm mb-4" style={{ borderLeft: '4px solid #F59E0B' }}>
              <Card.Header className="bg-light">
                <h5 className="mb-0">📋 Policy Information</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Policy Number <span className="text-danger">*</span></Form.Label>
                      {loadingPolicies ? (
                        <div className="text-center py-2">
                          <Spinner animation="border" size="sm" /> Loading your policies...
                        </div>
                      ) : policies.length > 0 ? (
                        <Form.Select
                          name="policy_number"
                          value={formData.policy_number}
                          onChange={handleChange}
                          required
                        >
                          {policies.map((policy) => (
                            <option key={policy.policy_number} value={policy.policy_number}>
                              {policy.policy_number} - {policy.line_of_business} (${policy.premium_amount})
                            </option>
                          ))}
                        </Form.Select>
                      ) : (
                        <>
                          <Form.Control
                            type="text"
                            name="policy_number"
                            value={formData.policy_number}
                            onChange={handleChange}
                            placeholder="No active policies found"
                            disabled
                          />
                          <Form.Text className="text-danger">
                            You don't have any active policies. Please purchase a policy first.
                          </Form.Text>
                        </>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Claim Type <span className="text-danger">*</span></Form.Label>
                      <Form.Select
                        name="claim_type"
                        value={formData.claim_type}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select claim type...</option>
                        <option value="Auto Accident">Auto Accident</option>
                        <option value="Auto Theft">Auto Theft</option>
                        <option value="Auto Vandalism">Auto Vandalism</option>
                        <option value="Health Medical">Health - Medical Treatment</option>
                        <option value="Health Hospitalization">Health - Hospitalization</option>
                        <option value="Health Surgery">Health - Surgery</option>
                        <option value="Property Damage">Property Damage</option>
                        <option value="Other">Other</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Loss Details */}
            <Card className="shadow-sm mb-4" style={{ borderLeft: '4px solid #EF4444' }}>
              <Card.Header className="bg-light">
                <h5 className="mb-0">📍 {isAutoClaimType() ? 'Accident' : isHealthClaimType() ? 'Incident' : 'Loss'} Details</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>{isHealthClaimType() ? 'Date of Incident' : 'Date of Loss'} <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="date"
                        name="date_of_loss"
                        value={formData.date_of_loss}
                        onChange={handleChange}
                        max={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>{isHealthClaimType() ? 'Time of Incident' : 'Time of Loss'}</Form.Label>
                      <Form.Control
                        type="time"
                        name="time_of_loss"
                        value={formData.time_of_loss}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>
                    {isHealthClaimType() 
                      ? 'Location of Incident' 
                      : isAutoClaimType() 
                      ? 'Location of Accident' 
                      : 'Location of Loss'} 
                    <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="location_of_loss"
                    value={formData.location_of_loss}
                    onChange={handleChange}
                    placeholder={
                      isHealthClaimType()
                        ? "Hospital/clinic address or where incident occurred"
                        : "Street address, city, state"
                    }
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Description <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder={
                      isAutoClaimType() 
                        ? "Describe the accident: how it happened, road conditions, what you were doing..." 
                        : isHealthClaimType()
                        ? "Describe the medical condition, symptoms, and circumstances..."
                        : "Describe what happened, including any relevant details..."
                    }
                    required
                  />
                  <Form.Text className="text-muted">
                    Provide as much detail as possible to help us process your claim quickly
                  </Form.Text>
                </Form.Group>

                {!isHealthClaimType() && (
                  <Form.Group className="mb-3">
                    <Form.Label>Estimated Loss Amount</Form.Label>
                    <Form.Control
                      type="number"
                      name="estimated_loss_amount"
                      value={formData.estimated_loss_amount}
                      onChange={handleChange}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                  </Form.Group>
                )}
              </Card.Body>
            </Card>

            {/* Auto-Specific Fields */}
            {isAutoClaimType() && (
              <Card className="shadow-sm mb-4" style={{ borderLeft: '4px solid #F59E0B' }}>
                <Card.Header className="bg-light">
                  <h5 className="mb-0">🚗 Vehicle & Accident Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Vehicle Make</Form.Label>
                        <Form.Control
                          type="text"
                          name="vehicle_make"
                          value={formData.vehicle_make}
                          onChange={handleChange}
                          placeholder="e.g., Toyota, Honda, Ford"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Vehicle Model</Form.Label>
                        <Form.Control
                          type="text"
                          name="vehicle_model"
                          value={formData.vehicle_model}
                          onChange={handleChange}
                          placeholder="e.g., Camry, Accord, F-150"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Vehicle Year</Form.Label>
                        <Form.Control
                          type="number"
                          name="vehicle_year"
                          value={formData.vehicle_year}
                          onChange={handleChange}
                          placeholder="2023"
                          min="1900"
                          max={new Date().getFullYear() + 1}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>VIN</Form.Label>
                        <Form.Control
                          type="text"
                          name="vin"
                          value={formData.vin}
                          onChange={handleChange}
                          placeholder="17-character VIN"
                          maxLength="17"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Damage Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="damage_description"
                      value={formData.damage_description}
                      onChange={handleChange}
                      placeholder="Describe the damage to your vehicle (e.g., front bumper crushed, windshield cracked...)"
                    />
                  </Form.Group>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Other Party Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="other_party_name"
                          value={formData.other_party_name}
                          onChange={handleChange}
                          placeholder="Name of other driver (if applicable)"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Other Party Insurance</Form.Label>
                        <Form.Control
                          type="text"
                          name="other_party_insurance"
                          value={formData.other_party_insurance}
                          onChange={handleChange}
                          placeholder="Insurance company & policy #"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            )}

            {/* Health-Specific Fields */}
            {isHealthClaimType() && (
              <Card className="shadow-sm mb-4" style={{ borderLeft: '4px solid #8B5CF6' }}>
                <Card.Header className="bg-light">
                  <h5 className="mb-0">🏥 Medical Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Treatment Date</Form.Label>
                        <Form.Control
                          type="date"
                          name="treatment_date"
                          value={formData.treatment_date}
                          onChange={handleChange}
                          max={new Date().toISOString().split('T')[0]}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Medical Facility</Form.Label>
                        <Form.Control
                          type="text"
                          name="medical_facility"
                          value={formData.medical_facility}
                          onChange={handleChange}
                          placeholder="Hospital or clinic name"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Hospital Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="hospital_name"
                          value={formData.hospital_name}
                          onChange={handleChange}
                          placeholder="e.g., General Hospital"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Doctor Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="doctor_name"
                          value={formData.doctor_name}
                          onChange={handleChange}
                          placeholder="Attending physician"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Diagnosis</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="diagnosis"
                      value={formData.diagnosis}
                      onChange={handleChange}
                      placeholder="Medical diagnosis or condition"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Injury/Condition Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="injury_description"
                      value={formData.injury_description}
                      onChange={handleChange}
                      placeholder="Describe the injury or medical condition, symptoms, and treatment received"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Estimated Medical Costs</Form.Label>
                    <Form.Control
                      type="number"
                      name="estimated_loss_amount"
                      value={formData.estimated_loss_amount}
                      onChange={handleChange}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                    <Form.Text className="text-muted">
                      Include hospital bills, medications, and treatment costs
                    </Form.Text>
                  </Form.Group>
                </Card.Body>
              </Card>
            )}

            {/* Police Report - Only for Auto and Property claims */}
            {(isAutoClaimType() || formData.claim_type === 'Property Damage') && (
              <Card className="shadow-sm mb-4" style={{ borderLeft: '4px solid #3B82F6' }}>
                <Card.Header className="bg-light">
                  <h5 className="mb-0">👮 Police Report</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="checkbox"
                      name="police_report_filed"
                      label="Police report filed"
                      checked={formData.police_report_filed}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  {formData.police_report_filed && (
                    <Form.Group className="mb-3">
                      <Form.Label>Police Report Number</Form.Label>
                      <Form.Control
                        type="text"
                        name="police_report_number"
                        value={formData.police_report_number}
                        onChange={handleChange}
                        placeholder="Report number"
                      />
                    </Form.Group>
                  )}

                  <Form.Group className="mb-3">
                    <Form.Label>Witnesses</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="witnesses"
                      value={formData.witnesses}
                      onChange={handleChange}
                      placeholder="Names and contact information of any witnesses"
                    />
                  </Form.Group>
                </Card.Body>
              </Card>
            )}

            {/* Contact Information */}
            <Card className="shadow-sm mb-4" style={{ borderLeft: '4px solid #10B981' }}>
              <Card.Header className="bg-light">
                <h5 className="mb-0">📞 Contact Information</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Phone Number <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="tel"
                        name="contact_phone"
                        value={formData.contact_phone}
                        onChange={handleChange}
                        placeholder="(555) 123-4567"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="email"
                        name="contact_email"
                        value={formData.contact_email}
                        onChange={handleChange}
                        placeholder="your.email@example.com"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Supporting Documents */}
            <Card className="shadow-sm mb-4" style={{ borderLeft: '4px solid #8B5CF6' }}>
              <Card.Header className="bg-light">
                <h5 className="mb-0">📎 Supporting Documents</h5>
              </Card.Header>
              <Card.Body>
                <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
                  Upload relevant documents to support your claim:
                </p>

                {/* Recommended Documents Based on Claim Type */}
                <div className="mb-3">
                  <small className="text-muted d-block mb-2">
                    <strong>Recommended documents:</strong>
                  </small>
                  <ul className="text-muted" style={{ fontSize: '0.85rem', paddingLeft: '20px' }}>
                    {isAutoClaimType() && (
                      <>
                        <li>Photos of vehicle damage</li>
                        <li>Photos of accident scene</li>
                        <li>Police report (if available)</li>
                        <li>Repair estimates</li>
                        <li>Driver's license copy</li>
                      </>
                    )}
                    {isHealthClaimType() && (
                      <>
                        <li>Medical bills and receipts</li>
                        <li>Doctor's prescription</li>
                        <li>Hospital discharge summary</li>
                        <li>Lab test results</li>
                        <li>Medical reports</li>
                      </>
                    )}
                    {!isAutoClaimType() && !isHealthClaimType() && (
                      <>
                        <li>Photos of damage/loss</li>
                        <li>Receipts or invoices</li>
                        <li>Police report (if applicable)</li>
                        <li>Any other relevant documents</li>
                      </>
                    )}
                  </ul>
                </div>

                {/* File Upload Input */}
                <Form.Group className="mb-3">
                  <Form.Label>
                    <Button variant="outline-primary" size="sm" as="label" className="w-100">
                      <span className="me-2">📁</span> Choose Files
                      <Form.Control
                        type="file"
                        multiple
                        accept="image/*,.pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                      />
                    </Button>
                  </Form.Label>
                  <Form.Text className="text-muted d-block mt-2">
                    Accepted formats: Images, PDF, DOC, DOCX (Max 10MB per file)
                  </Form.Text>
                </Form.Group>

                {/* Uploaded Files List */}
                {uploadedFiles.length > 0 && (
                  <div className="mt-3">
                    <small className="text-muted d-block mb-2">
                      <strong>Uploaded Files ({uploadedFiles.length})</strong>
                    </small>
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {uploadedFiles.map((fileObj, index) => (
                        <div
                          key={index}
                          className="d-flex align-items-center justify-content-between p-2 mb-2 border rounded"
                          style={{ fontSize: '0.85rem' }}
                        >
                          <div className="d-flex align-items-center flex-grow-1">
                            {fileObj.preview ? (
                              <img
                                src={fileObj.preview}
                                alt={fileObj.name}
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  objectFit: 'cover',
                                  borderRadius: '4px',
                                  marginRight: '10px'
                                }}
                              />
                            ) : (
                              <div
                                className="d-flex align-items-center justify-content-center me-2"
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  backgroundColor: '#f0f0f0',
                                  borderRadius: '4px'
                                }}
                              >
                                📄
                              </div>
                            )}
                            <div className="flex-grow-1">
                              <div className="text-truncate" style={{ maxWidth: '200px' }}>
                                {fileObj.name}
                              </div>
                              <small className="text-muted">{formatFileSize(fileObj.size)}</small>
                            </div>
                          </div>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => removeFile(index)}
                            className="ms-2"
                          >
                            ✕
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* Right Column - Summary & Actions */}
          <Col lg={4}>
            {/* Claim Submission Summary */}
            <Card className="shadow-sm mb-4 sticky-top" style={{ top: '20px', borderLeft: '4px solid #6366F1' }}>
              <Card.Header className="bg-light">
                <h5 className="mb-0">📝 Claim Summary</h5>
              </Card.Header>
              <Card.Body>
                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Status</small>
                  <Badge bg="info">Ready to Submit</Badge>
                </div>
                
                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Policy Number</small>
                  <strong>{formData.policy_number || 'Not entered'}</strong>
                </div>

                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Claim Type</small>
                  <strong>{formData.claim_type || 'Not selected'}</strong>
                </div>

                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Date of Loss</small>
                  <strong>{formData.date_of_loss || 'Not entered'}</strong>
                </div>

                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Estimated Amount</small>
                  <strong>{formData.estimated_loss_amount ? `$${parseFloat(formData.estimated_loss_amount).toFixed(2)}` : '$0.00'}</strong>
                </div>

                <hr />

                <div className="alert alert-info mb-3" style={{ fontSize: '0.875rem' }}>
                  <strong>ℹ️ What's Next?</strong>
                  <ul className="mb-0 mt-2 ps-3">
                    <li>Submit your claim details</li>
                    <li>AI processes your claim</li>
                    <li>Adjuster reviews within 24h</li>
                    <li>Get claim decision notification</li>
                  </ul>
                </div>

                {/* Submit Button */}
                <div className="d-grid">
                  <Button 
                    type="submit" 
                    size="lg"
                    disabled={loading}
                    variant="primary"
                  >
                    {loading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Submitting...
                      </>
                    ) : (
                      <>📤 Submit Claim</>
                    )}
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default FileClaim;
