import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Alert, Spinner, Form, Badge } from 'react-bootstrap';
import { adminAPI } from '../../services/api';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const RolePermissionManagement = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [rolePermissions, setRolePermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rolesRes, permsRes] = await Promise.all([
        adminAPI.getRoles(),
        adminAPI.getAllPermissions()
      ]);
      
      setRoles(rolesRes.data.roles);
      setPermissions(permsRes.data.permissions);
      
      // Fetch permissions for each role
      const rolePermsMap = {};
      for (const role of rolesRes.data.roles) {
        const rolePermsRes = await adminAPI.getRolePermissions(role.roleId);
        rolePermsMap[role.roleId] = rolePermsRes.data.permissions.map(p => p.permissionId);
      }
      setRolePermissions(rolePermsMap);
      
      setError('');
    } catch (err) {
      setError('Failed to load data: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionToggle = async (roleId, permissionId, currentlyHas) => {
    try {
      if (currentlyHas) {
        await adminAPI.revokePermissionFromRole(roleId, permissionId);
        setSuccessMessage('Permission revoked');
      } else {
        await adminAPI.assignPermissionToRole(roleId, permissionId);
        setSuccessMessage('Permission granted');
      }
      
      // Update local state
      setRolePermissions(prev => ({
        ...prev,
        [roleId]: currentlyHas 
          ? prev[roleId].filter(id => id !== permissionId)
          : [...(prev[roleId] || []), permissionId]
      }));
      
      setTimeout(() => setSuccessMessage(''), 2000);
    } catch (err) {
      setError('Failed to update permission: ' + (err.response?.data?.error || err.message));
    }
  };

  const hasPermission = (roleId, permissionId) => {
    return rolePermissions[roleId]?.includes(permissionId) || false;
  };

  const getPermissionsByCategory = () => {
    const categories = {};
    permissions.forEach(perm => {
      const cat = perm.category || 'Other';
      if (!categories[cat]) {
        categories[cat] = [];
      }
      categories[cat].push(perm);
    });
    return categories;
  };

  const categorizedPermissions = getPermissionsByCategory();

  if (loading) {
    return (
      <div className="text-center p-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading roles and permissions...</p>
      </div>
    );
  }

  return (
    <div className="role-permission-management">
      <h3 className="mb-4">Role & Permission Management</h3>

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

      <div className="mb-4">
        <Card>
          <Card.Header className="bg-primary text-white">
            <h5 className="mb-0">Roles Overview</h5>
          </Card.Header>
          <Card.Body>
            <div className="d-flex flex-wrap gap-3">
              {roles.map(role => (
                <Card key={role.roleId} className="text-center card-w-180">
                  <Card.Body>
                    <h6>{role.displayName}</h6>
                    <Badge bg={role.isSystemRole ? 'warning' : 'info'}>
                      {role.isSystemRole ? 'System' : 'Custom'}
                    </Badge>
                    <div className="mt-2">
                      <small className="text-muted">
                        {rolePermissions[role.roleId]?.length || 0} permissions
                      </small>
                      <br />
                      <small className="text-muted">
                        {role.userCount} users
                      </small>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>

      <Card>
        <Card.Header className="bg-secondary text-white">
          <h5 className="mb-0">Permission Matrix</h5>
          <small>Click checkboxes to grant or revoke permissions for each role</small>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="overflow-x-auto">
            {Object.entries(categorizedPermissions).map(([category, perms]) => (
              <div key={category} className="mb-4">
                <div className="bg-light p-3">
                  <h6 className="mb-0 text-primary">
                    <strong>{category}</strong>
                  </h6>
                </div>
                <Table bordered hover className="mb-0">
                  <thead className="table-header-light">
                    <tr>
                      <th className="table-col-35">Permission</th>
                      {roles.map(role => (
                        <th key={role.roleId} className="text-center" style={{ width: `${65 / roles.length}%` }}>
                          {role.displayName}
                          <br />
                          <small className="text-muted">
                            ({rolePermissions[role.roleId]?.length || 0})
                          </small>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {perms.map(perm => (
                      <tr key={perm.permissionId}>
                        <td>
                          <strong>{perm.displayName}</strong>
                          <br />
                          <small className="text-muted">{perm.description}</small>
                          <br />
                          <Badge bg="secondary" className="mt-1 badge-sm">
                            {perm.permissionName}
                          </Badge>
                        </td>
                        {roles.map(role => {
                          const hasAccess = hasPermission(role.roleId, perm.permissionId);
                          return (
                            <td key={role.roleId} className="text-center align-middle">
                              <Form.Check
                                type="checkbox"
                                checked={hasAccess}
                                onChange={() => handlePermissionToggle(role.roleId, perm.permissionId, hasAccess)}
                                disabled={role.isSystemRole && role.roleName === 'admin'}
                                className="d-flex justify-content-center checkbox-lg"
                              />
                              {hasAccess ? (
                                <FaCheckCircle className="text-success" />
                              ) : (
                                <FaTimesCircle className="text-muted icon-opacity-30" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>

      <div className="mt-3">
        <Alert variant="info">
          <small>
            <strong>Note:</strong> System roles (like Admin) may have restricted permission changes.
            Changes take effect immediately for all users with the respective role.
          </small>
        </Alert>
      </div>
    </div>
  );
};

export default RolePermissionManagement;
