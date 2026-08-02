# AI-Powered Customer Complaint Management System

A production-quality AI-powered complaint management system for the pharmaceutical manufacturing industry. Built with FastAPI, React 19, LangGraph, and Groq AI.

## Features

- **AI-Powered Processing**: Automatic complaint extraction, summarization, risk assessment, and CAPA recommendations
- **Multi-Format Upload**: Support for PDF, Image (OCR), and Email text complaints
- **LangGraph Workflow**: End-to-end AI workflow with 7 processing nodes
- **Comprehensive Dashboard**: Real-time analytics with charts and statistics
- **Duplicate Detection**: AI-powered duplicate complaint identification
- **Completeness Checking**: Automatic validation of complaint data completeness
- **Professional UI**: Modern pharmaceutical QMS dashboard with white/blue theme

## Tech Stack

### Frontend
- React 19
- Redux Toolkit
- React Router
- Axios
- Tailwind CSS
- Recharts
- Google Inter Font

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy
- PostgreSQL
- Alembic
- Pydantic

### AI/ML
- LangGraph
- LangChain
- Groq API (gemma2-9b-it)
- Structured JSON Responses

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── ai/          # AI services and LLM configuration
│   │   ├── graph/       # LangGraph workflow
│   │   ├── models/      # SQLAlchemy database models
│   │   ├── prompts/     # AI prompt templates
│   │   ├── routes/      # FastAPI route handlers
│   │   ├── schemas/     # Pydantic validation schemas
│   │   ├── services/    # Business logic services
│   │   └── utils/       # Utility functions
│   ├── alembic/         # Database migrations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/         # Redux store configuration
│   │   ├── components/  # Reusable UI components
│   │   ├── features/    # Redux slices
│   │   ├── hooks/       # Custom React hooks
│   │   ├── layouts/     # Layout components
│   │   ├── pages/       # Page components
│   │   └── utils/       # Frontend utilities
│   └── package.json
├── docs/                # Documentation
├── uploads/             # Uploaded files
├── docker-compose.yml
├── Dockerfile
└── .env.example
```

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 20 LTS
- PostgreSQL 15+
- Groq API Key

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd AI-Powered-Customer-Complaint-Management-System
```

2. **Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env with your database credentials and GROQ_API_KEY
```

4. **Database Setup**
```bash
# Create PostgreSQL database
createdb complaint_db

# Run migrations
alembic upgrade head
```

5. **Frontend Setup**
```bash
cd frontend
npm install
```

6. **Start Development Servers**
```bash
# Terminal 1: Backend
cd backend
uvicorn app.main:app --reload --port 8000

# Terminal 2: Frontend
cd frontend
npm start
```

### Docker Deployment

```bash
docker-compose up --build
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User authentication |
| GET | /api/complaints | List complaints (paginated) |
| GET | /api/complaint/{id} | Get complaint details |
| POST | /api/complaint | Create complaint |
| PUT | /api/complaint/{id} | Update complaint |
| DELETE | /api/complaint/{id} | Delete complaint |
| POST | /api/upload | Upload file |
| POST | /api/extract | Upload & AI process |
| POST | /api/summary | Generate AI summary |
| POST | /api/risk | Assess risk |
| POST | /api/duplicate | Check duplicates |
| POST | /api/capa | Recommend CAPA |
| GET | /api/dashboard/stats | Dashboard statistics |

## AI Workflow

1. **Document Upload** → File validation and storage
2. **Extract Text** → OCR/PDF text extraction
3. **Complaint Extraction** → AI extracts structured data
4. **Summary Generation** → AI generates complaint summary
5. **Risk Assessment** → AI classifies risk level
6. **Completeness Check** → AI validates data completeness
7. **Duplicate Detection** → AI checks for duplicates
8. **CAPA Recommendation** → AI suggests corrective actions
9. **Save Complaint** → Persist to database

## License

This project is for demonstration purposes as part of the AIVOA AI Product Engineer Assignment.
