# AI Resume Builder API Documentation

> **Base URL:** `http://localhost:3000/api`

---

## Table of Contents

- [Health Check](#health-check)
- [Generate Resume](#generate-resume)
- [Export to PDF](#export-to-pdf)
- [ATS Score](#ats-score)
- [Resume Templates](#resume-templates)

---

## Health Check

Check if the server is running.

**Endpoint:** `GET /health`

**Response (200 OK):**
```json
{
  "status": "healthy",
  "uptime": 123.456,
  "timestamp": "2025-01-15T10:30:00.000Z",
  "version": "1.0.0"
}
```

---

## Generate Resume

Submit raw resume data and receive an AI-enhanced, polished resume.

**Endpoint:** `POST /api/resume/generate`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1 (555) 987-6543",
  "summary": "I am a software engineer with 5 years experience building web applications.",
  "skills": ["JavaScript", "React", "Node.js", "PostgreSQL"],
  "experience": [
    {
      "company": "TechCorp Inc.",
      "role": "Senior Frontend Developer",
      "startDate": "Jan 2021",
      "endDate": "Present",
      "description": "Built and maintained the company's main SaaS platform. Led a team of 4 developers."
    },
    {
      "company": "StartupXYZ",
      "role": "Full Stack Developer",
      "startDate": "Jun 2018",
      "endDate": "Dec 2020",
      "description": "Developed features for the mobile app and backend API."
    }
  ],
  "education": [
    {
      "degree": "B.S. Computer Science",
      "school": "Stanford University",
      "year": "2018"
    }
  ],
  "jobTitle": "Senior Software Engineer"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+1 (555) 987-6543",
    "jobTitle": "Senior Software Engineer",
    "summary": "Results-driven Senior Software Engineer with 5+ years of experience architecting scalable web applications...",
    "skills": ["JavaScript", "React", "Node.js", "PostgreSQL"],
    "suggestedSkills": ["TypeScript", "Docker", "CI/CD", "AWS", "GraphQL"],
    "experience": [
      {
        "company": "TechCorp Inc.",
        "role": "Senior Frontend Developer",
        "startDate": "Jan 2021",
        "endDate": "Present",
        "description": "Spearheaded development of the company's flagship SaaS platform. Orchestrated a high-performing team of 4 developers."
      }
    ],
    "education": [
      {
        "degree": "B.S. Computer Science",
        "school": "Stanford University",
        "year": "2018"
      }
    ],
    "enhancedAt": "2025-01-15T10:30:00.000Z",
    "aiPowered": false
  }
}
```

**Error Response (400):**
```json
{
  "error": "Validation failed",
  "message": "Name and email are required fields."
}
```

---

## Export to PDF

Generate a beautifully formatted PDF resume.

**Endpoint:** `POST /api/resume/export/pdf`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "resume": {
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+1 (555) 987-6543",
    "jobTitle": "Senior Software Engineer",
    "summary": "Results-driven engineer...",
    "skills": ["JavaScript", "React"],
    "suggestedSkills": ["TypeScript"],
    "experience": [
      {
        "company": "TechCorp",
        "role": "Developer",
        "startDate": "2021",
        "endDate": "Present",
        "description": "Built scalable web apps."
      }
    ],
    "education": [
      {
        "degree": "B.S. CS",
        "school": "Stanford",
        "year": "2018"
      }
    ]
  },
  "template": "modern"
}
```

**Template options:** `modern`, `classic`, `minimal`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "fileName": "resume_1705312200000.pdf",
    "downloadUrl": "/outputs/resume_1705312200000.pdf",
    "template": "modern",
    "generatedAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

## ATS Score

Analyze a resume for ATS compatibility and get actionable improvement tips.

**Endpoint:** `POST /api/resume/score`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "resumeText": "Jane Smith\njane@example.com\n\nSummary: Results-driven engineer...\n\nExperience:\nSenior Developer at TechCorp (2021 - Present)\nLed team of 4 developers. Increased deployment velocity by 40%.\n\nSkills: JavaScript, React, Node.js\n\nEducation: B.S. Computer Science, Stanford, 2018",
  "jobTitle": "Software Engineer"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "score": 72,
    "breakdown": {
      "keywords": 18,
      "formatting": 20,
      "impact": 15,
      "completeness": 19
    },
    "tips": [
      "Add more action verbs like \"Led\", \"Architected\", \"Optimized\" to strengthen impact.",
      "Quantify your achievements — e.g., \"Increased revenue by 30%\" or \"Managed a team of 12\".",
      "Consider tailoring your resume to each specific job posting for higher ATS match rates."
    ]
  }
}
```

---

## Resume Templates

Get metadata for available resume templates.

**Endpoint:** `GET /api/resume/templates`

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "modern",
      "name": "Modern",
      "description": "Clean two-column layout with navy header and gold accents. Best for tech and creative roles.",
      "colors": { "primary": "#1B2A4A", "accent": "#C9A84C" },
      "preview": "/assets/template-modern.png"
    },
    {
      "id": "classic",
      "name": "Classic",
      "description": "Traditional professional format with deep blues. Ideal for corporate and finance positions.",
      "colors": { "primary": "#1A1A2E", "accent": "#0F3460" },
      "preview": "/assets/template-classic.png"
    },
    {
      "id": "minimal",
      "name": "Minimal",
      "description": "Ultra-clean grayscale design. Perfect for academic and research applications.",
      "colors": { "primary": "#333333", "accent": "#888888" },
      "preview": "/assets/template-minimal.png"
    }
  ]
}
```

---

## Error Responses

All endpoints return errors in this standard format:

```json
{
  "error": "Error Type",
  "message": "Human-readable description of what went wrong."
}
```

| Status Code | Meaning |
|---|---|
| 400 | Bad Request — validation failed |
| 404 | Not Found — endpoint doesn't exist |
| 429 | Too Many Requests — rate limit exceeded |
| 500 | Internal Server Error — unexpected failure |

---

## Rate Limiting

All `/api/*` routes are rate limited to **100 requests per 15 minutes** per IP address.

When the limit is exceeded, the server responds with:
```json
{
  "error": "Too many requests",
  "message": "Please try again later."
}
```
