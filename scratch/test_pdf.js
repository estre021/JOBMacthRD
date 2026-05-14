const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');

// Mock cvApiService if needed, or use the real one
const cvApiService = require('../services/cvApiService');
require('dotenv').config();

async function test() {
    const dir = path.join(__dirname, '../public/uploads/curriculums');
    const files = fs.readdirSync(dir);
    if (files.length === 0) {
        console.log("No files to test");
        return;
    }

    const testFile = path.join(dir, files[0]);
    console.log("Testing with file:", testFile);

    try {
        const dataBuffer = fs.readFileSync(testFile);
        const pdfData = await pdf(dataBuffer);
        console.log("PDF Text length:", pdfData.text.length);
        
        if (pdfData.text.length > 10) {
            console.log("Calling AI...");
            const evaluation = await cvApiService.evaluateProfile(pdfData.text);
            console.log("AI Evaluation result:", evaluation ? "Success" : "Failed");
            if (evaluation) {
                console.log("Score:", evaluation.global_score);
            }
        }
    } catch (err) {
        console.error("Error in test:", err);
    }
}

test();
