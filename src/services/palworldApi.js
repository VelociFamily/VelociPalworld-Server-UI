import axios from 'axios';

class PalworldApi {
    constructor() {
        this.baseUrl = ''; // Will be set dynamically or via proxy/settings
        this.username = 'admin';
        this.password = 'Passport'; // Default as requested
        this.auth = {
            username: this.username,
            password: this.password
        };
    }

    // Update credentials if needed (e.g., from settings)
    configure(url, password, username = 'admin') {
        this.baseUrl = url.replace(/\/$/, '');
        this.auth = { username, password };
    }

    async getInfo() {
        const response = await axios.get('/v1/api/info', { auth: this.auth });
        return response.data;
    }

    async getPlayers() {
        const response = await axios.get('/v1/api/players', { auth: this.auth });
        return response.data;
    }

    async getSettings() {
        const response = await axios.get('/v1/api/settings', { auth: this.auth });
        return response.data;
    }

    async getMetrics() {
        const response = await axios.get('/v1/api/metrics', { auth: this.auth });
        return response.data;
    }

    async getSystemStats() {
        const response = await axios.get('/api/system-stats');
        return response.data;
    }

    async announce(message) {
        const response = await axios.post('/v1/api/announce', { message }, { auth: this.auth });
        return response.data;
    }

    async kickPlayer(userid) {
        const response = await axios.post('/v1/api/kick', { userid }, { auth: this.auth });
        return response.data;
    }

    async banPlayer(userid) {
        const response = await axios.post('/v1/api/ban', { userid }, { auth: this.auth });
        return response.data;
    }

    async unbanPlayer(userid) {
        const response = await axios.post('/v1/api/unban', { userid }, { auth: this.auth });
        return response.data;
    }

    async save() {
        const response = await axios.post('/v1/api/save', {}, { auth: this.auth });
        return response.data;
    }

    async shutdown(waittime = 10, message = "Server shutting down...") {
        const response = await axios.post('/v1/api/shutdown', { waittime, message }, { auth: this.auth });
        return response.data;
    }

    async stop() {
        const response = await axios.post('/v1/api/stop', {}, { auth: this.auth });
        return response.data;
    }
}

const api = new PalworldApi();
export default api;
