/**
 * Admin Dashboard - EY Themed
 * Executive oversight and system governance
 */
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, Nav, Button, Form } from 'react-bootstrap';
import { adminAPI } from '../../services/api';
import sparkleIcon from '../../assets/images/sparkle.svg';
import UserManagement from '../admin/UserManagement';
import RolePermissionManagement from '../admin/RolePermissionManagement';
import AuditLogViewer from '../admin/AuditLogViewer';
import PowerBIReporting from '../admin/PowerBIReporting';

const AdminDashboard = () => {
  const [userInfo] = useState(() => JSON.parse(localStorage.getItem('user_info') || '{}'));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [fraudRules, setFraudRules] = useState([]);
  const [coverageRules, setCoverageRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchDashboardStats();
    } else if (activeTab === 'fraud-rules') {
      fetchFraudRules();
    } else if (activeTab === 'coverage-rules') {
      fetchCoverageRules();
    }
  }, [activeTab]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboardStats();
      if (response.data.success) {
        setStats(response.data);
        console.log('[INFO] Admin stats loaded:', response.data);
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
      setError('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const fetchFraudRules = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getFraudRules();
      if (response.data.success) {
        setFraudRules(response.data.rules);
      }
    } catch (err) {
      console.error('Error fetching fraud rules:', err);
      setError('Failed to load fraud rules');
    } finally {
      setLoading(false);
    }
  };

  const fetchCoverageRules = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getCoverageRules();
      if (response.data.success) {
        setCoverageRules(response.data.rules);
      }
    } catch (err) {
      console.error('Error fetching coverage rules:', err);
      setError('Failed to load coverage rules');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateFraudRule = async (ruleId, field, value) => {
    try {
      const updateData = { [field]: value };
      await adminAPI.updateFraudRule(ruleId, updateData);
      setSuccessMessage('Fraud rule updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchFraudRules(); // Refresh
    } catch (err) {
      console.error('Error updating fraud rule:', err);
      setError('Failed to update fraud rule');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleUpdateCoverageRule = async (ruleId, field, value) => {
    try {
      const updateData = { [field]: value };
      await adminAPI.updateCoverageRule(ruleId, updateData);
      setSuccessMessage('Coverage rule updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchCoverageRules(); // Refresh
    } catch (err) {
      console.error('Error updating coverage rule:', err);
      setError('Failed to update coverage rule');
      setTimeout(() => setError(null), 3000);
    }
  };

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num) => {
    if (num === null || num === undefined) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getRoleBadge = (role) => {
    const roleMap = {
      'admin': { bg: 'danger', text: 'Admin' },
      'underwriter': { bg: 'primary', text: 'Underwriter' },
      'adjuster': { bg: 'info', text: 'Adjuster' },
      'siu': { bg: 'warning', text: 'SIU' },
      'customer': { bg: 'success', text: 'Customer' }
    };
    const config = roleMap[role] || { bg: 'secondary', text: role };
    return <Badge bg={config.bg}>{config.text}</Badge>;
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading admin dashboard...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="px-1 py-4" style={{background: 'transparent'}}>
      {/* Welcome Header */}
      <div className="mb-4 p-3 rounded shadow-sm page-header-danger">
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1 fw-bold page-title">
              Admin Dashboard
            </h2>
            <p className="text-muted mb-0 d-flex align-items-center">
              <img src={sparkleIcon} alt="AI" className="icon-sm me-2" />
              <span>Welcome, {userInfo.first_name || 'Administrator'}! System oversight and governance</span>
            </p>
          </Col>
        </Row>
      </div>

      {/* Navigation Tabs */}
      <Nav variant="tabs" className="mb-4" activeKey={activeTab} onSelect={setActiveTab}>
        <Nav.Item>
          <Nav.Link eventKey="dashboard" className="fw-semibold">
            📊 Dashboard
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="users" className="fw-semibold">
            👥 User Management
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="roles" className="fw-semibold">
            🔐 Roles & Permissions
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="audit" className="fw-semibold">
            📋 Audit Logs
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="fraud-rules" className="fw-semibold">
            🚨 Fraud Rules
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="coverage-rules" className="fw-semibold">
            📜 Coverage Rules
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="powerbi" className="fw-semibold">
            📊 Power BI Reporting
          </Nav.Link>
        </Nav.Item>
      </Nav>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {successMessage && <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>{successMessage}</Alert>}

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && stats && (
        <>
          {/* Business Metrics */}
          <h4 className="mb-3 fw-bold">📊 Business Metrics</h4>
          <Row className="mb-4 g-3">
            <Col md={3}>
              <Card className="shadow-sm border-0 h-100 stat-card-primary">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Total Policies
                  </h6>
                  <h2 className="mb-0 fw-bold stat-value-primary">
                    {formatNumber(stats.business_metrics.total_policies)}
                  </h2>
                  <p className="text-muted mb-0 mt-1 text-xs-custom">Active policies</p>
                </Card.Body>
              </Card>
            </Col>

            <Col md={3}>
              <Card className="shadow-sm border-0 h-100 stat-card-success">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Total Premium
                  </h6>
                  <h2 className="mb-0 fw-bold stat-value-success">
                    {formatCurrency(stats.business_metrics.total_premium)}
                  </h2>
                  <p className="text-muted mb-0 mt-1 text-xs-custom">Revenue</p>
                </Card.Body>
              </Card>
            </Col>

            <Col md={3}>
              <Card className="shadow-sm border-0 h-100 stat-card-warning">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Conversion Rate
                  </h6>
                  <h2 className="mb-0 fw-bold stat-value-warning">
                    {stats.business_metrics.conversion_rate}%
                  </h2>
                  <p className="text-muted mb-0 mt-1 text-xs-custom">Quote to policy</p>
                </Card.Body>
              </Card>
            </Col>

            <Col md={3}>
              <Card className="shadow-sm border-0 h-100 stat-card-danger">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-2 text-uppercase stat-label">
                    Loss Ratio
                  </h6>
                  <h2 className="mb-0 fw-bold stat-value-danger">
                    {stats.business_metrics.loss_ratio}%
                  </h2>
                  <p className="text-muted mb-0 mt-1 text-xs-custom">Claims/Premium</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Fraud Oversight */}
          <h4 className="mb-3 fw-bold mt-4">🚨 Fraud Oversight</h4>
          <Row className="mb-4 g-3">
            <Col md={6}>
              <Card className="shadow-sm border-0 stat-card-danger">
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-muted mb-1 text-sm-custom">Flagged Cases (30 Days)</h6>
                      <h2 className="mb-0 fw-bold text-danger">
                        {stats.fraud_oversight.flagged_cases_30_days}
                      </h2>
                    </div>
                    <span className="icon-emoji-xl">🚨</span>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={6}>
              <Card className="shadow-sm border-0 stat-card-success">
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-muted mb-1 text-sm-custom">Fraud Prevented</h6>
                      <h2 className="mb-0 fw-bold text-success">
                        {formatCurrency(stats.fraud_oversight.fraud_prevented_amount)}
                      </h2>
                    </div>
                    <span className="icon-emoji-xl">💰</span>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* System Health */}
          <h4 className="mb-3 fw-bold mt-4">⚙️ System Health</h4>
          <Row className="mb-4 g-3">
            <Col md={4}>
              <Card className="shadow-sm border-0">
                <Card.Body className="p-3">
                  <div className="d-flex align-items-center">
                    <span className="icon-emoji-lg me-3">✅</span>
                    <div>
                      <h6 className="mb-1">Database Status</h6>
                      <Badge bg="success">{stats.system_health.database_status}</Badge>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={4}>
              <Card className="shadow-sm border-0">
                <Card.Body className="p-3">
                  <div className="d-flex align-items-center">
                    <span className="icon-emoji-lg me-3">⚡</span>
                    <div>
                      <h6 className="mb-1">API Response</h6>
                      <Badge bg="success">{stats.system_health.api_response_time}</Badge>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={4}>
              <Card className="shadow-sm border-0">
                <Card.Body className="p-3">
                  <div className="d-flex align-items-center">
                    <span className="icon-emoji-lg me-3">💾</span>
                    <div>
                      <h6 className="mb-1">Last Backup</h6>
                      <small className="text-muted">{stats.system_health.last_backup}</small>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Fraud Rules Tab */}
      {activeTab === 'fraud-rules' && (
        <>
          <h4 className="mb-3 fw-bold">🚨 Fraud Detection Rules</h4>
          <Card className="shadow-sm border-0">
            <Card.Body className="p-0">
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead className="table-header-light">
                    <tr>
                      <th className="table-col-20">Rule Name</th>
                      <th className="table-col-15">Type</th>
                      <th className="table-col-25">Description</th>
                      <th className="table-col-10">Severity</th>
                      <th className="table-col-10">Threshold</th>
                      <th className="table-col-15">Action</th>
                      <th className="table-col-5">Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fraudRules.map((rule) => (
                      <tr key={rule.rule_id}>
                        <td className="fw-semibold">{rule.rule_name}</td>
                        <td>
                          <Badge bg="secondary" className="text-wrap">{rule.rule_type}</Badge>
                        </td>
                        <td className="small text-muted">{rule.description}</td>
                        <td>
                          <Form.Select
                            size="sm"
                            value={rule.severity}
                            onChange={(e) => handleUpdateFraudRule(rule.rule_id, 'severity', e.target.value)}
                            className={
                              rule.severity === 'Critical' ? 'severity-critical' : 
                              rule.severity === 'High' ? 'severity-high' :
                              rule.severity === 'Medium' ? 'severity-medium' : 'severity-low'
                            }
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                          </Form.Select>
                        </td>
                        <td>
                          <Form.Control
                            type="number"
                            size="sm"
                            value={rule.threshold_value}
                            onChange={(e) => handleUpdateFraudRule(rule.rule_id, 'threshold_value', parseFloat(e.target.value))}
                            min="0"
                            step="0.01"
                          />
                        </td>
                        <td>
                          <Form.Control
                            as="textarea"
                            rows={1}
                            size="sm"
                            value={rule.action_required}
                            onChange={(e) => handleUpdateFraudRule(rule.rule_id, 'action_required', e.target.value)}
                            className="small"
                          />
                        </td>
                        <td className="text-center">
                          <Form.Check
                            type="switch"
                            checked={rule.is_active}
                            onChange={(e) => handleUpdateFraudRule(rule.rule_id, 'is_active', e.target.checked)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
          <div className="mt-3 text-muted small">
            <strong>Note:</strong> Changes are saved automatically. Adjust thresholds and severity based on fraud patterns.
          </div>
        </>
      )}

      {/* Coverage Rules Tab */}
      {activeTab === 'coverage-rules' && (
        <>
          <h4 className="mb-3 fw-bold">📜 Policy Coverage Rules</h4>
          
          {/* Group by Policy Type */}
          {['Health Premium', 'Health Basic'].map(policyType => {
            const rulesForType = coverageRules.filter(r => r.policy_type === policyType);
            if (rulesForType.length === 0) return null;
            
            return (
              <div key={policyType} className="mb-4">
                <h5 className="mb-3">
                  <Badge bg="primary" className="me-2">{policyType}</Badge>
                  ({rulesForType.length} rules)
                </h5>
                <Card className="shadow-sm border-0">
                  <Card.Body className="p-0">
                    <div className="table-responsive">
                      <Table hover className="mb-0" size="sm">
                        <thead className="table-header-light">
                          <tr>
                            <th>Procedure Category</th>
                            <th>Covered</th>
                            <th>Pre-Auth</th>
                            <th>Max Coverage</th>
                            <th>Annual Limit</th>
                            <th>Co-Pay</th>
                            <th>Co-Ins %</th>
                            <th>Deductible</th>
                            <th>Wait (days)</th>
                            <th>Active</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rulesForType.map((rule) => (
                            <tr key={rule.rule_id}>
                              <td className="fw-semibold">
                                {rule.procedure_category}
                                <br />
                                <small className="text-muted">{rule.cpt_code_pattern}</small>
                              </td>
                              <td className="text-center">
                                <Form.Check
                                  type="switch"
                                  checked={rule.is_covered}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'is_covered', e.target.checked)}
                                />
                              </td>
                              <td className="text-center">
                                <Form.Check
                                  type="switch"
                                  checked={rule.requires_pre_auth}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'requires_pre_auth', e.target.checked)}
                                />
                              </td>
                              <td>
                                <Form.Control
                                  type="number"
                                  size="sm"
                                  value={rule.max_coverage_amount}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'max_coverage_amount', parseFloat(e.target.value))}
                                  min="0"
                                  step="100"
                                  className="input-w-110"
                                />
                              </td>
                              <td>
                                <Form.Control
                                  type="number"
                                  size="sm"
                                  value={rule.annual_limit}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'annual_limit', parseFloat(e.target.value))}
                                  min="0"
                                  step="100"
                                  className="input-w-110"
                                />
                              </td>
                              <td>
                                <Form.Control
                                  type="number"
                                  size="sm"
                                  value={rule.co_payment}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'co_payment', parseFloat(e.target.value))}
                                  min="0"
                                  step="1"
                                  className="input-w-80"
                                />
                              </td>
                              <td>
                                <Form.Control
                                  type="number"
                                  size="sm"
                                  value={rule.co_insurance_percent}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'co_insurance_percent', parseFloat(e.target.value))}
                                  min="0"
                                  max="100"
                                  step="1"
                                  className="input-w-70"
                                />
                              </td>
                              <td>
                                <Form.Control
                                  type="number"
                                  size="sm"
                                  value={rule.deductible}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'deductible', parseFloat(e.target.value))}
                                  min="0"
                                  step="100"
                                  className="input-w-90"
                                />
                              </td>
                              <td>
                                <Form.Control
                                  type="number"
                                  size="sm"
                                  value={rule.waiting_period_days}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'waiting_period_days', parseInt(e.target.value))}
                                  min="0"
                                  step="1"
                                  className="input-w-70"
                                />
                              </td>
                              <td className="text-center">
                                <Form.Check
                                  type="switch"
                                  checked={rule.is_active}
                                  onChange={(e) => handleUpdateCoverageRule(rule.rule_id, 'is_active', e.target.checked)}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
              </div>
            );
          })}
          
          <div className="mt-3 text-muted small">
            <strong>Note:</strong> Changes are saved automatically. All amounts in USD. Ensure compliance with regulatory requirements.
          </div>
        </>
      )}

      {/* User Management Tab */}
      {activeTab === 'users' && <UserManagement />}

      {/* Roles & Permissions Tab */}
      {activeTab === 'roles' && <RolePermissionManagement />}

      {/* Audit Logs Tab */}
      {activeTab === 'audit' && <AuditLogViewer />}

      {/* Power BI Reporting Tab */}
      {activeTab === 'powerbi' && <PowerBIReporting />}
    </Container>
  );
};

export default AdminDashboard;
