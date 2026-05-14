const fetch = require('node-fetch');
const FormData = require('form-data');
const fs = require('fs');

async function testUpload() {
    // create a dummy image
    fs.writeFileSync('dummy.jpg', 'fake image content');

    const form = new FormData();
    form.append('habilidades', 'Test Habilidades');
    form.append('idiomas', 'Español');
    form.append('foto_perfil', fs.createReadStream('dummy.jpg'));
    
    // add cert obj
    const certs = [{ nombre: 'Test Cert', archivo: 'NEW_FILE' }];
    form.append('certificados', JSON.stringify(certs));
    form.append('certificados_imgs', fs.createReadStream('dummy.jpg'));

    try {
        const res = await fetch('http://localhost:3000/api/trabajadores/1', {
            method: 'PUT',
            body: form
        });
        const text = await res.text();
        console.log('Status:', res.status);
        console.log('Response:', text);
    } catch (e) {
        console.error(e);
    } finally {
        fs.unlinkSync('dummy.jpg');
    }
}

testUpload();
