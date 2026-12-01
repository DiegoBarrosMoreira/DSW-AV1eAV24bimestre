import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import apiRoutes from './routes/index.js';

const app = express();
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(cors({ origin: frontendUrl }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    message: 'API de Controle de Despesas Pessoais está funcionando.',
  });
});

app.use('/api', apiRoutes);

app.use((_request, response) => {
  response.status(404).json({
    error: 'Rota não encontrada.',
  });
});

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'O corpo da requisição não contém um JSON válido.' });
  }
  if (error?.code === 'P2002') {
    return response.status(409).json({ error: 'Este registro já existe.' });
  }
  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  if (statusCode >= 500) console.error(error);
  return response.status(statusCode).json({
    error: statusCode >= 500 ? 'Ocorreu um erro interno no servidor.' : error.message,
  });
});

export default app;
