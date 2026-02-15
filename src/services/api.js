const API_BASE = '/api/public';

const getHeaders = () => {
    const key = localStorage.getItem('tt_api_key') || 'fZBMlA_WuLZn5a5jgKJotzJm4TItHbbgHQZFfmX5d4Q';
    return {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
    };
};

export const api = {
    // 2. Create & Update Scenarios
    // Include id in data to update, omit to create
    saveScenario: async (data) => {
        const response = await fetch(`${API_BASE}/scenarios`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        return response.json();
    },

    // 4.a Listing Scenarios
    getScenarios: async () => {
        const response = await fetch(`${API_BASE}/scenarios`, {
            headers: getHeaders()
        });
        return response.json();
    },

    // 4.b Get Specific Scenario
    getScenario: async (id) => {
        const response = await fetch(`${API_BASE}/scenarios/${id}`, {
            headers: getHeaders()
        });
        return response.json();
    },

    // 4.f Featured Scenarios
    getFeaturedScenarios: async () => {
        const response = await fetch(`${API_BASE}/featured-scenarios`, {
            headers: getHeaders()
        });
        return response.json();
    },

    // 3. Generating Access Token for Embedding
    createAccessToken: async (scenarioId, validForHours = 1) => {
        const response = await fetch(`${API_BASE}/scenario-access-token`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                scenario_id: scenarioId,
                valid_for_hours: validForHours
            })
        });
        return response.json();
    },

    // 4.c Listing Sessions (V1)
    getSessions: async ({ scenario_id, user_email, from_date, to_date } = {}) => {
        const params = new URLSearchParams();
        if (scenario_id) params.append('scenario_id', scenario_id);
        if (user_email) params.append('user_email', user_email);
        if (from_date) params.append('from_date', from_date);
        if (to_date) params.append('to_date', to_date);

        const response = await fetch(`${API_BASE}/sessions?${params.toString()}`, {
            headers: getHeaders()
        });
        return response.json();
    },

    // 4.d Listing Sessions (V2 - Enriched)
    getSessionsV2: async ({ scenario_id, from_date, to_date, is_org = false } = {}) => {
        const params = new URLSearchParams();
        if (scenario_id) params.append('scenario_id', scenario_id);
        if (from_date) params.append('from_date', from_date);
        if (to_date) params.append('to_date', to_date);
        params.append('is_org', is_org);

        const response = await fetch(`${API_BASE}/v2/sessions?${params.toString()}`, {
            headers: getHeaders()
        });
        return response.json();
    },

    // 4.g Get Session Details
    getSessionDetails: async (sessionId) => {
        const response = await fetch(`${API_BASE}/sessions/${sessionId}`, {
            headers: getHeaders()
        });
        return response.json();
    },

    // 4.h Analyze Session
    analyzeSession: async (sessionId) => {
        const response = await fetch(`${API_BASE}/sessions/analyze`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ session_id: sessionId })
        });
        return response.json();
    },

    // 4.i Create Session with External Data
    createExternalSession: async (data) => {
        const response = await fetch(`${API_BASE}/v2/session`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        return response.json();
    },

    // 4.e Unified Analytics (V2)
    getAnalyticsV2: async ({ is_org = false, start_date, end_date } = {}) => {
        const params = new URLSearchParams();
        params.append('is_org', is_org);
        if (start_date) params.append('start_date', start_date);
        if (end_date) params.append('end_date', end_date);

        const response = await fetch(`${API_BASE}/v2/analytics?${params.toString()}`, {
            headers: getHeaders()
        });
        return response.json();
    },

    // 4.k & 4.l Billing & Subscriptions
    getPurchases: async (email) => {
        const url = email ? `${API_BASE}/purchases?user_email=${encodeURIComponent(email)}` : `${API_BASE}/purchases`;
        const response = await fetch(url, { headers: getHeaders() });
        return response.json();
    },

    getSubscriptions: async (email) => {
        const url = email ? `${API_BASE}/subscriptions?user_email=${encodeURIComponent(email)}` : `${API_BASE}/subscriptions`;
        const response = await fetch(url, { headers: getHeaders() });
        return response.json();
    },

    // 4.u Wallet Balance
    getBalance: async () => {
        const response = await fetch(`${API_BASE}/balance`, { headers: getHeaders() });
        return response.json();
    },

    // 4.n - 4.p Meeting Bots
    scheduleMeetingBot: async (data) => {
        const response = await fetch(`${API_BASE}/v2/meeting-bots`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        return response.json();
    },

    listMeetingBots: async (params = {}) => {
        const query = new URLSearchParams(params).toString();
        const response = await fetch(`${API_BASE}/v2/meeting-bots?${query}`, { headers: getHeaders() });
        return response.json();
    },

    // 4.q - 4.t SIP Call / Phone
    initPhoneCall: async (data) => {
        const response = await fetch(`${API_BASE}/v2/sip/call`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data)
        });
        return response.json();
    },

    getCollections: async () => {
        const response = await fetch(`${API_BASE}/collections`, { headers: getHeaders() });
        return response.json();
    }
};
