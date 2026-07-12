<div align="center">

# 🌐 AssetFlow

### Enterprise Asset & Resource Management System (EAM)

[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Material-UI](https://img.shields.io/badge/Material--UI-0081CB?style=for-the-badge&logo=material-ui&logoColor=white)](https://mui.com/)
[![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)](https://jwt.io/)

---
**AssetFlow** is a modern, enterprise-grade asset lifecycle and resource scheduling system designed for corporate environments. It features ERP-style Role-Based Access Control (RBAC), department-bounded resource scoping, active physical audit configurations, ticket-based hardware maintenance tracking, and real-time dashboard analytics.
</div>

---

## ✨ System Features

### 🏢 1. ERP-Grade Role-Based Access Control (RBAC)
The application enforces complete security boundaries both on the client routes and the Mongoose query level across four distinct enterprise roles:
*   👑 **System Administrator**: Full directory setup, department management, promotions/demotions, and physical compliance audit configurations.
*   💼 **Asset Manager**: Oversees organization-wide inventory, registers items, processes check-outs/check-ins, and manages technician service-desk requests.
*   👥 **Department Head**: Manages department boundary allocations, requests internal asset transfers, books resources, and tracks department-level analytics.
*   👤 **Employee**: Checks self-allocated hardware profiles, raises repair requests, and reserves shared corporate conference rooms.

### 🛡️ 2. Dynamic Departmental Security
*   **Encapsulation**: Department Heads and Employees only query and interact with assets and requests belonging to their respective departments.
*   **Security Middleware**: Backend queries are run through dynamic ownership validation filters checking JWT identity constraints (`User ID`, `Role`, `Department ID`).

### 📦 3. Asset Registry & Lifecycle Management
*   Complete registry tracking cost, location, serial codes, customized category fields (RAM, Storage, OS, IMEI), and condition logs.
*   Asset check-out (allocation) and check-in (returns) with active history and checkout notes.

### 🔄 4. Internal Transfer Hub
*   Request-driven transfers between employees and departments.
*   Dual-level authorization check gates allowing Department Heads to approve in-department changes and Asset Managers to resolve company-wide requests.

### 🛠️ 5. IT Service Desk & Maintenance
*   Workflow tracking from ticket creation $\rightarrow$ Technician Assignment $\rightarrow$ Resolution.
*   Separates estimated vs. actual repair budgets to feed cost-accounting graphs.

### 📅 6. Resource & Room Scheduling
*   Reservation calendar with start/end time slot blockings for bookable assets (meeting rooms, projectors, hardware test-kits).
*   Automatic double-booking conflicts validator.

---

## 📊 Matrix of Role Permissions

| Action / Capability | 👑 Admin | 💼 Asset Manager | 👥 Dept Head | 👤 Employee |
| :--- | :---: | :---: | :---: | :---: |
| **Manage Departments / Directory** | ✅ | ❌ | ❌ | ❌ |
| **Configure Audit Cycles** | ✅ | ❌ | ❌ | ❌ |
| **Register / Edit / Retire Assets** | ❌ | ✅ | ❌ | ❌ |
| **Allocate / Check-in Assets** | ❌ | ✅ | ❌ | ❌ |
| **Approve Transfers (Scope)** | ❌ | ✅ (All) | ✅ (Dept Only) | ❌ |
| **Manage Maintenance Tickets** | ❌ | ✅ | ❌ | ❌ |
| **View Analytics & Reports** | ✅ (All) | ✅ (All) | ✅ (Dept Only) | ❌ |
| **Raise Maintenance Tickets** | ❌ | ❌ | ✅ | ✅ |
| **Create Resource Bookings** | ❌ | ❌ | ✅ | ✅ |

---

## 🛠️ Technology Stack

*   **Frontend**: React.js, Material-UI (MUI v5), Recharts (visualization), Framer Motion (micro-animations), React Icons, Axios.
*   **Backend**: Node.js, Express.js, JSON Web Tokens (JWT), Mongoose ODM, Winston & Morgan.
*   **Database**: MongoDB (Local Instance / Atlas Cluster).

---

## 🚀 Quick Start Guide

### 📋 Prerequisites
*   **Node.js** (v16.x or higher)
*   **MongoDB** (running locally on standard port `27017` or configured Atlas URI)

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/ChaitanyDalvi06/AssetFlow-Enterprise-Asset-Resource-Management-System.git
cd AssetFlow-Enterprise-Asset-Resource-Management-System
```

### 2️⃣ Configure Environment variables
Create a `.env` file inside the `backend` folder:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/AssetFlowDB
JWT_SECRET=supersecretjwtkeyforassetflowenterprise123
NODE_ENV=development
```

### 3️⃣ Install Dependencies & Seed Database
Install npm dependencies for both backend and frontend, then seed standard corporate directory datasets:
```bash
# Install backend packages
cd backend
npm install

# Run database seeder
node runSeeder.js

# Return to root and install frontend packages
cd ../frontend
npm install
```

### 4️⃣ Launch the Application
Run both servers locally:
```bash
# Start backend API server (runs on http://localhost:5000)
cd backend
npm run dev

# Start frontend application (runs on http://localhost:3000)
cd ../frontend
npm start
```

---

## 🧪 Quick Switch Test Credentials

For rapid verification of system capabilities, use the **Quick Switch** panel at the bottom of the sidebar navigation to toggle profiles instantly:

*   🔑 **System Administrator**: `admin@assetflow.com` / `password123`
*   🔑 **Asset Manager**: `manager@assetflow.com` / `password123`
*   🔑 **Department Head**: `head@assetflow.com` / `password123`
*   🔑 **Employee**: `employee@assetflow.com` / `password123`
