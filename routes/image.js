var express = require('express');
const {Civitai} = require("civitai");
var router = express.Router();

/* GET users listing. */
router.post('/', async function(req, res, next) {

    try {
        const dados = req.body;

        if (!dados?.apiKey) {
            throw new Error("API Key is required");
        }

        const civitai = new Civitai({
            auth: dados.apiKey,
            env: "production"
        });

        const input = {
            model: dados.model,
            params: dados.params,
        }
        const response = await civitai.image.fromText(input, true); // Add true flag

        let imageUrl = null;
        if (response.jobs) {
            const job = response.jobs[0];
            if (job.result) {
                const result = job.result[0];
                if (result.blobUrl) {
                    imageUrl = result.blobUrl;
                }
            }
        }

        const content = await fetch(imageUrl);
        const buffer = await content.arrayBuffer();
        const base64 = Buffer.from(buffer).toString('base64');

        const retorno = {
            url: imageUrl,
            base64: 'data:image/jpeg;base64,'+base64
        }

        res.json({success: true, result: retorno});
    } catch (error) {
        res.status(400).json({success: false, message: error?.message});
    }
});

module.exports = router;
