import express from 'express';
import cors from 'cors';

const PORT = 3000;
const app = express()

app.use(cors({
    origin: [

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
        <p>Prêt à recevoir des requêtes de l'extension : <code>chrome-extension://${CHROME_EXTENSION_ID}</code></p>
    `);
});