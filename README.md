# CSV to Database Loader

A modern, responsive full-stack web application designed to allow users to upload CSV files, dynamically generate database tables based on CSV headers, and interactively visualize the data.

## Features
- **Authentication**: JWT-based role authentication (Admin/User).
- **CSV Upload**: Drag & Drop interface with progress indicators.
- **Dynamic Ingestion**: Automatically detects column data types and creates tables on-the-fly.
- **Data Viewer**: Search, paginate, and filter through millions of records efficiently.
- **Data Visualization**: Interactive Recharts (Bar, Line, Pie) mapped to dynamically discovered columns.
- **Modern UI**: Dark/Light mode, soft shadows, responsive sidebar navigation.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, React Router, Recharts, Axios.
- **Backend**: Node.js, Express, MySQL (mysql2), JSON Web Tokens (JWT), Multer.

## Setup Instructions

### 1. Database Configuration
1. Ensure you have **MySQL** installed and running on `127.0.0.1:3306`.
2. Default credentials are `root` with no password. If your local DB has different credentials, update `backend/.env`.

### 2. Backend Setup
```bash
cd backend
npm install
node server.js
```
*Note: The backend will automatically create the `csv_loader_db` database and necessary metadata tables on the first run.*

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```

### 4. Testing the App
1. Open up your browser to `http://localhost:5173/`.
2. **Register a new account** to access the dashboard.
3. Use the included `sample.csv` in the root directory to test the upload and visualization features.
