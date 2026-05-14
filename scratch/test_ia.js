// Use global fetch (Node 18+)
async function testIA() {
    const CV_API_URL = 'https://cv-api-uleg.onrender.com';
    const API_USERNAME = 'jobmatch_system';
    const API_PASSWORD = 'jobmatch_secure_pwd_123';

    try {
        console.log("1. Login...");
        const loginForm = new URLSearchParams();
        loginForm.append('username', API_USERNAME);
        loginForm.append('password', API_PASSWORD);

        let loginRes = await fetch(`${CV_API_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: loginForm.toString()
        });

        const loginData = await loginRes.json();
        console.log("Login OK, token:", loginData.access_token ? "SI" : "NO");

        if (!loginData.access_token) return;

        console.log("2. Key...");
        let keyRes = await fetch(`${CV_API_URL}/api/create/key`, {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${loginData.access_token}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: loginForm.toString()
        });

        const keyData = await keyRes.json();
        console.log("Key OK:", keyData.api_key ? "SI" : "NO");

        if (!keyData.api_key) return;

        console.log("3. Curriculum...");
        const res = await fetch(`${CV_API_URL}/api/curriculum`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${keyData.api_key}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content: "Soy Juan Perez, desarrollador Fullstack con 5 años de experiencia en React y Node.js. Hablo ingles avanzado." })
        });

        const data = await res.json();
        console.log("RESULTADO IA:", JSON.stringify(data, null, 2));

    } catch (e) {
        console.error("ERROR EN TEST:", e);
    }
}

testIA();
