import app from './app.js';
import process from 'node:process';

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('Coucou, serveur jsau-apiserver sur le port 3000');
});
   
