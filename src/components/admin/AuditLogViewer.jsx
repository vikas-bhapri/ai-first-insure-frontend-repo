import React, { useState, useEffect } from 'react';
import { Table, Form, Badge, Alert, Spinner, Button, Row, Col, InputGroup } from 'react-bootstrap';
import { adminAPI } from '../../services/api';
import { FaSearch, FaDownload, FaFilter } from 'react-icons/fa';

const AuditLogViewer = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters
  const [filters, setFilters] = useState({
    actionType: '',
    userId: '',
    searchTerm: '',
    limit: 100
  });

  const actionTypes = [
    'USER_REGISTERED',
    'LOGIN_SUCCESS',
    'USER_UPDATED',
    'USER_DEACTIVATED',
    'USER_ACTIVATED',
    'PASSWORD_CHANGED',
    'PASSWORD_RESET',
    'PERMISSION_GRANTED',
    'PERMISSION_REVOKED',
    'ACCOUNT_LOCKED'
  ];

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.actionType) params.actionType = filters.actionType;
      if (filters.userId) params.userId = filters.userId;
      if (filters.limit) params.limit = filters.limit;
      
      const response = await adminAPI.getAuditLogs(params);
      setLogs(response.data.logs);
      setError('');
    } catch (err) {
      setError('Failed to load audit logs: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = () => {
    fetchLogs();
  };

  const handleClearFilters = () => {
    setFilters({
      actionType: '',
      userId: '',
      searchTerm: '',
      limit: 100
    });
    setTimeout(fetchLogs, 100);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'User', 'Action Type', 'Description', 'Target User', 'Old Value', 'New Value'];
    const csvData = [
      headers.join(','),
      ...filteredLogs.map(log => [
        log.actionDate ? new Date(log.actionDate).toLocaleString() : '',
        log.username || '',
        log.actionType || '',
        `"${(log.actionDescription || '').replace(/"/g, '""')}"`,
        log.targetUserId || '',
        `"${(log.oldValue || '').replace(/"/g, '""')}"`,
        `"${(log.newValue || '').replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getActionBadgeVariant = (actionType) => {
    if (actionType?.includes('LOGIN')) return 'success';
    if (actionType?.includes('DEACTIVATED') || actionType?.includes('LOCKED')) return 'danger';
    if (actionType?.includes('ACTIVATED')) return 'success';
    if (actionType?.includes('PASSWORD')) return 'warning';
    if (actionType?.includes('PERMISSION')) return 'info';
    if (actionType?.includes('UPDATED')) return 'primary';
    return 'secondary';
  };

  const filteredLogs = logs.filter(log => {
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      return (
        log.username?.toLowerCase().includes(term) ||
        log.actionDescription?.toLowerCase().includes(term) ||
        log.actionType?.toLowerCase().includes(term)
      );
    }
    return true;
  });

  return (
    <div className="audit-log-viewer">
      <Row className="mb-4 align-items-center">
        <Col xs={12} md={8}>
          <h3 className="mb-0">Audit Log</h3>
        </Col>
        <Col xs={12} md={4} className="text-end mt-3 mt-md-0">
          <Button variant="success" onClick={exportToCSV} disabled={filteredLogs.length === 0}>
            <FaDownload className="me-2" />
            Export to CSV
          </Button>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <div className="bg-light p-3 rounded mb-4">
        <Row className="align-items-end g-2">
          <Col xs={12} md={3}>
            <Form.Group>
              <Form.Label><small>Action Type</small></Form.Label>
              <Form.Select
                size="sm"
                value={filters.actionType}
                onChange={(e) => handleFilterChange('actionType', e.target.value)}
              >
                <option value="">All Actions</option>
                {actionTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col xs={6} md={2}>
            <Form.Group>
              <Form.Label><small>User ID</small></Form.Label>
              <Form.Control
                size="sm"
                type="number"
                placeholder="User ID"
                value={filters.userId}
                onChange={(e) => handleFilterChange('userId', e.target.value)}
              />
            </Form.Group>
          </Col>
          <Col xs={6} md={2}>
            <Form.Group>
              <Form.Label><small>Limit</small></Form.Label>
              <Form.Select
                size="sm"
                value={filters.limit}
                onChange={(e) => handleFilterChange('limit', e.target.value)}
              >
                <option value="50">50</option>
                <option value="100">100</option>
                <option value="200">200</option>
                <option value="500">500</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col xs={12} md={3}>
            <Form.Group>
              <Form.Label><small>Search</small></Form.Label>
              <InputGroup size="sm">
                <InputGroup.Text><FaSearch /></InputGroup.Text>
                <Form.Control
                  placeholder="Search logs..."
                  value={filters.searchTerm}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                />
              </InputGroup>
            </Form.Group>
          </Col>
          <Col xs={12} md={2}>
            <div className="d-flex gap-2 flex-wrap">
              <Button size="sm" variant="primary" onClick={handleApplyFilters} className="flex-grow-1">
                <FaFilter /> Apply
              </Button>
              <Button size="sm" variant="secondary" onClick={handleClearFilters} className="flex-grow-1">
                Clear
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {loading ? (
        <div className="text-center p-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading audit logs...</p>
        </div>
      ) : (
        <>
          <div className="mb-3 text-muted">
            <small>Showing {filteredLogs.length} of {logs.length} log entries</small>
          </div>

          <div className="overflow-x-auto">
            <Table striped bordered hover>
              <thead className="table-header-light">
                <tr>
                  <th className="table-col-15">Date & Time</th>
                  <th className="table-col-12">User</th>
                  <th className="table-col-15">Action Type</th>
                  <th className="table-col-35">Description</th>
                  <th className="table-col-10">Target User</th>
                  <th className="table-col-13">Changes</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(log => (
                  <tr key={log.auditId}>
                    <td>
                      <small>
                        {log.actionDate ? new Date(log.actionDate).toLocaleString() : 'N/A'}
                      </small>
                    </td>
                    <td>
                      <strong>{log.username || `ID:${log.userId}`}</strong>
                      <br />
                      <small className="text-muted">{log.email}</small>
                    </td>
                    <td>
                      <Badge bg={getActionBadgeVariant(log.actionType)}>
                        {log.actionType}
                      </Badge>
                    </td>
                    <td>
                      <small>{log.actionDescription}</small>
                    </td>
                    <td className="text-center">
                      {log.targetUserId ? (
                        <Badge bg="secondary">ID: {log.targetUserId}</Badge>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      {log.oldValue || log.newValue ? (
                        <details>
                          <summary className="text-primary cursor-pointer">
                            <small>View changes</small>
                          </summary>
                          <div className="mt-2">
                            {log.oldValue && (
                              <div className="mb-2">
                                <strong>Old:</strong>
                                <pre className="mb-0 pre-scroll-sm">
                                  {log.oldValue}
                                </pre>
                              </div>
                            )}
                            {log.newValue && (
                              <div>
                                <strong>New:</strong>
                                <pre className="mb-0 pre-scroll-sm">
                                  {log.newValue}
                                </pre>
                              </div>
                            )}
                          </div>
                        </details>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {filteredLogs.length === 0 && (
            <div className="text-center p-5 text-muted">
              <p>No audit logs found matching your criteria.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AuditLogViewer;
