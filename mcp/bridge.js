import express from 'express';
import cors from 'cors';

import { runSummarizer } from './summarizer.js';
import {runKeywordsExtractor} from "./keywords_extractor.js";

const PORT = 3000;
const app = express()

app.use(cors({
    origin: [
        `http://localhost:${PORT}`,
        `http://127.0.0.1:${PORT}`
    ],
    methods: ['POST', 'GET'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200
}))

app.use(express.json());

app.use((req, _res, next) => {
    console.log(`📥 ${req.method} ${req.url}`);
    next();
});

app.get('/', (req, res) => {
    res.send(`
        <h1>🚀 Bridge Server Opérationnel</h1>
        <p>Le serveur écoute sur le port <b>${PORT}</b>.</p>
    `);
});

app.post('/summarize', async(req, res) => {
    console.log("[BRIDGE] 🌉 Données reçues : ", req.body);

    try {
        console.log("[BRIDGE] 🌉 Tentative d'appel de l'Agent [SUMMARIZE]")
        const summary = await runSummarizer(req.body.text, req.body.max_length);

        console.log("[BRIDGE] 🌉 --> ✅ Résumé généré avec succès");
        res.json({ success: true, summary });
    } catch (error) {
        console.error("[BRIDGE] 🌉 --> ❌ [BRIDGE] L'Agent a échoué :", error.message);
        res.status(500).json({ error: "Erreur interne de l'agent" });
    }
});


app.post('/keywords', async(req, res) => {
    const { text, max_keywords } = req.body;

    if (!text) return res.status(400).json({ error: "Texte manquant" });

    try {
        const keywords = await runKeywordsExtractor(text, max_keywords || 5);
        res.json({ success: true, keywords });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n-----------------------------------------`);
    console.log(`🚀 SERVEUR DÉMARRÉ sur http://0.0.0.0:${PORT}`);
    console.log(`📡 Accessible depuis Windows via http://localhost:${PORT}`);
    console.log(`-----------------------------------------\n`);
});