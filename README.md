# Talent Scout Hub

An AI-powered talent recruitment platform that connects businesses with top talent through intelligent assessments and streamlined hiring processes.

## Features

- **For Businesses:**
  - Create and manage job postings
  - Build custom assessments with multiple question types
  - Review candidate applications and scores
  - Access analytics and insights
  - AI-powered candidate matching

- **For Candidates:**
  - Take assessments tailored to job requirements
  - View personalized results and feedback
  - Track application status
  - Access job opportunities

## Technologies Used

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS, shadcn/ui
- **State Management:** TanStack React Query
- **Routing:** React Router
- **Icons:** Lucide React
- **Build Tool:** Vite
- **Package Manager:** Bun

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Bun (recommended) or npm

### Installation

1. Clone the repository:
```bash
git clone <YOUR_GIT_URL>
cd talent-scout-hub
```

2. Install dependencies:
```bash
bun install
# or
npm install
```

3. Start the development server:
```bash
bun run dev
# or
npm run dev
```

4. Open [http://localhost:8080](http://localhost:8080) in your browser.

### Available Scripts

- `dev` - Start development server
- `build` - Build for production
- `build:dev` - Build for development
- `lint` - Run ESLint
- `preview` - Preview production build
- `test` - Run tests
- `test:watch` - Run tests in watch mode

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   └── ...
├── pages/              # Page components
│   ├── business/       # Business dashboard pages
│   └── candidate/      # Candidate pages
├── data/               # Mock data (to be replaced with API)
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
└── ...
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is private and proprietary.
