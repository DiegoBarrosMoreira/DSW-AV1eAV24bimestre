# Controle de Despesas Pessoais — MeuSaldo

Aplicação web para cadastrar e organizar despesas pessoais, acompanhar totais mensais e encerrar meses financeiros. O projeto foi estruturado para a atividade de Desenvolvimento de Sistemas Web (DSW), com uma API REST em Node.js/Express e uma interface React.

> O projeto ainda precisa de um PostgreSQL acessível para aplicar a migration e testar o fluxo completo de persistência. A configuração e os comandos estão descritos abaixo.

## Tecnologias e versões

- Node.js 24 (desenvolvimento validado com Node.js 24.19.0)
- Backend: Express 5, JavaScript ES Modules, Prisma CLI **7.10.0**, `@prisma/client` **7.10.0**, adaptador PostgreSQL Prisma 7.10.0, `pg`, bcrypt, jsonwebtoken, dotenv e Zod
- Banco: PostgreSQL
- Frontend: React 19, Vite 8, React Router 7, Lucide React
- CSS: Tailwind CSS **4.3.0** e `@tailwindcss/vite` **4.3.0** (as duas versões exigidas estão fixadas sem `^` ou `~`)

## Estrutura

```text
meu-controle-financeiro/
├── backend/
│   ├── prisma/                 # schema e migrations
│   ├── src/
│   │   ├── config/             # conexão Prisma/PostgreSQL
│   │   ├── controllers/        # entrada HTTP e respostas
│   │   ├── middlewares/        # autenticação e validação
│   │   ├── routes/             # endpoints da API
│   │   ├── schemas/             # validações Zod
│   │   ├── services/           # regras de negócio e acesso aos dados
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/components/
│   ├── src/context/
│   ├── src/pages/
│   ├── src/services/
│   └── package.json
├── compose.yaml              # PostgreSQL local para desenvolvimento
├── render.yaml               # blueprint de deploy da API
└── README.md
```

## Pré-requisitos

1. Instale Node.js 24 LTS (o npm é instalado junto).
2. Instale PostgreSQL localmente ou crie uma instância PostgreSQL hospedada.
3. No VS Code, abra a pasta `meu-controle-financeiro` e selecione **Terminal > Novo Terminal**.

O arquivo `compose.yaml` na raiz oferece um PostgreSQL de desenvolvimento para quem tem Docker Desktop.

## Preparar o banco de dados

**Com Docker Desktop:** instale e abra o Docker Desktop. No terminal da pasta raiz `meu-controle-financeiro`, execute:

```powershell
docker compose up -d
```

O Compose inicia o PostgreSQL local e mantém os registros em volume. As credenciais nele são somente para desenvolvimento; não as use em produção. Para parar o banco, use `docker compose down`. Para apagar o banco local e todos os dados de teste, use `docker compose down -v`.

**Sem Docker:** instale PostgreSQL, crie um banco chamado `controle_despesas` e anote usuário e senha. A URL do Compose é:

```text
postgresql://meusaldo_dev:meusaldo_local_only@localhost:5432/controle_despesas?schema=public
```

Sem Compose, substitua usuário e senha pelos valores do seu PostgreSQL. Caracteres especiais da senha devem ser codificados na URL (por exemplo, `@` como `%40`). Não coloque credenciais neste README nem envie o arquivo `.env` para o Git.

## Instalar e iniciar o backend

No terminal do VS Code, começando na pasta raiz do projeto:

```powershell
cd .\backend
Copy-Item .env.example .env
```

Abra `.env` dentro da pasta `backend` no Explorer do VS Code e confira `DATABASE_URL`. O valor do `.env.example` corresponde ao Compose local; sem Docker, substitua-o pelos dados do seu banco. Troque também `JWT_SECRET` por um segredo aleatório com pelo menos 32 caracteres; o servidor se recusa a iniciar com a chave de exemplo. Mantenha esse arquivo privado; ele já está no `.gitignore`.

Ainda em `backend/`, instale as dependências e crie as tabelas no banco:

```powershell
npm install
npm run prisma:generate
npm run db:deploy
```

`npm run db:deploy` aplica a migration inicial que já acompanha o projeto (`prisma/migrations/20261201000000_init/`). Quando você alterar o schema durante o desenvolvimento, crie novas migrations com `npm run db:migrate -- --name nome_da_mudanca`.

Inicie o servidor de desenvolvimento:

```powershell
npm run dev
```

A API fica em `http://localhost:3000`. Teste `http://localhost:3000/api/health` no navegador; deve retornar JSON com `status: "ok"`.

## Instalar e iniciar o frontend

Abra um **segundo terminal** no VS Code. Começando na raiz do projeto:

```powershell
cd .\frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Acesse o endereço que o Vite mostrar (normalmente `http://localhost:5173`). O `frontend/.env` usa `VITE_API_URL=http://localhost:3000/api`. Se a API estiver em outro endereço, ajuste essa variável e reinicie o Vite.

Para validar o build de produção do frontend:

```powershell
npm run build
```

## Como testar no Insomnia ou Postman

Use `http://localhost:3000/api` como base. O cadastro e login devolvem um JWT. Para as rotas protegidas, crie um header `Authorization` com o valor `Bearer SEU_TOKEN`. No Postman, a aba **Authorization** também permite selecionar **Bearer Token**.

