<div align="center">

# 📄 Resume-Builder

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![AI Powered](https://img.shields.io/badge/AI-Powered-C9A84C?logo=openai&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

**Create, enhance, and export professional ATS-optimized resumes with AI — in minutes.**

<!-- ![Screenshot](./docs/screenshot.png) -->

</div>

---

## ✅ Features

- ✨ **AI-Powered Enhancement** — Rewrites your summary, bullet-points experience with action verbs, and suggests missing skills
- 📊 **ATS Scoring** — Scores your resume 0–100 with per-section breakdown and improvement tips
- 📄 **PDF Export** — Generates beautifully formatted two-column PDFs with color accents
- 🎨 **3 Templates** — Modern (navy & gold), Classic (deep blue), Minimal (grayscale)
- 🌗 **Dark / Light Mode** — Toggle between themes with persistence
- 📱 **Fully Responsive** — Works great on desktop, tablet, and mobile
- ⚡ **Live Preview** — See your resume update in real-time as you type
- 🔒 **Production Security** — Helmet headers, rate limiting, CORS, input validation
- 🧪 **Test Suite** — Jest + Supertest integration tests for all endpoints
- 🚀 **Zero Framework Frontend** — Vanilla HTML/CSS/JS, no build step required

---

## 🛠 Tech Stack

| Layer        | Technology                       |
| ------------ | -------------------------------- |
| **Runtime**  | Node.js 18+                      |
| **Server**   | Express.js 4.x                   |
| **AI**       | OpenAI SDK (with mock fallback)  |
| **PDF**      | PDFKit                           |
| **Security** | Helmet, express-rate-limit, CORS |
| **Logging**  | Morgan                           |
| **Testing**  | Jest, Supertest                  |
| **Frontend** | Vanilla HTML, CSS, JavaScript    |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18 or higher
- **npm** 9 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/UbaidUllahmzulfiqar/Resume-Builder.git
cd Resume-Builder

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env and set AI_API_KEY if you have an OpenAI key (optional)

# 4. Start the development server
npm run dev

# 5. Open in browser
# → http://localhost:3000
```

### Running Tests

```bash
npm test
```

---

## 📡 API Reference

| Method | Endpoint                 | Description                   |
| ------ | ------------------------ | ----------------------------- |
| `GET`  | `/health`                | Health check                  |
| `POST` | `/api/resume/generate`   | AI-enhanced resume generation |
| `POST` | `/api/resume/export/pdf` | Generate & download PDF       |
| `POST` | `/api/resume/score`      | ATS compatibility scoring     |
| `GET`  | `/api/resume/templates`  | List available templates      |

> 📖 Full request/response examples: [docs/API.md](./docs/API.md)

---

## 📁 Folder Structure

```
Resume-Builder/
├── src/
│   ├── server.js          # Express app entry point
│   ├── routes.js          # API route definitions
+│   ├── ai.js              # AI service (OpenAI + fallback)
│   └── pdfGenerator.js    # PDF creation with PDFKit
├── public/
│   ├── index.html         # Single-page frontend
│   ├── styles.css         # Design system & responsive CSS
│   └── app.js             # Frontend application logic
├── tests/
│   └── api.test.js        # Jest integration tests
├── docs/
│   └── API.md             # Full API documentation
├── uploads/               # Temporary upload storage
├── outputs/               # Generated PDF files
├── .env.example           # Environment variable template
├── .gitignore
├── nodemon.json           # Dev auto-reload config
├── package.json
└── README.md
```

---

## 🧠 How the AI Enhancement Works

The enhancement pipeline runs three tasks in parallel for maximum speed:

```
┌─────────────────┐     ┌──────────────────────┐     ┌───────────────────┐
│  Raw Summary    │────▶│  Enhanced Summary    │     │  Skill Suggestions │
│  "I worked..." │     │  "Spearheaded..."    │     │  +Docker, +AWS...  │
└─────────────────┘     └──────────────────────┘     └───────────────────┘
                                                              ▲
┌─────────────────┐     ┌──────────────────────┐              │
│  Experience     │────▶│  Bullet-pointed      │     ┌───────┴────────┐
│  descriptions  │     │  with action verbs   │     │  Job Title     │
└─────────────────┘     └──────────────────────┘     │  Analysis      │
                                                      └────────────────┘
```

1. **Summary Enhancement** — Rewrites your professional summary to be ATS-optimized with industry keywords
2. **Experience Rewriting** — Transforms job descriptions into crisp bullet points with action verbs (Led, Architected, Optimized...)
3. **Skill Suggestions** — Analyzes your target job title and suggests in-demand skills you may be missing

When `AI_API_KEY` is not set, the system uses intelligent heuristic-based enhancements that still produce professional results.

---

## 🔮 Future Improvements

- [ ] Multi-page PDF support for extensive resumes
- [ ] Cover letter generation
- [ ] LinkedIn profile import
- [ ] Job description parsing for targeted optimization
- [ ] Resume version history & comparison
- [ ] Collaborative editing (share link)
- [ ] Additional export formats (DOCX, LaTeX)
- [ ] Custom template builder
- [ ] Internationalization (i18n)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  <sub>Built with ❤️ and AI</sub>
</div>
