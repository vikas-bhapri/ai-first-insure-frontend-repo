import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Badge, Alert, Spinner, Row, Col, InputGroup } from 'react-bootstrap';
import { adminAPI } from '../../services/api';
import { FaEdit, FaTrash, FaUserCheck, FaUserSlash, FaKey, FaSearch } from 'react-icons/fa';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Edit form
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    roleId: ''
  });
  
  // Multi-role state
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [userRoles, setUserRoles] = useState([]);
  
  // Password reset form
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUsers();
      
      // Backend now returns allRoles for each user - no need for additional API calls
      setUsers(response.data.users);
      setError('');
    } catch (err) {
      setError('Failed to load users: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await adminAPI.getRoles();
      setRoles(response.data.roles);
    } catch (err) {
      console.error('Failed to load roles:', err);
    }
  };

  const handleEdit = async (user) => {
    setSelectedUser(user);
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      roleId: user.roleId
    });
    
    // Fetch user's current roles
    try {
      const response = await adminAPI.getUserRoles(user.userId);
      const currentRoleIds = response.data.roles.map(r => r.roleId);
      setSelectedRoles(currentRoleIds);
      setUserRoles(response.data.roles);
    } catch (err) {
      console.error('Failed to load user roles:', err);
      setSelectedRoles([user.roleId]); // Fallback to primary role
    }
    
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    try {
      if (selectedRoles.length === 0) {
        setError('Please select at least one role');
        return;
      }
      
      // Update user basic info
      await adminAPI.updateUser(selectedUser.userId, editForm);
      
      // Update user roles
      await adminAPI.assignUserRoles(selectedUser.userId, selectedRoles);
      
      setSuccessMessage(`User ${selectedUser.username} updated successfully with ${selectedRoles.length} role(s)`);
      setShowEditModal(false);
      fetchUsers();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Save error:', err);
      setError('Failed to update user: ' + (err.response?.data?.error || err.message));
    }
  };
  
  const handleRoleToggle = (roleId) => {
    setSelectedRoles(prev => {
      if (prev.includes(roleId)) {
        // Don't allow removing the last role
        if (prev.length === 1) {
          setError('User must have at least one role');
          setTimeout(() => setError(''), 3000);
          return prev;
        }
        return prev.filter(id => id !== roleId);
      } else {
        return [...prev, roleId];
      }
    });
  };

  const handleToggleStatus = async (user) => {
    try {
      if (user.isActive) {
        await adminAPI.deactivateUser(user.userId);
        setSuccessMessage(`User ${user.username} deactivated`);
      } else {
        await adminAPI.activateUser(user.userId);
        setSuccessMessage(`User ${user.username} activated`);
      }
      fetchUsers();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to change user status: ' + (err.response?.data?.error || err.message));
    }
  };

  const handlePasswordReset = (user) => {
    setSelectedUser(user);
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordModal(true);
  };

  const handleSavePassword = async () => {
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      await adminAPI.resetUserPassword(selectedUser.userId, newPassword);
      setSuccessMessage(`Password reset for ${selectedUser.username}`);
      setShowPasswordModal(false);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to reset password: ' + (err.response?.data?.error || err.message));
    }
  };

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="user-management">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">User Management</h3>
        <InputGroup className="input-group-300">
          <InputGroup.Text><FaSearch /></InputGroup.Text>
          <Form.Control
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </InputGroup>
      </div>

      {successMessage && (
        <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="text-center p-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading users...</p>
        </div>
      ) : (
        <>
          <div className="mb-3 text-muted">
            <small>Showing {filteredUsers.length} of {users.length} users</small>
          </div>

          <Table striped bordered hover responsive>
            <thead className="table-header-light">
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.userId}>
                  <td><strong>{user.username}</strong></td>
                  <td>{user.firstName} {user.lastName}</td>
                  <td>{user.email}</td>
                  <td>
                    {user.allRoles && user.allRoles.length > 0 ? (
                      <div className="d-flex flex-wrap gap-1">
                        {user.allRoles.map(role => (
                          <Badge 
                            key={role.roleId}
                            bg={
                              role.roleName === 'admin' ? 'danger' :
                              role.roleName === 'underwriter' ? 'primary' :
                              role.roleName === 'adjuster' ? 'info' :
                              role.roleName === 'siu' ? 'warning' :
                              'secondary'
                            }
                            className="me-1"
                          >
                            {role.displayName}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <Badge bg={
                        user.roleName === 'admin' ? 'danger' :
                        user.roleName === 'underwriter' ? 'primary' :
                        user.roleName === 'adjuster' ? 'info' :
                        user.roleName === 'siu' ? 'warning' :
                        'secondary'
                      }>
                        {user.roleDisplayName || user.roleName}
                      </Badge>
                    )}
                  </td>
                  <td>
                    {user.isActive ? (
                      <Badge bg="success">Active</Badge>
                    ) : (
                      <Badge bg="secondary">Inactive</Badge>
                    )}
                  </td>
                  <td>
                    {user.lastLoginDate ? (
                      <small>{new Date(user.lastLoginDate).toLocaleString()}</small>
                    ) : (
                      <small className="text-muted">Never</small>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleEdit(user)}
                        title="Edit User"
                      >
                        <FaEdit />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-warning"
                        onClick={() => handlePasswordReset(user)}
                        title="Reset Password"
                      >
                        <FaKey />
                      </Button>
                      <Button
                        size="sm"
                        variant={user.isActive ? 'outline-danger' : 'outline-success'}
                        onClick={() => handleToggleStatus(user)}
                        title={user.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {user.isActive ? <FaUserSlash /> : <FaUserCheck />}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {filteredUsers.length === 0 && (
            <div className="text-center p-5 text-muted">
              <p>No users found matching your search.</p>
            </div>
          )}
        </>
      )}

      {/* Edit User Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit User: {selectedUser?.username}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({...editForm, lastName: e.target.value})}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Roles (Select Multiple)</Form.Label>
              <Alert variant="info" className="mb-2">
                <small>
                  <strong>Note:</strong> Users can have multiple roles. 
                  Select all roles that apply. At least one role is required.
                </small>
              </Alert>
              
              <div className="border rounded p-3 scroll-container-250">
                {roles.map(role => (
                  <Form.Check
                    key={role.roleId}
                    type="checkbox"
                    id={`role-${role.roleId}`}
                    label={
                      <div className="d-flex align-items-center">
                        <strong>{role.displayName}</strong>
                        <Badge 
                          bg={
                            role.roleName === 'admin' ? 'danger' :
                            role.roleName === 'underwriter' ? 'primary' :
                            role.roleName === 'adjuster' ? 'info' :
                            role.roleName === 'siu' ? 'warning' :
                            'secondary'
                          }
                          className="ms-2"
                        >
                          {role.roleName}
                        </Badge>
                      </div>
                    }
                    checked={selectedRoles.includes(role.roleId)}
                    onChange={() => handleRoleToggle(role.roleId)}
                    className="mb-2"
                  />
                ))}
              </div>
              
              {selectedRoles.length > 0 && (
                <div className="mt-2">
                  <small className="text-muted">
                    Selected: {selectedRoles.length} role(s)
                  </small>
                </div>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveEdit} disabled={selectedRoles.length === 0}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Password Reset Modal */}
      <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Reset Password: {selectedUser?.username}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <Form.Text className="text-muted">
                Minimum 8 characters with uppercase, lowercase, number, and special character
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPasswordModal(false)}>
            Cancel
          </Button>
          <Button variant="warning" onClick={handleSavePassword}>
            Reset Password
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UserManagement;
