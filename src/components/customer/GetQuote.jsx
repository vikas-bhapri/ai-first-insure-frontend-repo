import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar, Breadcrumb } from 'react-bootstrap';
import { customerAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';

const GetQuote = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const editQuote = location.state?.editQuote;
  
  const [formData, setFormData] = useState({
    // Personal Information
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    taxId: '',
    
    // Address
    addressLine1: '',
    addressLine2: '',
    city: '',
    country: 'USA',
    state: '',
    zipCode: '',
    
    // Policy Information
    lineOfBusiness: 'Auto',
    coverageType: '',
    effectiveFrom: '',
    coverageLimitAmount: '',
    deductibleAmount: '',
    
    // Auto Insurance Specific Fields
    autoVehicleMake: '',
    autoVehicleModel: '',
    autoVehicleYear: '',
    autoVIN: '',
    autoAnnualMileage: '',
    autoPrimaryUse: 'Personal',
    autoNumDrivers: '1',
    autoDriversLicenseNumber: '',
    autoAccidentsLast5Years: 'No',
    autoAccidentsDetails: '',
    
    // Health Insurance Specific Fields
    healthNumPeopleCovered: '1',
    healthDependents: '',
    healthPreExistingConditions: 'No',
    healthPreExistingDetails: '',
    healthSmokerStatus: 'No',
    healthAnnualIncome: '',
    healthPreviousInsurance: 'No',
    healthPreviousInsuranceDetails: '',
    healthPreferredNetwork: 'PPO',
    
    // Additional Information
    additionalNotes: ''
  });

  const [documents, setDocuments] = useState([]);
  const [aadharCard, setAadharCard] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [aadharDragActive, setAadharDragActive] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [outOfScopeAlert, setOutOfScopeAlert] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExtractingAadhar, setIsExtractingAadhar] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState(null);

  // State lists for different countries
  const usStates = [
    { code: 'AL', name: 'Alabama' },
    { code: 'AK', name: 'Alaska' },
    { code: 'AZ', name: 'Arizona' },
    { code: 'AR', name: 'Arkansas' },
    { code: 'CA', name: 'California' },
    { code: 'CO', name: 'Colorado' },
    { code: 'CT', name: 'Connecticut' },
    { code: 'DE', name: 'Delaware' },
    { code: 'FL', name: 'Florida' },
    { code: 'GA', name: 'Georgia' },
    { code: 'HI', name: 'Hawaii' },
    { code: 'ID', name: 'Idaho' },
    { code: 'IL', name: 'Illinois' },
    { code: 'IN', name: 'Indiana' },
    { code: 'IA', name: 'Iowa' },
    { code: 'KS', name: 'Kansas' },
    { code: 'KY', name: 'Kentucky' },
    { code: 'LA', name: 'Louisiana' },
    { code: 'ME', name: 'Maine' },
    { code: 'MD', name: 'Maryland' },
    { code: 'MA', name: 'Massachusetts' },
    { code: 'MI', name: 'Michigan' },
    { code: 'MN', name: 'Minnesota' },
    { code: 'MS', name: 'Mississippi' },
    { code: 'MO', name: 'Missouri' },
    { code: 'MT', name: 'Montana' },
    { code: 'NE', name: 'Nebraska' },
    { code: 'NV', name: 'Nevada' },
    { code: 'NH', name: 'New Hampshire' },
    { code: 'NJ', name: 'New Jersey' },
    { code: 'NM', name: 'New Mexico' },
    { code: 'NY', name: 'New York' },
    { code: 'NC', name: 'North Carolina' },
    { code: 'ND', name: 'North Dakota' },
    { code: 'OH', name: 'Ohio' },
    { code: 'OK', name: 'Oklahoma' },
    { code: 'OR', name: 'Oregon' },
    { code: 'PA', name: 'Pennsylvania' },
    { code: 'RI', name: 'Rhode Island' },
    { code: 'SC', name: 'South Carolina' },
    { code: 'SD', name: 'South Dakota' },
    { code: 'TN', name: 'Tennessee' },
    { code: 'TX', name: 'Texas' },
    { code: 'UT', name: 'Utah' },
    { code: 'VT', name: 'Vermont' },
    { code: 'VA', name: 'Virginia' },
    { code: 'WA', name: 'Washington' },
    { code: 'WV', name: 'West Virginia' },
    { code: 'WI', name: 'Wisconsin' },
    { code: 'WY', name: 'Wyoming' }
  ];

  const indiaStates = [
    { code: 'AP', name: 'Andhra Pradesh' },
    { code: 'AR', name: 'Arunachal Pradesh' },
    { code: 'AS', name: 'Assam' },
    { code: 'BR', name: 'Bihar' },
    { code: 'CT', name: 'Chhattisgarh' },
    { code: 'GA', name: 'Goa' },
    { code: 'GJ', name: 'Gujarat' },
    { code: 'HR', name: 'Haryana' },
    { code: 'HP', name: 'Himachal Pradesh' },
    { code: 'JH', name: 'Jharkhand' },
    { code: 'KA', name: 'Karnataka' },
    { code: 'KL', name: 'Kerala' },
    { code: 'MP', name: 'Madhya Pradesh' },
    { code: 'MH', name: 'Maharashtra' },
    { code: 'MN', name: 'Manipur' },
    { code: 'ML', name: 'Meghalaya' },
    { code: 'MZ', name: 'Mizoram' },
    { code: 'NL', name: 'Nagaland' },
    { code: 'OR', name: 'Odisha' },
    { code: 'PB', name: 'Punjab' },
    { code: 'RJ', name: 'Rajasthan' },
    { code: 'SK', name: 'Sikkim' },
    { code: 'TN', name: 'Tamil Nadu' },
    { code: 'TG', name: 'Telangana' },
    { code: 'TR', name: 'Tripura' },
    { code: 'UP', name: 'Uttar Pradesh' },
    { code: 'UT', name: 'Uttarakhand' },
    { code: 'WB', name: 'West Bengal' },
    { code: 'AN', name: 'Andaman and Nicobar Islands' },
    { code: 'CH', name: 'Chandigarh' },
    { code: 'DN', name: 'Dadra and Nagar Haveli' },
    { code: 'DD', name: 'Daman and Diu' },
    { code: 'DL', name: 'Delhi' },
    { code: 'JK', name: 'Jammu and Kashmir' },
    { code: 'LA', name: 'Ladakh' },
    { code: 'LD', name: 'Lakshadweep' },
    { code: 'PY', name: 'Puducherry' }
  ];

  // Get state options based on selected country
  const getStateOptions = () => {
    return formData.country === 'India' ? indiaStates : usStates;
  };

  // Populate form when editing an existing quote
  useEffect(() => {
    if (editQuote) {
      setFormData(prev => ({
        ...prev,
        // Personal Information - map from backend field names
        fullName: editQuote.customer_name || '',
        email: editQuote.email || '',
        phone: editQuote.phone || '',
        dateOfBirth: editQuote.date_of_birth || '',
        gender: editQuote.gender || '',
        taxId: editQuote.tax_id || '',
        // Address
        addressLine1: editQuote.address_line1 || '',
        addressLine2: editQuote.address_line2 || '',
        city: editQuote.city || '',
        country: editQuote.country || 'USA',
        state: editQuote.state || '',
        zipCode: editQuote.zip_code || '',
        // Policy Information
        lineOfBusiness: editQuote.line_of_business || 'Auto',
        coverageType: editQuote.coverage_type || '',
        effectiveFrom: editQuote.effective_from || '',
        coverageLimitAmount: editQuote.requested_limit || '',
        deductibleAmount: editQuote.requested_deductible || '',
        // Auto Insurance Fields
        autoVehicleMake: editQuote.auto_vehicle_make || '',
        autoVehicleModel: editQuote.auto_vehicle_model || '',
        autoVehicleYear: editQuote.auto_vehicle_year || '',
        autoVIN: editQuote.auto_vehicle_vin || '',
        autoAnnualMileage: editQuote.auto_annual_mileage || '',
        autoPrimaryUse: editQuote.auto_vehicle_usage || 'Personal',
        autoNumDrivers: editQuote.auto_num_drivers || '1',
        autoDriversLicenseNumber: editQuote.auto_driver_license || '',
        autoAccidentsLast5Years: editQuote.auto_accidents || 'No',
        autoAccidentsDetails: editQuote.auto_accidents_details || '',
        // Health Insurance Fields
        healthNumPeopleCovered: editQuote.health_num_people || '1',
        healthDependents: editQuote.health_dependents || '',
        healthPreExistingConditions: editQuote.health_pre_existing || 'No',
        healthPreExistingDetails: editQuote.health_pre_existing_details || '',
        healthSmokerStatus: editQuote.health_smoker_status || 'No',
        healthAnnualIncome: editQuote.health_annual_income || '',
        healthPreviousInsurance: editQuote.health_previous_insurance || 'No',
        healthPreviousInsuranceDetails: editQuote.health_previous_insurance_details || '',
        healthPreferredNetwork: editQuote.health_preferred_network || 'PPO',
        // Additional Notes
        additionalNotes: editQuote.additional_notes || ''
      }));
    }
  }, [editQuote]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Handle Line of Business change
    if (name === 'lineOfBusiness') {
      // Check if selected insurance type is out of scope
      if (value === 'Property' || value === 'Life' || value === 'Business') {
        setOutOfScopeAlert(true);
        setTimeout(() => setOutOfScopeAlert(false), 5000); // Hide after 5 seconds
      } else {
        setOutOfScopeAlert(false);
      }
      
      // Reset coverage type when line of business changes
      setFormData(prev => ({
        ...prev,
        [name]: value,
        coverageType: '' // Reset coverage type to force re-selection
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Get coverage type options based on line of business
  const getCoverageTypeOptions = () => {
    switch (formData.lineOfBusiness) {
      case 'Auto':
        return [
          { value: '', label: 'Select Coverage Type' },
          { value: 'Liability Only', label: 'Liability Only' },
          { value: 'Collision', label: 'Collision' },
          { value: 'Comprehensive', label: 'Comprehensive' },
          { value: 'Full Coverage', label: 'Full Coverage (Collision + Comprehensive)' }
        ];
      case 'Health':
        return [
          { value: '', label: 'Select Coverage Type' },
          { value: 'HMO', label: 'HMO (Health Maintenance Organization)' },
          { value: 'PPO', label: 'PPO (Preferred Provider Organization)' },
          { value: 'EPO', label: 'EPO (Exclusive Provider Organization)' },
          { value: 'POS', label: 'POS (Point of Service)' },
          { value: 'HDHP', label: 'HDHP (High Deductible Health Plan)' },
          { value: 'Catastrophic', label: 'Catastrophic Coverage' }
        ];
      case 'Property':
      case 'Life':
      case 'Business':
        return [
          { value: '', label: 'Select Coverage Type' },
          { value: 'Standard', label: 'Standard Coverage' },
          { value: 'Premium', label: 'Premium Coverage' }
        ];
      default:
        return [{ value: '', label: 'Select Coverage Type' }];
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files) => {
    const fileArray = Array.from(files);
    
    for (const file of fileArray) {
      try {
        // Upload each file to Azure Blob Storage
        console.log(`Uploading ${file.name} to blob storage...`);
        
        const response = await customerAPI.uploadQuoteDocument(file);
        
        if (response.data.success) {
          // Add file with blob URL to documents list
          const newFile = {
            file,
            name: file.name,
            size: (file.size / 1024 / 1024).toFixed(2), // Convert to MB
            type: file.type,
            blobUrl: response.data.blob_url,
            blobName: response.data.blob_name,
            uploaded: true
          };
          
          setDocuments(prev => [...prev, newFile]);
          console.log(`✅ ${file.name} uploaded successfully`);
        } else {
          console.error(`Failed to upload ${file.name}`);
          // Still add to list but mark as not uploaded
          const newFile = {
            file,
            name: file.name,
            size: (file.size / 1024 / 1024).toFixed(2),
            type: file.type,
            uploaded: false,
            error: 'Upload failed'
          };
          setDocuments(prev => [...prev, newFile]);
        }
      } catch (error) {
        console.error(`Error uploading ${file.name}:`, error);
        // Add to list with error status
        const newFile = {
          file,
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2),
          type: file.type,
          uploaded: false,
          error: error.message
        };
        setDocuments(prev => [...prev, newFile]);
      }
    }
  };

  const removeDocument = (index) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  // Aadhar Card handlers
  const handleAadharDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setAadharDragActive(true);
    } else if (e.type === "dragleave") {
      setAadharDragActive(false);
    }
  };

  const handleAadharDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAadharDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAadharUpload(e.dataTransfer.files[0]);
    }
  };

  const handleAadharFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleAadharUpload(e.target.files[0]);
    }
  };

  const handleAadharUpload = async (file) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setExtractionStatus({
        type: 'danger',
        message: 'Please upload an image file (JPG, PNG, etc.)'
      });
      return;
    }

    setAadharCard(file);
    setIsExtractingAadhar(true);
    setExtractionStatus({
      type: 'info',
      message: 'Extracting information from Aadhar card using AI...'
    });

    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Image = event.target.result;

        try {
          // Call API to extract Aadhar data
          const response = await customerAPI.extractAadhar(base64Image);

          if (response.data.success) {
            const extractedData = response.data.data;
            
            // Auto-fill form with extracted data
            setFormData(prev => ({
              ...prev,
              fullName: extractedData.fullName || prev.fullName,
              dateOfBirth: extractedData.dateOfBirth || prev.dateOfBirth,
              taxId: extractedData.aadharNumber || prev.taxId,
              addressLine1: extractedData.addressLine1 || prev.addressLine1,
              addressLine2: extractedData.addressLine2 || prev.addressLine2,
              city: extractedData.city || prev.city,
              state: extractedData.state || prev.state,
              zipCode: extractedData.zipCode || prev.zipCode
            }));

            setExtractionStatus({
              type: 'success',
              message: '✅ Information extracted successfully! Form has been auto-filled. Please review and complete remaining fields.'
            });
          } else {
            throw new Error(response.data.error || 'Extraction failed');
          }
        } catch (error) {
          console.error('Aadhar extraction error:', error);
          setExtractionStatus({
            type: 'warning',
            message: 'Could not extract information from Aadhar card. Please fill the form manually. Error: ' + (error.response?.data?.error || error.message)
          });
        } finally {
          setIsExtractingAadhar(false);
        }
      };

      reader.readAsDataURL(file);
    } catch (error) {
      setIsExtractingAadhar(false);
      setExtractionStatus({
        type: 'danger',
        message: 'Failed to process image: ' + error.message
      });
    }
  };

  const removeAadharCard = () => {
    setAadharCard(null);
    setExtractionStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      // Prepare submission data with document URLs
      const submissionData = {
        ...formData,
        documents: documents
          .filter(doc => doc.uploaded && doc.blobUrl)
          .map(doc => ({
            fileName: doc.name,
            fileSize: parseFloat(doc.size) * 1024 * 1024, // Convert MB back to bytes
            mimeType: doc.type,
            blobUrl: doc.blobUrl,
            blobName: doc.blobName,
            documentType: 'supporting-document'
          }))
      };

      console.log('Submitting quote with documents:', submissionData);

      // Call the actual API
      const response = await customerAPI.submitQuote(submissionData);
      
      if (response.data.success) {
        setSubmitStatus({
          type: 'success',
          message: response.data.message || 'Quote request submitted successfully! Redirecting to dashboard...'
        });
        
        // Redirect to customer dashboard after successful submission
        setTimeout(() => {
          navigate('/customer');
        }, 2000);
      } else {
        throw new Error(response.data.error || 'Submission failed');
      }
      
    } catch (error) {
      console.error('Quote submission error:', error);
      setSubmitStatus({
        type: 'danger',
        message: error.response?.data?.error || 'Failed to submit quote request. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container fluid className="py-4">
      {/* Breadcrumb Navigation */}
      <Breadcrumb className="mb-3">
        <Breadcrumb.Item onClick={() => navigate('/customer/dashboard')} className="breadcrumb-clickable">
          🏠 Dashboard
        </Breadcrumb.Item>
        <Breadcrumb.Item active>Get Quote</Breadcrumb.Item>
      </Breadcrumb>

      {/* Header */}
      <div className="mb-4">
        <div className="d-flex align-items-center mb-2">
          <img src={sparkleIcon} alt="" className="icon-md me-3" />
          <h2 className="mb-0 fw-bold">Get Insurance Quote</h2>
        </div>
        <p className="text-muted mb-0">
          Fill out the form below to receive a personalized insurance quote powered by AI-driven risk assessment
        </p>
      </div>

      {submitStatus && (
        <Alert variant={submitStatus.type} dismissible onClose={() => setSubmitStatus(null)}>
          {submitStatus.message}
        </Alert>
      )}

      {outOfScopeAlert && (
        <Alert variant="warning" dismissible onClose={() => setOutOfScopeAlert(false)}>
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>Feature Not Available
          </Alert.Heading>
          <p className="mb-0">
            <strong>{formData.lineOfBusiness} Insurance</strong> quotes are currently out of scope. 
            Please select <strong>Auto Insurance</strong> or <strong>Health Insurance</strong> for now.
          </p>
          <small className="text-muted">
            We're working on expanding our offerings. Check back soon!
          </small>
        </Alert>
      )}

      <Form onSubmit={handleSubmit}>
        <Row>
          {/* Left Column - Personal & Policy Information */}
          <Col lg={8}>
            {/* Identity Document Upload - AI-Powered Quick Fill */}
            <Card className="shadow-sm mb-4 border-left-success">
              <Card.Header className="bg-light">
                <div className="d-flex align-items-center">
                  <img src={sparkleIcon} alt="" className="icon-sm me-2" />
                  <h5 className="mb-0">🪪 AI Quick Fill with ID Document (Optional)</h5>
                </div>
                <small className="text-muted">Upload your ID (Passport, Driver's License, National ID, Aadhar, Voter ID, etc.) to auto-fill your details</small>
              </Card.Header>
              <Card.Body>
                {extractionStatus && (
                  <Alert variant={extractionStatus.type} dismissible onClose={() => setExtractionStatus(null)} className="mb-3">
                    {extractionStatus.message}
                  </Alert>
                )}

                {!aadharCard ? (
                  <div
                    className={`border-2 border-dashed rounded p-4 text-center dropzone-container ${aadharDragActive ? 'border-primary bg-light' : 'border-secondary'}`}
                    onDragEnter={handleAadharDrag}
                    onDragLeave={handleAadharDrag}
                    onDragOver={handleAadharDrag}
                    onDrop={handleAadharDrop}
                  >
                    <div className="mb-2">
                      <i className="bi bi-cloud-upload icon-2xl text-muted"></i>
                    </div>
                    <p className="mb-2">
                      <strong>Drag & Drop</strong> your ID document here or
                    </p>
                    <label htmlFor="aadhar-file-input" className="btn btn-outline-primary btn-sm">
                      Browse File
                    </label>
                    <input
                      id="aadhar-file-input"
                      type="file"
                      accept="image/*"
                      onChange={handleAadharFileChange}
                      className="d-none"
                      disabled={isExtractingAadhar}
                    />
                    <small className="text-muted mt-2">
                      AI will extract your Name, Address, DOB, and Aadhar number
                    </small>
                  </div>
                ) : (
                  <div className="d-flex align-items-center justify-content-between p-3 border rounded bg-light">
                    <div className="d-flex align-items-center">
                      <i className="bi bi-file-earmark-image text-success me-2 icon-lg"></i>
                      <div>
                        <strong>{aadharCard.name}</strong>
                        <br />
                        <small className="text-muted">{(aadharCard.size / 1024 / 1024).toFixed(2)} MB</small>
                      </div>
                    </div>
                    {isExtractingAadhar ? (
                      <div className="spinner-border spinner-border-sm text-primary" role="status">
                        <span className="visually-hidden">Extracting...</span>
                      </div>
                    ) : (
                      <Button variant="outline-danger" size="sm" onClick={removeAadharCard}>
                        Remove
                      </Button>
                    )}
                  </div>
                )}
              </Card.Body>
            </Card>

            {/* Personal Information */}
            <Card className="shadow-sm mb-4">
              <Card.Body>
                <h5 className="fw-bold mb-3 text-primary">
                  <i className="bi bi-person-circle me-2"></i>Personal Information
                </h5>
                <Row>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Full Name <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter your full name"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Date of Birth <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Gender</Form.Label>
                      <Form.Control
                        as="select"
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Email Address <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        placeholder="your.email@example.com"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Phone Number <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        placeholder="+1 (555) 123-4567"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label>Tax ID / SSN</Form.Label>
                      <Form.Control
                        type="text"
                        name="taxId"
                        value={formData.taxId}
                        onChange={handleInputChange}
                        placeholder="XXX-XX-XXXX (Optional)"
                      />
                      <Form.Text className="text-muted">
                        Your information is encrypted and secure
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Address Information */}
            <Card className="shadow-sm mb-4">
              <Card.Body>
                <h5 className="fw-bold mb-3 text-primary">
                  <i className="bi bi-house-door me-2"></i>Address Information
                </h5>
                <Row>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label>Address Line 1 <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="addressLine1"
                        value={formData.addressLine1}
                        onChange={handleInputChange}
                        required
                        placeholder="Street address, P.O. box"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label>Address Line 2</Form.Label>
                      <Form.Control
                        type="text"
                        name="addressLine2"
                        value={formData.addressLine2}
                        onChange={handleInputChange}
                        placeholder="Apartment, suite, unit, building, floor, etc."
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Form.Group>
                      <Form.Label>Country <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        as="select"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="USA">United States</option>
                        <option value="India">India</option>
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Form.Group>
                      <Form.Label>State</Form.Label>
                      <Form.Control
                        as="select"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                      >
                        <option value="">Select State</option>
                        {getStateOptions().map(state => (
                          <option key={state.code} value={state.code}>
                            {state.name}
                          </option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>City <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Form.Group>
                      <Form.Label>ZIP/Postal Code <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        required
                        placeholder="12345"
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Policy Information */}
            <Card className="shadow-sm mb-4">
              <Card.Body>
                <h5 className="fw-bold mb-3 text-primary">
                  <i className="bi bi-shield-check me-2"></i>Policy Information
                </h5>
                <Row>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Line of Business <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        as="select"
                        name="lineOfBusiness"
                        value={formData.lineOfBusiness}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="Auto">Auto Insurance</option>
                        <option value="Property">Property Insurance</option>
                        <option value="Health">Health Insurance</option>
                        <option value="Life">Life Insurance</option>
                        <option value="Business">Business Insurance</option>
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Coverage Type <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        as="select"
                        name="coverageType"
                        value={formData.coverageType}
                        onChange={handleInputChange}
                        required
                      >
                        {getCoverageTypeOptions().map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Desired Effective Date <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="date"
                        name="effectiveFrom"
                        value={formData.effectiveFrom}
                        onChange={handleInputChange}
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Coverage Limit ($) <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="number"
                        name="coverageLimitAmount"
                        value={formData.coverageLimitAmount}
                        onChange={handleInputChange}
                        required
                        placeholder="100000"
                        min="0"
                        step="1000"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Deductible Amount ($) <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="number"
                        name="deductibleAmount"
                        value={formData.deductibleAmount}
                        onChange={handleInputChange}
                        required
                        placeholder="1000"
                        min="0"
                        step="100"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Auto Insurance Specific Fields */}
                {formData.lineOfBusiness === 'Auto' && (
                  <div className="mt-4 pt-4 border-top">
                    <h6 className="fw-bold mb-3 text-info">
                      <i className="bi bi-car-front me-2"></i>Auto Insurance Details
                    </h6>
                    <Row>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Vehicle Make <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            type="text"
                            name="autoVehicleMake"
                            value={formData.autoVehicleMake}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                            placeholder="e.g., Toyota, Honda, Ford"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Vehicle Model <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            type="text"
                            name="autoVehicleModel"
                            value={formData.autoVehicleModel}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                            placeholder="e.g., Camry, Accord, F-150"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Vehicle Year <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            type="number"
                            name="autoVehicleYear"
                            value={formData.autoVehicleYear}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                            placeholder="2024"
                            min="1980"
                            max={new Date().getFullYear() + 1}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>VIN (Vehicle Identification Number)</Form.Label>
                          <Form.Control
                            type="text"
                            name="autoVIN"
                            value={formData.autoVIN}
                            onChange={handleInputChange}
                            placeholder="17-digit VIN"
                            maxLength="17"
                          />
                          <Form.Text className="text-muted">
                            Optional - helps with accurate quote
                          </Form.Text>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Annual Mileage <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="autoAnnualMileage"
                            value={formData.autoAnnualMileage}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                          >
                            <option value="">Select Mileage Range</option>
                            <option value="0-5000">0 - 5,000 miles/year</option>
                            <option value="5000-10000">5,000 - 10,000 miles/year</option>
                            <option value="10000-15000">10,000 - 15,000 miles/year</option>
                            <option value="15000-20000">15,000 - 20,000 miles/year</option>
                            <option value="20000+">20,000+ miles/year</option>
                          </Form.Control>
                          <Form.Text className="text-muted">
                            Lower mileage may reduce premium
                          </Form.Text>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Primary Use <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="autoPrimaryUse"
                            value={formData.autoPrimaryUse}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                          >
                            <option value="Personal">Personal Use</option>
                            <option value="Commute">Commute to Work</option>
                            <option value="Business">Business Use</option>
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Number of Drivers <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="autoNumDrivers"
                            value={formData.autoNumDrivers}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                          >
                            <option value="1">1 Driver</option>
                            <option value="2">2 Drivers</option>
                            <option value="3">3 Drivers</option>
                            <option value="4+">4+ Drivers</option>
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Driver's License Number <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            type="text"
                            name="autoDriversLicenseNumber"
                            value={formData.autoDriversLicenseNumber}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                            placeholder="Your driver's license number"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Accidents in Last 5 Years <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="autoAccidentsLast5Years"
                            value={formData.autoAccidentsLast5Years}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Auto'}
                          >
                            <option value="No">No Accidents</option>
                            <option value="Yes">Yes, Had Accidents</option>
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      {formData.autoAccidentsLast5Years === 'Yes' && (
                        <Col md={6} className="mb-3">
                          <Form.Group>
                            <Form.Label>Accident Details <span className="text-danger">*</span></Form.Label>
                            <Form.Control
                              type="text"
                              name="autoAccidentsDetails"
                              value={formData.autoAccidentsDetails}
                              onChange={handleInputChange}
                              required={formData.autoAccidentsLast5Years === 'Yes'}
                              placeholder="Number and brief description"
                            />
                          </Form.Group>
                        </Col>
                      )}
                    </Row>
                  </div>
                )}

                {/* Health Insurance Specific Fields */}
                {formData.lineOfBusiness === 'Health' && (
                  <div className="mt-4 pt-4 border-top">
                    <h6 className="fw-bold mb-3 text-success">
                      <i className="bi bi-heart-pulse me-2"></i>Health Insurance Details
                    </h6>
                    <Row>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Number of People Covered <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="healthNumPeopleCovered"
                            value={formData.healthNumPeopleCovered}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Health'}
                          >
                            <option value="1">Self Only (1)</option>
                            <option value="2">Self + Spouse (2)</option>
                            <option value="3">Self + Children (3+)</option>
                            <option value="4">Family (4+)</option>
                            <option value="other">Other</option>
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Dependents Details</Form.Label>
                          <Form.Control
                            type="text"
                            name="healthDependents"
                            value={formData.healthDependents}
                            onChange={handleInputChange}
                            placeholder="e.g., Spouse (35), Children (5, 8)"
                          />
                          <Form.Text className="text-muted">
                            List ages of dependents to be covered
                          </Form.Text>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Pre-existing Conditions <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="healthPreExistingConditions"
                            value={formData.healthPreExistingConditions}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Health'}
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      {formData.healthPreExistingConditions === 'Yes' && (
                        <Col md={6} className="mb-3">
                          <Form.Group>
                            <Form.Label>Pre-existing Condition Details <span className="text-danger">*</span></Form.Label>
                            <Form.Control
                              type="text"
                              name="healthPreExistingDetails"
                              value={formData.healthPreExistingDetails}
                              onChange={handleInputChange}
                              required={formData.healthPreExistingConditions === 'Yes'}
                              placeholder="e.g., Diabetes, Hypertension"
                            />
                          </Form.Group>
                        </Col>
                      )}
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Smoker Status <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="healthSmokerStatus"
                            value={formData.healthSmokerStatus}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Health'}
                          >
                            <option value="No">Non-Smoker</option>
                            <option value="Yes">Smoker</option>
                            <option value="Former">Former Smoker (Quit 12+ months ago)</option>
                          </Form.Control>
                          <Form.Text className="text-muted">
                            Affects premium calculation
                          </Form.Text>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Annual Income Range</Form.Label>
                          <Form.Control
                            as="select"
                            name="healthAnnualIncome"
                            value={formData.healthAnnualIncome}
                            onChange={handleInputChange}
                          >
                            <option value="">Prefer not to say</option>
                            <option value="0-25000">$0 - $25,000</option>
                            <option value="25000-50000">$25,000 - $50,000</option>
                            <option value="50000-75000">$50,000 - $75,000</option>
                            <option value="75000-100000">$75,000 - $100,000</option>
                            <option value="100000+">$100,000+</option>
                          </Form.Control>
                          <Form.Text className="text-muted">
                            May qualify for subsidies or tax credits
                          </Form.Text>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Previous Health Insurance <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            as="select"
                            name="healthPreviousInsurance"
                            value={formData.healthPreviousInsurance}
                            onChange={handleInputChange}
                            required={formData.lineOfBusiness === 'Health'}
                          >
                            <option value="No">No Previous Coverage</option>
                            <option value="Yes">Yes, Had Coverage</option>
                          </Form.Control>
                        </Form.Group>
                      </Col>
                      {formData.healthPreviousInsurance === 'Yes' && (
                        <Col md={6} className="mb-3">
                          <Form.Group>
                            <Form.Label>Previous Insurance Details</Form.Label>
                            <Form.Control
                              type="text"
                              name="healthPreviousInsuranceDetails"
                              value={formData.healthPreviousInsuranceDetails}
                              onChange={handleInputChange}
                              placeholder="Provider name and coverage period"
                            />
                          </Form.Group>
                        </Col>
                      )}
                      <Col md={12} className="mb-3">
                        <Form.Group>
                          <Form.Label>Preferred Hospital Network <span className="text-danger">*</span></Form.Label>
                          <div className="d-flex gap-3 mt-2">
                            <Form.Check
                              type="radio"
                              label="PPO (Preferred Provider Organization) - More flexibility, higher cost"
                              name="healthPreferredNetwork"
                              value="PPO"
                              checked={formData.healthPreferredNetwork === 'PPO'}
                              onChange={handleInputChange}
                              id="network-ppo"
                            />
                            <Form.Check
                              type="radio"
                              label="HMO (Health Maintenance Organization) - Lower cost, referrals required"
                              name="healthPreferredNetwork"
                              value="HMO"
                              checked={formData.healthPreferredNetwork === 'HMO'}
                              onChange={handleInputChange}
                              id="network-hmo"
                            />
                            <Form.Check
                              type="radio"
                              label="EPO (Exclusive Provider Organization) - No referrals, network only"
                              name="healthPreferredNetwork"
                              value="EPO"
                              checked={formData.healthPreferredNetwork === 'EPO'}
                              onChange={handleInputChange}
                              id="network-epo"
                            />
                          </div>
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>
                )}
              </Card.Body>
            </Card>

            {/* Additional Information */}
            <Card className="shadow-sm mb-4">
              <Card.Body>
                <h5 className="fw-bold mb-3 text-primary">
                  <i className="bi bi-chat-text me-2"></i>Additional Information
                </h5>
                <Form.Group>
                  <Form.Label>Additional Notes or Questions</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="additionalNotes"
                    value={formData.additionalNotes}
                    onChange={handleInputChange}
                    placeholder="Please provide any additional details or specific requirements for your insurance coverage..."
                  />
                </Form.Group>
              </Card.Body>
            </Card>
          </Col>

          {/* Right Column - Document Upload & Summary */}
          <Col lg={4}>
            {/* Document Upload */}
            <Card className="shadow-sm mb-4">
              <Card.Body>
                <h5 className="fw-bold mb-3 text-primary">
                  <i className="bi bi-file-earmark-arrow-up me-2"></i>Supporting Documents
                </h5>
                <p className="text-muted small mb-3">
                  Upload relevant documents (Driver's License, Vehicle Registration, etc.)
                </p>
                
                <div
                  className={`border-2 border-dashed rounded p-4 text-center mb-3 ${
                    dragActive ? 'border-primary bg-light' : 'border-secondary'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className="dropzone-container"
                  onClick={() => document.getElementById('fileInput').click()}
                >
                  <i className="bi bi-cloud-upload fs-1 text-muted mb-2 d-block"></i>
                  <p className="mb-2">
                    <strong>Drag & drop files here</strong>
                  </p>
                  <p className="text-muted small mb-2">or</p>
                  <Button variant="outline-primary" size="sm">
                    Browse Files
                  </Button>
                  <input
                    id="fileInput"
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="d-none"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  <p className="text-muted small mt-2 mb-0">
                    Accepted: PDF, JPG, PNG, DOC (Max 10MB each)
                  </p>
                </div>

                {documents.length > 0 && (
                  <div>
                    <h6 className="fw-bold mb-2">Uploaded Files ({documents.length})</h6>
                    {documents.map((doc, index) => (
                      <div
                        key={index}
                        className="d-flex align-items-center justify-content-between p-2 mb-2 bg-light rounded"
                      >
                        <div className="d-flex align-items-center flex-grow-1 file-name-container">
                          <i className="bi bi-file-earmark-text text-primary me-2"></i>
                          <div className="file-name-wrapper">
                            <div className="text-truncate small" title={doc.name}>
                              {doc.name}
                            </div>
                            <small className="text-muted">{doc.size} MB</small>
                          </div>
                        </div>
                        <Button
                          variant="link"
                          size="sm"
                          className="text-danger p-0 ms-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeDocument(index);
                          }}
                        >
                          <i className="bi bi-x-circle"></i>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card.Body>
            </Card>

            {/* AI Features Info */}
            <Card className="shadow-sm mb-4 bg-gradient-purple-yellow">
              <Card.Body>
                <div className="d-flex align-items-center mb-3">
                  <img src={sparkleIcon} alt="" className="icon-sm me-2" />
                  <h6 className="fw-bold mb-0">AI-Powered Quote Processing</h6>
                </div>
                <ul className="small mb-0 ps-3">
                  <li className="mb-2">Intelligent risk assessment based on your profile</li>
                  <li className="mb-2">Document verification using AI OCR</li>
                  <li className="mb-2">Instant eligibility check</li>
                  <li className="mb-2">Personalized coverage recommendations</li>
                  <li className="mb-0">24-hour quote delivery guarantee</li>
                </ul>
              </Card.Body>
            </Card>

            {/* Submit Button */}
            <div className="d-grid">
              <Button
                variant="primary"
                size="lg"
                type="submit"
                disabled={isSubmitting}
                className="fw-bold"
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Processing...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send me-2"></i>
                    Submit Quote Request
                  </>
                )}
              </Button>
            </div>
            
            {isSubmitting && (
              <div className="mt-3">
                <small className="text-muted d-block mb-2">Analyzing your request...</small>
                <ProgressBar animated now={100} variant="primary" />
              </div>
            )}
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default GetQuote;
