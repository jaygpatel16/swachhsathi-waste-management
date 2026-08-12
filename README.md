# SwachhSathi – Municipal Solid Waste & Circular Economy Management Platform

> **AI-powered Municipal Waste Management for Gujarat's Smart Cities**
> Built with IBM Granite LLM, IBM watsonx.ai, React, Node.js

---

## 🏗️ Architecture Overview

```
Citizens / Officers / Workers
        │
   React Frontend (Port 3000)
        │
   Express REST API (Port 5000)
        │
   Agent Orchestration Layer
   ┌────┴────────────────────────────┐
   │ 1. Grievance Intake Agent       │
   │ 2. Municipal Routing Agent      │
   │ 3. Route Optimization Agent     │
   │ 4. Segregation Compliance Agent │
   │ 5. Ward Analytics Agent         │
   └────┬────────────────────────────┘
        │
   IBM Granite LLM (watsonx.ai)
        │
   In-Memory Data Store
   (MongoDB-ready for production)
```

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **5 Specialized AI Agents** | Grievance Intake, Routing, Route Optimization, Segregation, Analytics |
| 🗣️ **Multilingual Chatbot** | English, Hindi, Gujarati via IBM Granite |
| 📋 **Grievance Workflow** | AI classification → auto-routing → SLA tracking → resolution |
| 🗺️ **Route Optimization** | Dynamic route planning based on missed collections & complaints |
| ♻️ **Segregation Tracking** | Ward-level compliance + personalized AI nudges |
| 📊 **Officer Dashboard** | Ward analytics with AI-generated insights |
| 🔄 **Circular Economy** | Waste diversion tracking, recycling & composting metrics |
| 🔐 **Role-based Access** | Citizen, Worker, Officer, Admin roles |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 9+

### 1. Clone / Download
```bash
cd waste-management-platform
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your IBM credentials (optional – demo mode works without them)
npm install
npm start
```
Backend runs on **http://localhost:5000**

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm start
```
Frontend runs on **http://localhost:3000**

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Citizen (Ward 3) | meena@example.com | citizen123 |
| Citizen (Ward 5) | fatima@example.com | citizen123 |
| Municipal Officer | officer@amcgov.in | officer123 |
| Admin | admin@amcgov.in | admin123 |
| Collection Worker | worker@amcgov.in | worker123 |

---

## 🤖 IBM Granite Integration

The platform uses **IBM Granite** (`ibm/granite-13b-chat-v2`) via IBM watsonx.ai for:

1. **Grievance Classification** – Categorize complaints, detect priority, extract location
2. **Ward Insights Generation** – Actionable analytics summaries for officers  
3. **Citizen Nudges** – Personalized multilingual segregation reminders
4. **Route Optimization** – Intelligent collection sequence reasoning
5. **Waste Q&A Chatbot** – Answer citizen questions in 3 languages
6. **Grievance Summarization** – Officer situation reports

### Configuring IBM watsonx.ai (Optional)

Without credentials, the platform runs in **demo mode** with intelligent mock responses.

To enable real IBM Granite:

```env
IBM_WATSON_API_KEY=your-ibm-watsonx-api-key
IBM_WATSON_URL=https://us-south.ml.cloud.ibm.com
IBM_WATSON_PROJECT_ID=your-project-id
IBM_GRANITE_MODEL_ID=ibm/granite-13b-chat-v2
```

Get credentials at: https://cloud.ibm.com/catalog/services/watson-machine-learning

---

## 📐 Data Model

```
Ward ←────── Collection ──────→ Vehicle
  ↑               ↑
  │           Grievance ←──── Citizen
  │               │
  │         SegregationRecord
  │               │
  └── WardAnalytics (computed)
```

---

## 🔄 Agent Workflow (End-to-End Example)

```
Citizen: "Garbage has not been collected for 3 days"
         ↓
[1] GrievanceIntakeAgent
    - IBM Granite classifies: missed_collection, priority: high
    - Creates structured grievance GR-XXXXXX
         ↓
[2] MunicipalRoutingAgent
    - Routes to Collection Operations (D03)
    - Sets SLA: 8 hours
    - Notifies department
         ↓
[3] RouteOptimizationAgent
    - Flags location as priority stop
    - Re-calculates vehicle route
    - Updates route recommendation
         ↓
[5] WardAnalyticsAgent
    - Records grievance in ward stats
    - Updates complaintCount
    - Re-generates ward insights
         ↓
