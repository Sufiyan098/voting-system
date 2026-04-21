# 🧠 www/js/voting-engine.js: The Logic Brain

This file acts as the "Database" and "Business Logic" of your application. Since we want 100% reliability, it manages all election data directly in the browser.

---

## 📦 1. The `API` Object
This object contains all the functions to manage elections. It uses `LocalStorage` so that your data is saved even if you refresh the page.

### Key Internal Methods:
- **`_load()` / `_save()`:** These convert JavaScript objects into JSON strings and save them to the browser's permanent storage.
- **`_log()`:** The **Security Audit** function. Every time you create an election or cast a vote, this function records the time and action.

---

## 🛠️ 2. Core Features

### `createElection(name, desc)`
- Creates a new election object with a unique ID (e.g., `e_1`).
- Initializes an empty list of candidates.
- Sets the status to `active: false` by default.

### `addCandidate(electionId, name, party, ...)`
- Finds the specific election using its ID.
- Creates a "Candidate Object" which includes a name, party, and a custom **3D Brand Color**.
- This color is used later by the Three.js scene to tint the holographic cards.

### `castVote(electionId, candidateId, voterId)`
- **Security Check:** It first checks if the `voterId` has already voted in this election. If yes, it returns an error: "Ballot already cast."
- **Persistence:** If the vote is valid, it adds the vote to the database and logs it in the Audit Trail.

---

## 📊 3. The `ResultsAPI`
This is a specialized part of the engine that calculates scores.
- **`poll()`:** It periodically checks the database to see if new votes have arrived.
- **Live Calculation:** It doesn't just show numbers; it calculates the **Percentage (%)** of the total votes for each candidate, which is then used to animate the progress bars on the Results page.

---

## 🛡️ Security Logic
The engine uses a **"Tamper-Evident"** approach. By logging every action into the `audit` array, an admin can see exactly when every vote was cast and when candidates were added, ensuring a transparent election process.
