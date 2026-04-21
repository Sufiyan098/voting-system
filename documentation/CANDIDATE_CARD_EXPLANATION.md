# 💎 www/js/candidate-card.js: Holographic UI

While `voter-scene.js` creates the world, this file creates the **Individual Cards** for the candidates. Each card is a complex 3D object.

---

## 🏗️ 1. The `CandidateCard` Class

### The Mesh Stack (Layers)
Each holographic card is actually made of **4 layers**:
1.  **Card Body:** A `MeshPhysicalMaterial` with "Transmission" (transparency). This gives it the "Glass" look.
2.  **Border Frame:** A thin glowing line around the edge.
3.  **Glow Plane:** A hidden glowing plane behind the card that lights up when you hover or select it.
4.  **UI Texture:** This is the most "magical" part.

---

## 🖋️ 2. Dynamic UI Painting (`drawUI`)
Since candidate names and parties change, we can't use static images. Instead, this project **paints the card in real-time** using a 2D Canvas.
- It draws the candidate's initial (e.g., "S" for Sufiyan).
- It writes the name and party using the "Inter" font.
- It even draws a gradient background using the candidate's unique color.
- This canvas is then converted into a **Texture** and "glued" onto the 3D card.

---

## 🌊 3. The "Bobbing" Animation (`update`)
To make the cards feel "alive," they don't just sit there.
- **Sine-Wave Movement:** The cards move up and down slowly using `Math.sin(time)`.
- **Lerp (Linear Interpolation):** When you hover over a card, it doesn't just snap to a new position. It "slides" smoothly. This is called **Interpolation**, and it's what makes professional 3D interfaces feel "fluid."

---

## ⚡ 4. State Management
The card has three modes:
- **Default:** Transparent and floating.
- **Hovered:** Glows slightly and moves toward the camera.
- **Selected:** Glows brightly and moves to the center, indicating the user's choice.