Officer sees updated dashboard
Citizen can track complaint in real-time
```

---

## 🌐 IBM Cloud Deployment

### Using IBM Cloud Code Engine (Recommended)

```bash
# Login to IBM Cloud
ibmcloud login

# Build and push images
ibmcloud ce project create --name swachhsathi
ibmcloud ce application create \
  --name swachhsathi-backend \
  --image us.icr.io/your-namespace/waste-backend:latest \
  --port 5000

ibmcloud ce application create \
  --name swachhsathi-frontend \
  --image us.icr.io/your-namespace/waste-frontend:latest \
  --port 3000
```

### Environment Variables for Production
```env
NODE_ENV=production
JWT_SECRET=<strong-random-secret>
IBM_WATSON_API_KEY=<your-key>
IBM_WATSON_PROJECT_ID=<your-project-id>
IBM_WATSON_URL=https://us-south.ml.cloud.ibm.com
FRONTEND_URL=https://your-frontend-domain.com
```

### IBM Cloud Services Used
| Service | Purpose |
|---------|---------|
| **IBM watsonx.ai** | IBM Granite LLM inference |
| **IBM Code Engine** | Serverless container hosting |
| **IBM Cloudant / DB2** | Production database (replaces in-memory) |
| **IBM App ID** | Authentication & user management |
| **IBM Cloud Object Storage** | Complaint image uploads |
| **IBM Monitoring** | Application performance |

---

## 📁 Project Structure

```
waste-management-platform/
├── backend/
│   ├── src/
│   │   ├── agents/
│   │   │   ├── agentOrchestrator.js   # All 5 AI agents
│   │   │   └── graniteService.js      # IBM Granite LLM integration
│   │   ├── data/
│   │   │   └── sampleData.js          # Demo data (Gujarat wards, vehicles, etc.)
│   │   ├── middleware/
│   │   │   └── auth.js                # JWT authentication
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── grievances.js
│   │   │   ├── analytics.js
│   │   │   ├── routes.js
│   │   │   ├── segregation.js
│   │   │   └── chat.js
│   │   └── server.js                  # Express app entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── components/
│   │   │   ├── Sidebar.js
│   │   │   └── Common.js
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── CitizenHome.js         # Citizen dashboard
│   │   │   ├── ReportComplaint.js     # AI-powered complaint filing
│   │   │   ├── MyComplaints.js
│   │   │   ├── ComplaintDetail.js
│   │   │   ├── ChatAssistant.js       # IBM Granite chatbot
│   │   │   ├── SegregationGuide.js
│   │   │   ├── OfficerDashboard.js    # Officer analytics
│   │   │   ├── GrievanceManagement.js
│   │   │   ├── WardPerformance.js
│   │   │   ├── RouteOptimization.js   # Route Optimization Agent UI
│   │   │   ├── CircularEconomy.js
│   │   │   └── WorkerDashboard.js
│   │   ├── api.js                     # Axios + JWT interceptor
│   │   ├── App.js                     # Router + role-based layout
│   │   └── index.css                  # Global styles
│   └── package.json
│
└── README.md
```

---

## 🧪 Testing the Demo

### Citizen Workflow
1. Login as `meena@example.com` (citizen, Ward 3 – poor compliance)
2. Go to **Report Problem** → type a complaint or select from categories
3. AI analyzes and classifies the complaint
4. Submit → complaint is routed to the correct department
5. Track via **My Complaints**
6. Chat with **AI Waste Assistant** – ask waste questions in Gujarati or Hindi

### Officer Workflow  
1. Login as `officer@amcgov.in`
2. **Overview Dashboard** – see AI-generated insights and fleet status
3. **Ward Performance** – compare wards, see AI recommendations
4. **Grievance Management** – review and update complaint statuses
5. **Route Optimization** – click "🤖 Optimize" on any vehicle for AI route
6. **Circular Economy** – view recycling metrics and landfill diversion

---

## ⚠️ Demo vs Production Notes

| Feature | Demo Mode | Production |
|---------|-----------|------------|
| IBM Granite | Mock responses | Real API calls |
| Database | In-memory (resets on restart) | MongoDB/DB2 |
| Authentication | Simple JWT | IBM App ID |
| File uploads | Not enabled | IBM COS |
| Real GPS | Mocked coordinates | IoT/GPS integration |
| Push notifications | Not enabled | IBM Push Notifications |

---

## 📝 License

MIT License – Built for IBM Hackathon 2025

**Team:** AI-powered Municipal Solutions for Gujarat Smart Cities
