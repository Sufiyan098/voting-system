# 🌌 www/js/voter-scene.js: The 3D Environment

This file is responsible for creating the **"Deep Space" 3D Chamber** where users cast their votes. It uses **Three.js** (WebGL) to render the graphics.

---

## 🏗️ 1. The `VoterScene` Class
This class manages the entire 3D window on the `voter.html` page.

### `init()` - Setting up the World
1.  **Renderer:** Creates the "Engine" that draws the pixels. It uses `alpha: true` to allow the CSS background to show through.
2.  **Fog:** Adds `FogExp2` to make distant objects fade into the dark, creating a sense of "infinite space."
3.  **OrbitControls:** Allows the user to rotate the chamber and zoom in/out using their mouse.

---

## 💡 2. Interactive Features

### `loadCandidates()`
- When you select an election, this function is called.
- It takes the list of candidates and creates a **`CandidateCard`** (from `candidate-card.js`) for each one.
- It automatically spaces them out in a row so they don't overlap.

### `onClick()` (Raycasting)
- **Problem:** How does the computer know you clicked a 3D object on a 2D screen?
- **Solution:** It uses a **Raycaster**. It shoots an invisible laser beam from your mouse into the 3D world. If that beam hits a card, that card is "Selected."

### `selectCard()` & The Selection Beam
- When a card is clicked, this function moves a **Cylinder Geometry** (the Selection Beam) to the card's position.
- The beam's color changes to match the candidate's branding color.
- It then "notifies" the HTML interface that a candidate has been chosen.

---

## ✨ 3. Visual Polish
- **Starfield:** It generates 2,000 random white points in space to create a "Galaxy" background.
- **Animation Loop:** The `animate()` function runs 60 times per second. It handles the smooth movement of the camera, the "bobbing" effect of the cards, and the rotation of the selection beam.

---

## 🎨 Why use 3D?
By using 3D instead of a simple list, you create an **Immersive Experience**. It makes the act of voting feel modern, high-tech, and "important."
