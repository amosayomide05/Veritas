# VERITAS

[A pattern recognition system designed to analyze text and determine the probability of it being AI-generated.](https://github.com/amosayomide05/Veritas/)

## Features

- AI Probability Analysis
- Human Probability Score
- Language Detection
- Detailed Analysis Map with highlighted text fragments
- Custom Modal for notifications

## Screenshots

### Desktop Interface
<p align="center">
  <img src="public/screenshots/pc/text_and_prob.png" alt="Desktop Text and Probability" width="45%">
  <img src="public/screenshots/pc/analysis.png" alt="Desktop Analysis" width="45%">
</p>

### Mobile Interface
<p align="center">
  <img src="public/screenshots/mobile/text.png" alt="Mobile Input" width="30%">
  <img src="public/screenshots/mobile/prob.png" alt="Mobile Probability" width="30%">
  <img src="public/screenshots/mobile/analysis.png" alt="Mobile Analysis" width="30%">
</p>

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   node server.js
   ```

3. Open your browser and navigate to `http://localhost:3000`.

## Structure

- `server.js`: Main server file handling API requests and serving static files.
- `public/`: Directory containing static assets.
  - `index.html`: Main HTML file.
  - `style.css`: CSS styles.
  - `script.js`: Client-side JavaScript logic.


## [Ayomide Amos](https://amosayomide.tech)