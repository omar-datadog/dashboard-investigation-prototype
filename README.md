# Dashboard Investigation Prototype

A prototype investigation feature for Datadog dashboards with AI-powered triage and root cause analysis.

## Overview

This prototype demonstrates a two-tier investigation system:
1. **Quick Triage** (~15 seconds): Scans anomalies, logs, and traces with AI summarization
2. **Deep Investigation** (~60-90 seconds): Full root cause analysis with remediation steps

## Features

### Dashboard (Left Side)
- Datadog-style monitoring dashboard
- Multiple metric visualization widgets
- Service alerts table
- Anomaly detection highlights
- Time range selector and filters

### Investigation Panel (Right Side)
- Dark mode chat interface inspired by Dia browser
- Streaming investigation results with smooth animations
- Real-time status updates as analysis progresses
- Collapsible evidence sections
- Action buttons for next steps
- Follow-up question input

### Key Interactions

1. **Trigger Investigation**
   - Click "Investigate anomalies" button in header
   - Click "Investigate anomaly" on any highlighted widget
   - Open cmd+i panel and select investigation type

2. **Investigation Flow**
   - Scans for concurrent anomalies
   - Analyzes related logs and traces
   - Generates AI summary of potential issues
   - Provides actionable next steps

3. **Deep Dive**
   - Click "Run root cause analysis"
   - Performs comprehensive investigation
   - Provides detailed root cause and remediation steps
   - Offers options to create alerts or file incidents

## Tech Stack

- **HTML5**: Semantic structure
- **CSS3**: Modern styling with animations and dark mode
- **Vanilla JavaScript**: Interactive functionality
- **Chart.js**: Data visualization library

## Files

```
investigation/
├── index.html          # Main HTML structure
├── styles.css          # Dark mode styling and animations
├── script.js           # Interactive features and chart rendering
├── README.md           # This file
├── scaffolding.md      # Project requirements
├── product docs/       # Product documentation PDFs
└── mockups/            # Design mockups
```

## How to Use

1. Open `index.html` in a modern web browser
2. Click "Investigate anomalies" in the top-right corner
3. The side panel opens with preset investigation options
4. Click "Triage dashboard for issues" to start investigation
5. Watch as results stream in with smooth animations
6. Click "Run root cause analysis" for deep investigation
7. Use the chat input for follow-up questions

## Design Highlights

### Dark Mode
- Deep dark background (#1a1d24)
- Contrast-optimized text colors
- Subtle borders and shadows
- Purple/indigo accent colors

### Animations
- Smooth panel slide-in (0.4s cubic-bezier easing)
- Fade-in/slide-up for result cards
- Loading dot bounce animation
- Expandable sections with rotation

### Visual Hierarchy
- Purple gradient for issue summaries
- Distinct card styles for different result types
- Status badges with semantic colors
- Clear action buttons

## Customization

### Colors
Edit CSS custom properties in `styles.css`:
- Background: `#1a1d24`
- Panel background: `#16171d`
- Card background: `#22252d`
- Primary accent: `#6366f1`

### Investigation Timing
Adjust delays in `script.js`:
```javascript
await delay(1500); // Change duration in milliseconds
```

### Chart Data
Modify data generators in `script.js`:
- `generateLineData()`
- `generateSpikeData()`
- `generateAnomalyData()`

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Responsive design included

## Future Enhancements

- Real API integration for anomaly detection
- Actual LLM integration for summarization
- Live log and trace analysis
- Interactive chart drilling
- Historical investigation tracking
- Collaborative features
- Export investigation reports

## Credits

Built following the Datadog dashboard investigation product specifications with design inspired by Dia web browser.
