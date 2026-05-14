const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');

async function checkRnc(rnc) {
    try {
        const url = 'https://dgii.gov.do/app/WebApps/ConsultasWeb2/ConsultasWeb/consultas/rnc.aspx';
        const agent = new https.Agent({  
            rejectUnauthorized: false
        });

        // 1. GET request to get viewstate
        const response1 = await axios.get(url, { httpsAgent: agent });
        const $1 = cheerio.load(response1.data);
        
        const viewState = $1('#__VIEWSTATE').val();
        const viewStateGenerator = $1('#__VIEWSTATEGENERATOR').val();
        const eventValidation = $1('#__EVENTVALIDATION').val();

        // 2. POST request
        const params = new URLSearchParams();
        params.append('__EVENTTARGET', '');
        params.append('__EVENTARGUMENT', '');
        params.append('__VIEWSTATE', viewState);
        if (viewStateGenerator) params.append('__VIEWSTATEGENERATOR', viewStateGenerator);
        if (eventValidation) params.append('__EVENTVALIDATION', eventValidation);
        params.append('ctl00$cphMain$txtRNCCedula', rnc);
        params.append('ctl00$cphMain$btnBuscarPorRNC', 'Buscar');

        const response2 = await axios.post(url, params.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'Cookie': response1.headers['set-cookie'] ? response1.headers['set-cookie'].map(c => c.split(';')[0]).join('; ') : ''
            },
            httpsAgent: agent
        });

        const $2 = cheerio.load(response2.data);
        const name = $2('#cphMain_lblRazonSocial').text().trim() || $2('#cphMain_lblNombreComercial').text().trim() || $2('td:contains("Razón Social")').next('td').text().trim() || $2('td:contains("Nombre Comercial")').next('td').text().trim();
        
        require('fs').writeFileSync(`response_${rnc}.html`, response2.data);
        
        const status = $2('#cphMain_lblEstado').text().trim() || $2('td:contains("Estado")').next('td').text().trim();
        const activity = $2('#cphMain_lblActividadEconomica').text().trim() || $2('td:contains("Actividad Económica")').next('td').text().trim();
        
        console.log("RNC:", rnc);
        console.log("Name:", name);
        console.log("Status:", status);
        console.log("Activity:", activity);
        console.log("------------------------");
        
    } catch (e) {
        console.error(e.message);
    }
}

checkRnc('02600787341');
checkRnc('101010626');
