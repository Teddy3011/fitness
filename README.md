# Gym Tracker 💪

A mobile-first gym and calorie tracking app built for iPhone, hosted on GitHub Pages.

## Features
- **Log workouts** — Push / Pull / Legs / Upper split with sets, reps, weight
- **Calorie tracker** — Daily macro tracking with Indian food quick-add presets
- **History** — Filter sessions by day type, delete entries
- **Body stats** — Track weight and body fat % over time
- **Progress charts** — Weight, calories, sessions per week, personal records
- **Works offline** — All data saved to your browser (localStorage)

## Add to iPhone home screen
1. Open the site in Safari
2. Tap the Share button (box with arrow)
3. Tap "Add to Home Screen"
4. It works like an app!

## Setup (GitHub Pages)

### Option 1 — GitHub website (no coding needed)
1. Go to [github.com](https://github.com) and log in
2. Click **+** → **New repository**
3. Name it `gym-tracker`, set to **Public**, click **Create repository**
4. Click **Add file** → **Upload files**
5. Drag all 4 files (`index.html`, `style.css`, `app.js`, `README.md`) into the upload box
6. Click **Commit changes**
7. Go to **Settings** → **Pages** → Source: **Deploy from a branch** → Branch: **main** → Save
8. Your app will be live at: `https://Teddy3011.github.io/gym-tracker`

### Option 2 — Terminal (faster)
```bash
git clone https://github.com/Teddy3011/gym-tracker.git
cd gym-tracker
# copy your files here
git add .
git commit -m "Initial commit"
git push origin main
```
Then enable GitHub Pages in Settings → Pages.

## Targets (your plan)
- Calories: 2200 kcal/day
- Protein: 160g/day
- Carbs: 220g/day
- Workout: 4 days/week (Push / Pull / Legs / Upper)
