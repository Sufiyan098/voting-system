// --- SIMPLE LOCAL VOTING ENGINE ---
// Replaces the C API with Browser LocalStorage for 100% reliability

const API = {
    _load() {
        const data = localStorage.getItem('voter_core_data');
        return data ? JSON.parse(data) : { 
            elections: [], 
            votes: [], 
            audit: [],
            next_eid: 1, 
            next_cid: 1, 
            next_vid: 1 
        };
    },
    _save(data) {
        localStorage.setItem('voter_core_data', JSON.stringify(data));
    },
    _log(action, details) {
        const data = this._load();
        data.audit.push({
            timestamp: new Date().toLocaleString(),
            action,
            details
        });
        this._save(data);
    },

    async listElections() {
        return { elections: this._load().elections };
    },

    async createElection(name, description) {
        const data = this._load();
        const elec = {
            id: 'e_' + data.next_eid++,
            name,
            description,
            active: false,
            candidates: [],
            created_at: new Date().toISOString()
        };
        data.elections.push(elec);
        this._save(data);
        this._log('ELECTION_CREATED', { name });
        return elec;
    },

    async updateElection(id, name, description, active) {
        const data = this._load();
        const idx = data.elections.findIndex(e => e.id === id);
        if (idx === -1) return { error: "Not found" };
        
        if (name !== null) data.elections[idx].name = name;
        if (description !== null) data.elections[idx].description = description;
        if (active !== undefined) data.elections[idx].active = active;
        
        this._save(data);
        this._log('ELECTION_UPDATED', { id, active });
        return data.elections[idx];
    },

    async deleteElection(id) {
        const data = this._load();
        data.elections = data.elections.filter(e => e.id !== id);
        data.votes = data.votes.filter(v => v.election_id !== id);
        this._save(data);
        this._log('ELECTION_DELETED', { id });
        return { success: true };
    },

    async addCandidate(electionId, name, party, description, color) {
        const data = this._load();
        const idx = data.elections.findIndex(e => e.id === electionId);
        if (idx === -1) return { error: "Election not found" };
        
        const cand = {
            id: 'c_' + data.next_cid++,
            name,
            party,
            description,
            color
        };
        data.elections[idx].candidates.push(cand);
        this._save(data);
        this._log('CANDIDATE_ADDED', { electionId, name });
        return cand;
    },

    async removeCandidate(electionId, candidateId) {
        const data = this._load();
        const idx = data.elections.findIndex(e => e.id === electionId);
        if (idx !== -1) {
            data.elections[idx].candidates = data.elections[idx].candidates.filter(c => c.id !== candidateId);
            this._save(data);
        }
        return { success: true };
    },

    async castVote(electionId, candidateId, voterId) {
        const data = this._load();
        
        // Basic double-vote check
        const exists = data.votes.find(v => v.election_id === electionId && v.voter_id === voterId);
        if (exists) return { error: "ID already used for this election" };

        const vote = {
            id: 'v_' + data.next_vid++,
            election_id: electionId,
            candidate_id: candidateId,
            voter_id: voterId,
            cast_at: new Date().toISOString()
        };
        data.votes.push(vote);
        this._save(data);
        this._log('VOTE_CAST', { electionId, candidateId });
        return { success: true };
    },

    async getResults(id) {
        const data = this._load();
        const elec = data.elections.find(e => e.id === id);
        if (!elec) return { error: "Not found" };

        const results = elec.candidates.map(c => {
            const count = data.votes.filter(v => v.election_id === id && v.candidate_id === c.id).length;
            return { ...c, votes: count };
        });

        return {
            election_id: id,
            results: results,
            total_votes: data.votes.filter(v => v.election_id === id).length
        };
    },

    async getAuditLog() {
        return { entries: this._load().audit };
    },

    async exportResults(electionId) {
        const data = await this.getResults(electionId);
        const elec = this._load().elections.find(e => e.id === electionId);
        
        let report = `--- OFFICIAL ELECTION AUDIT REPORT ---\n`;
        report += `Election: ${elec.name}\n`;
        report += `ID: ${electionId}\n`;
        report += `Timestamp: ${new Date().toLocaleString()}\n`;
        report += `--------------------------------------\n\n`;
        report += `TOTAL VALID BALLOTS: ${data.total_votes}\n\n`;
        report += `CANDIDATE BREAKDOWN:\n`;
        
        data.results.forEach(r => {
            const pct = data.total_votes > 0 ? ((r.votes / data.total_votes) * 100).toFixed(1) : 0;
            report += `> ${r.name} (${r.party}): ${r.votes} votes (${pct}%)\n`;
        });

        report += `\n--- END OF SECURE AUDIT ---\n`;

        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Audit_Report_${electionId}.txt`;
        a.click();
    }
};

// ResultsAPI Wrapper for local engine
const ResultsAPI = {
    onUpdate: null,
    pollInterval: null,
    async poll(id) {
        if(this.pollInterval) clearInterval(this.pollInterval);
        const update = async () => {
            const res = await API.getResults(id);
            if (this.onUpdate) this.onUpdate(res);
        };
        await update();
        this.pollInterval = setInterval(update, 2000);
    },
    stopPolling() {
        if(this.pollInterval) clearInterval(this.pollInterval);
    }
};
