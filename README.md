# AI-First Insurance - Frontend

Modern, AI-powered insurance platform frontend built with React and EY branding.

## 🚀 Features

- **Customer Dashboard** - View and manage quote requests with interactive grid
- **Quote Management** - Submit new quotes with comprehensive form
- **AI-Powered Aadhar Extraction** - Upload Aadhar card and auto-fill personal details using GPT-4 Vision
- **Document Upload** - Azure Blob Storage integration for supporting documents
- **Real-time Updates** - Automatic navigation and data refresh
- **Role-Based Access** - Customer, Underwriter, Adjuster, and SIU roles
- **EY-Themed UI** - Professional branding with custom fonts and colors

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
- Displays quote requests in a grid
- Real-time statistics (Quote count, etc.)
- Modal for viewing quote details
- Refresh functionality

### GetQuote
- Multi-step quote submission form
- AI-powered Aadhar card extraction
- Document upload with drag & drop
- Auto-navigation after submission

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
