# API Documentation

## AI-Powered Customer Complaint Management System

### Base URL
`http://localhost:8000/api`

### Authentication

#### POST /auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "username": "admin"
}
```

### Complaints

#### GET /complaints
Get paginated list of complaints.

**Query Parameters:**
- `page` (int, default: 1)
- `page_size` (int, default: 10, max: 100)
- `search` (string, optional)
- `status` (string, optional)
- `category` (string, optional)
- `severity` (string, optional)
- `sort_by` (string, default: "created_at")
- `sort_order` (string, default: "desc")

#### GET /complaint/{id}
Get a single complaint by ID.

#### POST /complaint
Create a new complaint manually.

#### PUT /complaint/{id}
Update an existing complaint.

#### DELETE /complaint/{id}
Delete a complaint.

### File Upload & AI Processing

#### POST /upload
Upload a complaint file (PDF, Image, TXT).

**Request:** Multipart form-data with `file` field.

#### POST /extract
Upload file and process through complete AI workflow.

**Request:** Multipart form-data with `file` field.

**Response:** Returns complete complaint with AI-extracted data.

### AI Endpoints

#### POST /summary
Generate AI summary for complaint text.

**Request Body:** `text` (form field)

#### POST /risk
Assess risk for complaint text.

**Request Body:** `text` (form field)

#### POST /duplicate
Check for duplicate complaints.

**Request Body:** `text` (form field)

#### POST /capa
Get CAPA recommendations.

**Request Body:** `text` (form field)

### Dashboard

#### GET /dashboard/stats
Get dashboard statistics.

**Response:**
```json
{
  "total_complaints": 150,
  "open_complaints": 45,
  "high_risk_complaints": 12,
  "closed_complaints": 78,
  "category_distribution": {
    "Quality": 60,
    "Safety": 20,
    "Packaging": 30,
    "Labeling": 15,
    "Contamination": 10,
    "Efficacy": 8,
    "Adverse Reaction": 5,
    "Other": 2
  },
  "monthly_complaints": {
    "2024-01-01": 12,
    "2024-02-01": 15,
    "2024-03-01": 10
  },
  "status_distribution": {
    "Open": 30,
    "In Review": 15,
    "Investigating": 20,
    "CAPA Initiated": 7,
    "Closed": 78
  }
}
```

### Swagger Documentation
- Swagger UI: `http://localhost:8000/api/docs`
- ReDoc: `http://localhost:8000/api/redoc`
