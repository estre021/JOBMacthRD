// Use global fetch (Node 18+)
async function testQuiz() {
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

        console.log("3. Quiz (Extraction test)...");
        const res = await fetch(`${CV_API_URL}/api/curriculum/quiz`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${keyData.api_key}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                content: "Soy Juan Perez, desarrollador Fullstack con 5 años de experiencia en React y Node.js. Hablo ingles avanzado.",
                requirements: "Experiencia en desarrollo web, conocimientos en React, Node.js, inglés avanzado."
            })
        });

        const data = await res.json();
        console.log("RESULTADO QUIZ:", JSON.stringify(data, null, 2));

    } catch (e) {
        console.error("ERROR EN TEST:", e);
    }
}

testQuiz();
