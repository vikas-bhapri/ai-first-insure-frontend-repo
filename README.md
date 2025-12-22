# AI-First Insurance - Frontend

Modern, AI-powered insurance platform frontend built with React and EY branding.

## 🚀 Features

- **Customer Dashboard** - Enhanced interactive grid with action controls
  - **Top Action Buttons** - View Details, Pay Now, Delete positioned above grid
  - **In-Row Selection** - Visual indicators (radio button, checkmark, highlighted border)
  - **Quote Management** - View, pay, and delete quotes with smart button enablement
  - **Real-time Statistics** - Quote count, claims, coverage widgets
- **Quote Submission** - Comprehensive multi-field form
  - **Dynamic Fields** - Auto/Health insurance-specific fields based on Line of Business
  - **Coverage Type Dropdown** - Dynamic options based on selected LOB
  - **Auto Insurance Fields**: VIN, Make, Model, Year, License Plate, Driver's License, Mileage
  - **Health Insurance Fields**: Height, Weight, Tobacco Use, Conditions, Medical History
  - **Out-of-Scope Warnings** - Property/Life/Business insurance alerts
- **Payment Processing** - Secure payment workflow
  - **Payment Modal** - Quote summary with amount confirmation
  - **Automatic Policy Generation** - Unique policy number creation
  - **Status Updates** - Quote transitions from "Quoted" to "Bound"
- **AI-Powered Document Extraction** - Global identity document support
  - Upload Passport, Driver's License, Aadhar, National ID
  - Auto-fill personal details using GPT-4 Vision
  - Base64 image encoding and processing
- **Document Upload** - Azure Blob Storage integration for supporting documents
- **Real-time Updates** - Automatic navigation and data refresh after actions
- **Role-Based Access** - Customer, Underwriter, Adjuster, and SIU roles
- **EY-Themed UI** - Professional branding with custom fonts and purple/yellow colors
- **Full-Width Layout** - Optimized 5px padding for modern web design

## 🛠️ Technologies

- **React 18.2** - Modern UI framework
- **React Router 6** - Client-side routing
- **React Bootstrap** - UI components
- **Axios** - HTTP client
- **JWT Authentication** - Secure token-based auth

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
src/
├── components/
│   ├── auth/
│   │   └── LoginForm.jsx
│   ├── customer/
│   │   └── GetQuote.jsx
│   └── dashboards/
│       ├── CustomerDashboard.jsx
│       ├── UnderwriterDashboard.jsx
│       ├── AdjusterDashboard.jsx
│       └── SIUDashboard.jsx
├── services/
│   └── api.js                    # API client
├── assets/
│   ├── fonts/                    # EY Interstate fonts
│   ├── images/
│   └── styles/                   # EY theme CSS
├── App.js
└── index.js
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
