import express from 'express';
import fs from 'fs/promises';
import path from 'node:path';
import { env } from 'node:process';
import { randomUUID } from 'node:crypto';
import multer from 'multer';


const router = express.Router();
//const dataFile = path.join(__dirname, './données/observations.json');
const DATA_DIR = env.JSAU_REPOSITORY_DIR_PATH;
const dataFile = path.join(DATA_DIR, "observations.json");
const imagesDir = path.join(DATA_DIR, "images");

console.log("bon fichier ? -> ", dataFile);


async function gereStockage() {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(imagesDir, { recursive: true });
    try {
        await fs.access(dataFile);
    } catch {
        await fs.writeFile(dataFile, "[]");
    }
}
await gereStockage();


const stockageImages = multer.diskStorage({
        destination: imagesDir,
        filename: (req, file, cb) => {
                    const nom = randomUUID() + path.extname(file.originalname);                     cb(null, nom);
                }
});

const telecharge = multer({ storage: stockageImages });


// pour tester avec jest
export async function lireToutes() {
    const contenu = await fs.readFile(dataFile, "utf8");
    return JSON.parse(contenu);
}

export async function ajouterObservation(texte, image = null) {
    const contenu = await fs.readFile(dataFile, "utf8");
    const data = JSON.parse(contenu);
    const nvObs = { id: randomUUID(), texte, image: image ?? null };
    data.push(nvObs);
    await fs.writeFile(dataFile, JSON.stringify(data, null, 2));
    return nvObs; 
}

export async function obtenirParId(id) {
    const contenu = await fs.readFile(dataFile, "utf8");
    const data = JSON.parse(contenu);
    return data.find(o => o.id === id);
}


//
/* GET home page. */
router.get('/', (req, res) => {
      res.json({
              message: "Bienvenue sur jsau-apiserver",
              routes_disponibles: [
                        { methode: 'GET', route: '/' },
                        { methode: 'GET', route: '/:id' },
                        { methode: 'POST', route: '/' },
                        { methode: 'DELETE', route: '/:id' }
                      ]
            });
});

// Récupérer toutes les observations
router.get('/observations', async (req, res) => {
    res.json(await lireToutes());
});


// Ajouter une observation
router.post("/observations", telecharge.single("image"), async (req, res) => {
    try {
        const contenu = await fs.readFile(dataFile, "utf8");
        const data = JSON.parse(contenu);

        const nvObs = {
            id: randomUUID(),
            texte: req.body.texte,
            image: req.file ? req.file.path : null
        };

        data.push(nvObs);
        await fs.writeFile(dataFile, JSON.stringify(data, null, 2));

        res.status(201).json(nvObs);
    } catch (err) {
        console.error("Erreur - ajout :", err);
        res.status(500).json({ error: "Impossible d'ajouter" });
    }
});


// Récupere par id
router.get('/observations/:id', async (req, res) => {
    try {
        const obs = await obtenirParId(req.params.id);
        res.json(obs);
    } catch (err) {
            console.error('Erreur - lecture :', err);
    }
});

// Supprime une observation
router.delete('/observations/:id', async (req, res) => {
    try {
        const data = JSON.parse(await fs.readFile(dataFile, 'utf8'));
        const index = data.findIndex(o => o.id === parseInt(req.params.id));
        const obsup = data.splice(index, 1)[0];
        await fs.writeFile(dataFile, JSON.stringify(data, null, 2));
        res.json(obsup);
        } catch (err) {
            console.error('Erreur - suppression :', err);
        }
});


// Modifier une observation
router.put('/observations/:id', async (req, res) => {
    try {
        const contenu = await fs.readFile(dataFile, 'utf8');
        const data = JSON.parse(contenu);
        const id = parseInt(req.params.id);
        const index = data.findIndex(o => o.id === id);                                 data[index].texte = req.body.texte ?? data[index].texte;
        await fs.writeFile(dataFile, JSON.stringify(data, null, 2));
        res.json(data[index]);
    } catch (err) {                                                                     console.error("Erreur - modification :", err);                                                                                                                   res.status(500).json({ error: "Impossible de modifier l’observation" })    }
});


router.get('/info', function (req, res) {
      res.json({ version: 'jsau-apiserver-1.0.0' });
});

export default router ;
