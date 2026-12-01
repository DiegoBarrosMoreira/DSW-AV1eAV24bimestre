import 'dotenv/config';
import app from './app.js';

const port = Number(process.env.PORT) || 3000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.includes('troque-por')) {
  throw new Error('Configure JWT_SECRET no arquivo .env com um segredo aleatório de pelo menos 32 caracteres.');
}

app.listen(port, () => {
  console.log(`Servidor iniciado em http://localhost:${port}`);
});
