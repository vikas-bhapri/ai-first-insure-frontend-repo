# AI-First Insurance - Frontend

Modern React-based frontend with AI agent integration for intelligent insurance workflows.

> 📚 **[Complete Documentation](../documentation/README.md)** - See full technical documentation

## 🚀 Key Features

### AI-Powered Experiences
- **Quote Agent Chat** - Conversational AI for quote generation
  - Natural language interaction
  - Automated data collection
  - Real-time premium calculation
  - Context-aware conversation flow
- **Fraud Detection** - AI-powered claim analysis
  - Automatic fraud score calculation
  - Risk indicator visualization
  - SIU workflow integration

### Customer Portal
- **Get Quote** - AI-assisted quote submission
- **View Quotes** - Interactive dashboard with quote management
- **Buy Policy** - Seamless policy purchase workflow
- **File Claim** - FNOL with document upload
- **Track Claims** - Real-time claim status tracking

### Role-Based Dashboards
- **Customer Dashboard** - Quote and claim management
- **Underwriter Dashboard** - Quote approval, policy creation
- **Adjuster Dashboard** - Claims processing and settlement
- **SIU Dashboard** - Fraud investigation workflow
- **Admin Dashboard** - User management, audit logs

### Technical Features
- **JWT Authentication** - Secure token-based auth with refresh
- **RBAC** - 40 granular permissions across 5 roles
- **Real-time Updates** - Automatic data refresh
- **Document Upload** - Azure Blob Storage integration
- **Responsive Design** - Bootstrap 5 with custom EY theme
- **Error Handling** - Comprehensive error boundaries

## 🛠️ Technology Stack

- **React 18.2.0** - Modern UI framework with hooks
- **React Router 6.20.0** - Client-side routing
- **React Bootstrap 2.9.1** - UI component library
- **Bootstrap 5.3.2** - CSS framework
- **Axios 1.6.2** - HTTP client with interceptors
- **Bootstrap Icons 1.11.1** - Icon library

## 📋 Prerequisites

- Node.js 16+ and npm
- Backend API running (see backend repository)

## 🔧 Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Update .env with your backend API URL
REACT_APP_API_URL=http://localhost:5001/api
```

## 🚀 Running the Application

```bash
# Development mode
npm start

# Production build
npm run build
```

The application will run on `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── LoginForm.jsx
│   │   ├── customer/
│   │   │   ├── GetQuote.jsx
│   │   │   ├── FileClaimForm.jsx
│   │   │   └── ViewClaims.jsx
│   │   ├── underwriter/
│   │   │   ├── ReviewQuotes.jsx
│   │   │   └── CreatePolicy.jsx
│   │   ├── adjuster/
│   │   │   └── ReviewClaims.jsx
│   │   ├── siu/
│   │   │   └── FraudInvestigation.jsx
│   │   ├── admin/
│   │   │   ├── UserManagement.jsx
│   │   │   ├── AuditLogViewer.jsx
│   │   │   └── PowerBIReporting.jsx
│   │   ├── dashboards/
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── UnderwriterDashboard.jsx
│   │   │   ├── AdjusterDashboard.jsx
│   │   │   ├── SIUDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── common/
│   │   │   └── PrivateRoute.jsx
│   │   └── ChatAgent.jsx          # AI Agent chat interface
│   ├── services/
│   │   ├── api.js                 # Main API client
│   │   └── agentService.js        # Agent-specific API calls
│   ├── assets/
│   │   ├── fonts/                 # EY Interstate fonts
│   │   ├── images/
│   │   └── styles/
│   │       ├── ey-theme.css       # EY branding
│   │       ├── custom-theme.css   # Custom styles
│   │       └── app-components.css # Component styles
│   ├── App.js
│   └── index.js
├── public/
│   └── index.html
├── package.json
└── README.md
```

## 🔐 Authentication

The app uses JWT tokens stored in localStorage:
- `access_token` - JWT token
- `user_role` - User role (customer, underwriter, adjuster, siu)
- `user_info` - User information JSON

## 🎨 Key Components

### CustomerDashboard
- **Enhanced Grid Layout**:
  - Top action buttons (View Details, Pay Now, Delete)
  - Smart button enablement based on quote status and selection
  - In-row selection with visual feedback:
    - Radio button indicator in first column
    - Purple checkmark (✓) when selected
    - Highlighted background (rgba(99,102,241,0.15))
    - 4px purple left border on selected row
    - Smooth transition animations
- **Quote Actions**:
  - View Details: Opens modal with full quote information
  - Pay Now: Enabled only for "Quoted" status, opens payment modal
  - Delete: Disabled for Quoted/Bound/Approved quotes, shows confirmation modal
- **Real-time Statistics**:
  - Quote Requests count
  - Open Claims count
  - Total Coverage value
- **Payment Modal**:
  - Quote summary display
  - Amount confirmation
  - Secure payment processing
  - Success/error handling
- **Delete Confirmation**: Modal with quote details before deletion
- **Auto-refresh**: Manual refresh button with loading state

### GetQuote
- **Dynamic Multi-Step Form**:
  - Line of Business selection (Auto, Health, Property, Life, Business)
  - Coverage Type dropdown (dynamic options based on LOB)
  - Personal information fields
  - Address details
  - Policy information
- **Insurance-Specific Fields**:
  - **Auto Insurance**: VIN, Make, Model, Year, License Plate, Driver's License Number, Annual Mileage
  - **Health Insurance**: Height, Weight, Tobacco Use, Pre-existing Conditions, Medical History, Preferred Providers
  - **Out-of-Scope**: Property, Life, Business (warning messages displayed)
- **AI-Powered Identity Extraction**:
  - Global document support: Passport, Driver's License, Aadhar Card, National ID
  - Image upload and preview
  - GPT-4 Vision extraction
  - Auto-population of: Name, DOB, Gender, Address fields
- **Document Management**:
  - File upload with drag & drop
  - Azure Blob Storage integration
  - File type validation
- **Smart Navigation**: Auto-redirect to dashboard after successful submission
- **Validation**: Required fields, format checking, error messaging

### LoginForm
- JWT-based authentication
- Role-based redirection

## 🌐 API Integration

All API calls are centralized in `src/services/api.js`:

```javascript
// Example usage
import { customerAPI } from './services/api';

// Get quotes
const response = await customerAPI.getQuotes();

// Submit quote
await customerAPI.submitQuote(formData);

// Extract Aadhar
await customerAPI.extractAadhar(imageBase64);
```

## 🎨 Theming

The app uses EY branding:
- **Yellow**: `#FFE600` - Primary actions
- **Purple**: `#6366F1` - Highlights
- **Dark**: `#2E2E38` - Text
- **Interstate Font** - EY's corporate typeface

## 📦 Build & Deploy

```bash
# Create production build
npm run build

# The build folder contains optimized static files
# Deploy to any static hosting service
```

## 🔗 Related Repositories

- **Backend**: [ai-first-insure-backend-repo](https://github.com/IN010M51000_EYGS/ai-first-insure-backend-repo)

## 📄 License

EY Internal Use Only
