import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { 
  FaUserCircle, 
  FaFileInvoiceDollar, 
  FaClipboardCheck, 
  FaShieldAlt, 
  FaUserShield,
  FaHome
} from 'react-icons/fa';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = localStorage.getItem('role');

  // Define tiles for each role
  const tiles = [
    {
      id: 'customer',
      title: 'Customer Portal',
      description: 'Request insurance quotes, submit new claims, view active policies, update personal information, and track claim status',
      icon: FaUserCircle,
      color: '#4A90E2',
      path: '/customer',
      roles: ['customer', 'admin']
    },
    {
      id: 'underwriter',
      title: 'Underwriting',
      description: 'Review and approve insurance quotes, assess risk profiles, set premium rates, issue new policies, and manage underwriting workflows',
      icon: FaFileInvoiceDollar,
      color: '#7B68EE',
      path: '/underwriter',
      roles: ['underwriter', 'admin']
    },
    {
      id: 'adjuster',
      title: 'Claims Adjuster',
      description: 'Process and review submitted claims, assess damage reports, calculate settlements, approve or deny claims, and communicate with claimants',
      icon: FaClipboardCheck,
      color: '#FF6B6B',
      path: '/adjuster',
      roles: ['adjuster', 'admin']
    },
    {
      id: 'siu',
      title: 'Special Investigations',
      description: 'Investigate suspicious claims for potential fraud, analyze claim patterns, conduct fraud risk assessments, and provide investigation recommendations',
      icon: FaShieldAlt,
      color: '#F39C12',
      path: '/siu',
      roles: ['siu', 'admin']
    },
    {
      id: 'admin',
      title: 'Administration',
      description: 'Manage user accounts and roles, configure system permissions, monitor user activity, view audit logs, and oversee system-wide operations',
      icon: FaUserShield,
      color: '#2ECC71',
      path: '/admin',
      roles: ['admin']
    }
  ];

  // Filter tiles based on user role
  const availableTiles = tiles.filter(tile => tile.roles.includes(role));

  // Generate dynamic subtitle based on available portals
  const getSubtitle = () => {
    if (role === 'admin') {
      return 'You have full administrative access to all portals and system settings';
    } else if (availableTiles.length > 1) {
      return `You have access to ${availableTiles.length} portals based on your assigned roles`;
    } else if (availableTiles.length === 1) {
      return `You have access to the ${availableTiles[0].title}`;
    }
    return 'No portals available';
  };

  const handleTileClick = (path) => {
    navigate(path);
  };

  return (
    <div className="home-page">
      <Container fluid className="py-1 px-3">
        <div className="text-center mb-2 mt-n2">
          <FaHome size={28} className="mb-1 text-primary-custom" />
          <h1 className="h3 mb-1 fw-bold text-white">Welcome to AI-First-Insure</h1>
          <p className="mb-0 text-white-custom">
            Hello, <strong>{user.firstName} {user.lastName}</strong> ({role})
          </p>
          <p className="mb-0 text-white-muted">{getSubtitle()}</p>
        </div>

        <Row className="justify-content-center">
          {availableTiles.length === 0 ? (
            <Col md={6} className="text-center">
              <Card className="p-4">
                <Card.Body>
                  <p className="text-muted">No portals available for your role.</p>
                  <p className="text-muted">Please contact your administrator.</p>
                </Card.Body>
              </Card>
            </Col>
          ) : (
            availableTiles.map(tile => {
              const IconComponent = tile.icon;
              console.log('Rendering tile:', tile.title, 'Description:', tile.description); // DEBUG
              return (
                <Col key={tile.id} xs={12} sm={6} md={6} lg={4} xl={3} className="mb-2 px-2">
                  <Card 
                    className="tile-card shadow-sm"
                    onClick={() => handleTileClick(tile.path)}
                  >
                    <Card.Body className="d-flex flex-column align-items-center text-center p-2">
                      <div className="tile-icon mb-1">
                        <IconComponent size={26} style={{ color: tile.color }} />
                      </div>
                      <Card.Title className="h6 mb-1 tile-title">{tile.title}</Card.Title>
                      <Card.Text className="tile-description">
                        {tile.description}
                      </Card.Text>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })
          )}
        </Row>

        {/* Quick Stats Section - Removed to save space */}
      </Container>
    </div>
  );
};

export default HomePage;

