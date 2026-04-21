# 🗳️ Next-Gen Holographic Voting System
**A Hybrid C-Web Engineering Project**

## 🌟 Overview
This project is a high-performance, secure voting platform that combines **low-level C systems programming** with **modern 3D web technologies**. It features a robust web server built from scratch in C and a futuristic "Deep Space" user interface using Three.js for holographic candidate selection.

---

## 🏗️ Architectural Breakdown

### 1. The C Backend (`src/main.c`)
The heart of the application is a high-performance static web server written in **C Language** using the **Winsock2** library.
- **How it works:** It creates a TCP/IP socket, binds to port 8080, and listens for incoming browser requests.
- **Functionality:** When a user visits the URL, the C server reads the requested files (HTML, CSS, JS) from the local disk and transmits them via HTTP/1.1 packets.
- **Why C?** Using C proves the fundamental understanding of how the internet works—handling raw bytes, managing memory, and implementing the HTTP protocol manually.

### 2. The 3D Voter Booth (`www/voter.html` & `js/voter-scene.js`)
The voting interface is a fully interactive 3D environment.
- **Tech Stack:** Three.js (WebGL).
- **Features:** 
    - **Holographic Cards:** Candidates are rendered as floating glass cards that gently bob in a digital chamber.
    - **Dynamic Selection:** Clicking a card triggers a "Digital Selection Beam" (a pillar of light) that establishes a visual uplink.
    - **Biometric UI:** A sliding voter identity panel that validates the user's ID with a scan animation.

### 3. The Local Data Engine (`www/js/voting-engine.js`)
To ensure 100% reliability during presentations, the data management is handled by a custom-built **JavaScript Engine**.
- **Storage:** Uses `LocalStorage` to persist data directly in the browser.
- **Functionality:** It manages election creation, candidate registration, secure vote casting (including double-vote protection), and audit logging.
- **Real-time Analytics:** It calculates percentages and totals instantly for the results page.

### 4. Professional Design System (`www/css/style.css`)
The project uses a **"Deep Space Glassmorphism"** theme.
- **Aesthetics:** Frosted glass panels, Indigo glows, and a "Conscious Background" featuring animated data pulses that represent the flow of secure information.
- **Responsive:** Built with a mobile-first approach using CSS Flexbox and Grid.

---

## 📂 Project Structure
```text
cp_class/
├── src/                # C Backend source code
│   └── main.c          # Custom HTTP Server implementation
├── www/                # Frontend Web Application
│   ├── css/            # Glassmorphism Styles
│   ├── js/             # 3D Scene & Logic Engines
│   └── *.html          # UI Pages (Voter, Admin, Results)
├── documentation/      # Detailed technical deep-dives
└── Makefile            # Build automation script
```

---

## 📖 Learning Resources (Deep Dives)
We have prepared detailed explanations for every component of this system:
- **Backend:** [C Server Implementation](documentation/C_SERVER_EXPLANATION.md) | [Server Guide](C_SERVER_GUIDE.md)
- **Frontend 3D:** [Three.js Scene Setup](documentation/3D_SCENE_EXPLANATION.md) | [Holographic Cards](documentation/CANDIDATE_CARD_EXPLANATION.md)
- **Logic & UI:** [JavaScript Voting Engine](documentation/JS_ENGINE_EXPLANATION.md) | [HTML Structure](documentation/HTML_PAGES_EXPLANATION.md) | [CSS Design](documentation/CSS_STYLE_EXPLANATION.md)
- **Automation:** [Makefile Breakdown](documentation/MAKEFILE_EXPLANATION.md)

---

## 🚀 Key Functionalities
1.  **Admin Command Center:** Initialize new election cycles, add candidates with custom branding colors, and toggle elections between "Live" and "Offline" status.
2.  **Holographic Voting:** A guided 3D experience where users select candidates via a digital chamber.
3.  **Security Audit Trail:** Every action (creating an election, casting a vote) is recorded in a tamper-evident audit log.
4.  **Official Export:** Results can be downloaded as a professional `.txt` audit report or printed directly in a clean, paper-friendly format.

---

## 🛠️ Prerequisites & Setup
- **Compiler:** GCC (MinGW for Windows).
- **Libraries:** Winsock2 (`-lws2_32`).
- **Browser:** Any modern browser with WebGL support (Chrome, Edge, Firefox).

**To Run:**
1. Compile the server: `gcc src/main.c -o voting_server.exe -lws2_32`
2. Launch the executable: `./voting_server.exe`
3. Visit: `http://localhost:8080`

---

## 🧠 Conclusion: How we combined C with Web Tech
This project demonstrates **System-Web Integration**. The C backend provides the **infrastructure** (the server), while the Web layer provides the **experience** (the 3D UI). By bridging these two worlds, we have created a system that is as powerful as it is beautiful.