### 1. Criar uma conta

- Método: `POST`
- URL: `/auth/register`
- Body: JSON

```json
{
  "name": "Ana Exemplo",
  "email": "ana@example.com",
  "password": "senha-segura-123"
}
```

A resposta `201` contém `user` e `token`. A senha é armazenada como hash bcrypt; não há endpoint para consultar o hash.

### 2. Entrar

- Método: `POST`
- URL: `/auth/login`
- Body JSON: `{ "email": "ana@example.com", "password": "senha-segura-123" }`

Use o token da resposta nas chamadas seguintes. `GET /auth/me` retorna o perfil do usuário autenticado. O logout do frontend remove o token salvo no navegador.

### 3. Criar uma despesa

- Método: `POST`
- URL: `/expenses`
- Header: `Authorization: Bearer SEU_TOKEN`
- Body JSON:

```json
{
  "description": "Mercado da semana",
  "amount": 125.5,
  "category": "ALIMENTACAO",
  "date": "2026-11-18",
  "status": "PENDING",
  "notes": "Compra de mercado"
}
```

Categorias aceitas: `ALIMENTACAO`, `TRANSPORTE`, `SAUDE`, `EDUCACAO`, `LAZER`, `MORADIA`, `COMPRAS`, `OUTROS`. Situações aceitas: `PAID` e `PENDING`.

### Endpoints principais

| Método | Endpoint | Autenticação | Descrição |
| --- | --- | --- | --- |
| GET | `/api/health` | Não | Verifica se a API está ativa |
| POST | `/api/auth/register` | Não | Cadastra usuário |
| POST | `/api/auth/login` | Não | Autentica e devolve JWT |
| GET | `/api/auth/me` | Sim | Consulta o usuário do token |
| GET | `/api/expenses?month=2026-11&category=ALIMENTACAO&status=PENDING` | Sim | Lista despesas do usuário com filtros opcionais |
| POST | `/api/expenses` | Sim | Cria despesa |
| PATCH | `/api/expenses/:id` | Sim | Edita uma despesa própria |
| DELETE | `/api/expenses/:id` | Sim | Exclui uma despesa própria |
| GET | `/api/expenses/dashboard?month=2026-11` | Sim | Retorna totais pagos, pendentes, total e recentes |
| GET | `/api/closed-months` | Sim | Lista meses encerrados do usuário |
| POST | `/api/closed-months` | Sim | Encerra mês com body `{ "month": "2026-11" }` |

As respostas de erro usam códigos HTTP apropriados. Operações em despesas de mês encerrado retornam `409 Conflict` com explicação. Um token ausente, inválido ou expirado retorna `401`.

## Regra de encerramento mensal

O modelo `ClosedMonth` associa o mês (`YYYY-MM`) ao usuário que o encerrou. A API confere o proprietário e verifica o fechamento no backend ao criar, editar ou excluir despesas. Depois de encerrado, o mês não aceita novos lançamentos nem alterações/exclusões. O usuário do token só consegue ver e administrar os próprios registros. O backend usa transações e bloqueio consultivo do PostgreSQL para coordenar fechamento e alterações concorrentes do mesmo mês.

## Ver os dados no banco

Depois de aplicar as migrations, pode-se consultar as tabelas `User`, `Expense` e `ClosedMonth` com pgAdmin ou outro cliente PostgreSQL. Não compartilhe resultados contendo e-mails reais ou outras informações pessoais. Para conferir o estado das migrations no terminal do backend, use `npx prisma migrate status`.

## Publicação (preparada, ainda não publicada)

### API e PostgreSQL no Render

1. Envie o projeto para um repositório Git privado ou público sem `.env` e `node_modules`.
2. No Render, crie um Blueprint apontando para `render.yaml`. Ele descreve a API, o PostgreSQL, a geração do Prisma Client e a aplicação da migration.
3. Informe `FRONTEND_URL` quando o Render solicitar as variáveis manuais (pode ajustar depois). O Blueprint gera `JWT_SECRET` e liga `DATABASE_URL` ao banco criado.
4. Aguarde o deploy e teste `/api/health` no domínio público da API.

### Frontend na Vercel

1. Importe o mesmo repositório na Vercel e escolha `frontend` como Root Directory.
2. Build command: `npm run build`; Output Directory: `dist`.
3. Defina `VITE_API_URL` como a URL pública da API seguida de `/api`.
4. Faça o deploy e atualize `FRONTEND_URL` do backend com o domínio HTTPS da Vercel.
5. Atualize `FRONTEND_URL` do serviço Render com o domínio HTTPS da Vercel, faça novo deploy da API e teste cadastro, login e despesas.

Não publique até conferir que nenhum `.env` ou segredo foi incluído no Git. Em produção, use HTTPS e restrinja CORS ao domínio final.

## Observação de segurança sobre a auditoria

A atividade exige Prisma 7.10.0 exatamente. Não atualize `prisma` ou `@prisma/client` para outra versão sem autorização do professor. O npm reportou alertas altos na árvore de dependências da CLI Prisma 7.10.0; a atualização automática indicada pelo npm sai da versão pedida. Reveja os avisos com `npm audit` e consulte o professor antes de qualquer alteração incompatível.
