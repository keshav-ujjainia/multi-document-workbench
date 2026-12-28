# Multi-Document Intelligence Workbench

A full-stack document intelligence application that allows users to upload multiple documents, analyze them using AI, identify discrepancies, and trace findings back to their original sources.

## Features

- Upload multiple PDF and TXT documents.
- Extract text from uploaded documents.
- Submit custom analysis instructions.
- Perform AI-powered cross-document analysis using Groq.
- Identify facts, discrepancies, and missing information.
- Validate AI-generated evidence against original document text.
- Maintain source document traceability.
- Store documents and analysis history in SQLite.
- Retrieve previous analysis results.
- Display findings, summaries, and supporting evidence.
- Automated tests for document analysis logic.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- CSS

### Backend

- Node.js
- Express
- TypeScript
- SQLite
- better-sqlite3
- Zod
- Multer

### AI and Document Processing

- Groq API
- OpenAI-compatible SDK
- PDF Parse
- Text extraction

### Testing

- Vitest

## Architecture

The application follows a modular frontend/backend architecture.

### Document Processing Flow

1. User uploads PDF or TXT documents.
2. Backend validates uploaded files.
3. Document processing service extracts text.
4. Extracted document content is stored in SQLite.
5. Frontend sends document IDs and analysis instructions.
6. Backend retrieves original document content from SQLite.
7. Groq processes the documents and generates structured findings.
8. Evidence quotations are validated against original text.
9. Analysis, findings, and evidence are saved transactionally.
10. Frontend displays the results.

### Database Design

The relational database contains five tables:

- documents
- analyses
- analysis_documents
- findings
- evidence

Relationships preserve the association between analyses, documents, findings, and supporting evidence.

## Project Structure

````text
multi-document-workbench/
├── client/
│   └── src/
│       ├── services/
│       ├── types/
│       ├── App.tsx
│       └── ...
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   └── types/
│   ├── data/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md

## Prerequisites

- Node.js
- npm
- Groq API key

## Installation

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd multi-document-workbench
````

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

```bash
cd ../server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the server directory.

```env
PORT=5000
GROQ_API_KEY=your_groq_api_key
```

Never commit your actual API key.

### 5. Start the backend

```bash
cd server
npm run dev
```

### 6. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the Vite URL displayed in the terminal, usually:

http://localhost:5173

## API Endpoints

| Method | Endpoint              | Description               |
| ------ | --------------------- | ------------------------- |
| GET    | /api/health           | Backend health check      |
| POST   | /api/documents/upload | Upload documents          |
| POST   | /api/analysis         | Analyze documents         |
| GET    | /api/analysis         | Retrieve analysis history |
| GET    | /api/analysis/:id     | Retrieve analysis details |

## Testing

Run backend tests:

```bash
cd server
npm run test
```

Run the TypeScript build:

```bash
npm run build
```

## Security Considerations

- API keys are stored in environment variables.
- Uploaded file size and count are restricted.
- Analysis requests are validated using Zod.
- Document content is retrieved from the database using document IDs.
- AI-generated evidence is checked against original document text.
- Database writes for an analysis are performed transactionally.

## Current Limitations

- OCR for scanned PDFs is not implemented.
- No authentication or user-specific document ownership.
- Large-document processing is subject to configured limits.
- AI-generated findings require human verification.
- Production deployment, monitoring, and rate limiting are not implemented.

## Future Improvements

- OCR support for scanned PDFs.
- Authentication and authorization.
- Background document processing.
- Streaming AI analysis.
- Advanced document comparison.
- Export reports to PDF and Excel.
- Production-grade logging and monitoring.

## AI Assistance Disclosure

AI coding assistants were used during development for implementation guidance, debugging, code review, and documentation support.

Engineering decisions, integration, testing, and validation were performed by the developer.
