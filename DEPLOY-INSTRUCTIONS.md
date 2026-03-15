# Deploy Black History Month App to Vercel

## What this is
A React app called "28 Days of Amazing People" — an interactive Black History Month storybook for kids (age 4+). Each of the 28 days features a historical figure with:
- A 4-panel narrated story
- Feelings/empathy questions
- "What would you do?" prompts  
- A vocabulary word with kid-friendly definition
- A quiz with sticker reward
- Sound effects via Tone.js
- Smart voice selection for read-aloud narration
- Completion certificate when all 28 stickers collected

## Instructions

1. Create a new Vite + React project:
```
npm create vite@latest black-history-month -- --template react
cd black-history-month
```

2. Install the one dependency:
```
npm install tone
```

3. Replace the contents of `src/App.jsx` with the full contents of the attached `black-history-book.jsx` file. Change the first line from:
```
import { useState, useEffect, useCallback, useRef } from "react";
```
to:
```
import React, { useState, useEffect, useCallback, useRef } from "react";
```

4. Replace `src/main.jsx` with:
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

5. Replace `index.html` with:
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="theme-color" content="#FFF8ED" />
    <meta name="description" content="28 Days of Amazing People — An interactive Black History Month storybook for kids" />
    <meta property="og:title" content="28 Days of Amazing People" />
    <meta property="og:description" content="An interactive Black History Month storybook for kids. Learn about 28 heroes through stories, questions, and quizzes!" />
    <meta property="og:type" content="website" />
    <title>28 Days of Amazing People | Black History Month</title>
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📖</text></svg>" />
    <style>
      body { margin: 0; padding: 0; background: #FFF8ED; -webkit-font-smoothing: antialiased; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

6. Delete `src/App.css`, `src/index.css`, and any default assets you don't need.

7. Make sure `vite.config.js` is:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

8. Test locally:
```
npm run dev
```

9. Initialize git repo and push to GitHub:
```
git init
git add .
git commit -m "Black History Month storybook for kids"
git remote add origin <GITHUB_REPO_URL>
git push -u origin main
```

10. Deploy to Vercel:
- Connect the GitHub repo to Vercel
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Deploy

## That's it!
The app is fully self-contained in one component file. No backend, no API keys, no database. Just static files served from Vercel's CDN.

## Optional: Add PWA support
If you want parents to be able to "Add to Home Screen" so it feels like a native app, add a `public/manifest.json`:
```json
{
  "name": "28 Days of Amazing People",
  "short_name": "28 Days",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#FFF8ED",
  "theme_color": "#FFF8ED",
  "icons": [
    {
      "src": "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📖</text></svg>",
      "sizes": "any",
      "type": "image/svg+xml"
    }
  ]
}
```
And add `<link rel="manifest" href="/manifest.json" />` to the `<head>` in `index.html`.
