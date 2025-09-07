# JobSphere - Government Job Guidance Platform

A production-ready government job guidance platform built with React (Vite) + TailwindCSS, helping students find and apply for government positions.

## Features

- **Hero Section**: Compelling headline with primary/secondary CTAs
- **Live Chat Widget**: Expandable chat with multilingual support (EN/HI/PA) and voice recognition
- **Job Matcher**: Resume-based government job matching with live KPSC data
- **How It Works**: 3-step visual process explanation
- **Features Grid**: 6 key value propositions with icons
- **SDG Impact**: Metrics and user stories aligned with UN SDG-8
- **Quick Actions**: Resume upload, exam preparation, and job alerts
- **About & Team**: Mission statement and team profiles
- **Google Translate**: Multi-language support for Indian languages
- **Responsive Design**: Mobile-first with accessibility features

## Tech Stack

- **React 18** with Vite for fast development
- **TailwindCSS** for utility-first styling
- **Lucide React** for consistent iconography
- **Web Speech API** for voice recognition
- **Vercel-ready** deployment configuration

## Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn
- Modern browser with Web Speech API support

### Installation

1. Clone the repository:
```bash
git clone https://github.com/srihari-976/CSE124_PSCS17_AI-CAREER-COPILOT.git
cd project
```

2. Install dependencies:
```bash
yarn install
# or
npm install
```

3. Start development server:
```bash
yarn dev
# or
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Build for Production

```bash
yarn build
# or
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable React components
│   ├── Hero.jsx        # Hero section with CTAs
│   ├── ChatWidget.jsx  # Expandable chat interface
│   ├── JobMatcher.jsx  # Job matching form and results
│   ├── HowItWorks.jsx  # 3-step process visualization
│   ├── Features.jsx    # Feature grid with icons
│   ├── SDGSection.jsx  # Impact metrics and stories
│   ├── QuickActions.jsx # Action cards (upload, quiz, alerts)
│   ├── AboutTeam.jsx   # Mission and team profiles
│   ├── CustomTranslate.jsx # Google Translate integration
│   └── Footer.jsx      # Footer with links and SDG info
├── data/
│   └── mockData.js     # Chat prompts and team data
├── services/
│   ├── pgrkamaApi.js   # Government job data fetching
│   ├── kpscScraper.js  # KPSC website scraper
│   └── resumeParser.js # Resume analysis and job matching
├── App.jsx             # Main application component
├── main.jsx           # React entry point
└── index.css          # TailwindCSS imports
```

## Key Components

### ChatWidget
- Expandable bottom-right chat bubble
- Multilingual support (English, Hindi, Punjabi)
- Web Speech API integration for voice input
- Sample prompt chips for quick interaction
- Source attribution for AI responses

### JobMatcher
- Resume-based job matching with AI analysis
- Live government job data from KPSC and PGRKAM
- Personalized match scores based on qualifications
- Direct application links to government portals

### Accessibility Features
- ARIA labels for screen readers
- Keyboard navigation support
- WCAG AA contrast compliance
- Semantic HTML structure
- Focus management for interactive elements

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Vercel will auto-detect the Vite configuration
3. Deploy with default settings

### Manual Deployment

1. Build the project: `yarn build`
2. Upload the `dist/` folder to your hosting provider
3. Configure your server to serve `index.html` for all routes

## Environment Variables

Create a `.env` file for any API configurations:

```env
VITE_KPSC_API_URL=https://kpsc.kar.nic.in
VITE_PGRKAM_API_URL=https://pgrkam.com
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a Pull Request

## License

This project is developed for academic purposes as part of a capstone project aligned with UN SDG-8.

## Support

For questions or support, please contact the development team or create an issue in the GitHub repository.