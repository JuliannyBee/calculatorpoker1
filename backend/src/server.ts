import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const app = express();
app.use(cors());
app.use(express.json());

// Chave secreta para JWT (em produção, use uma variável de ambiente)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Simulação de banco de dados em memória (em produção, use um banco real)
// Para demonstração, criamos um usuário padrão
const users: Array<{ id: number; email: string; password: string }> = [];

// Inicializa com um usuário de teste (senha: "senha123")
async function initializeUsers() {
  const hashedPassword = await bcrypt.hash('senha123', 10);
  users.push({
    id: 1,
    email: 'teste@teste.com',
    password: hashedPassword,
  });
}

initializeUsers();

// Função auxiliar para parsear valores que podem vir como porcentagem ("35%") ou decimal (0.35)
function parseProb(x: number | string) {
  if (typeof x === 'number') return x;
  if (typeof x === 'string' && x.trim().endsWith('%')) {
    const p = parseFloat(x.trim().slice(0, -1));
    // Retorna decimal (ex: 35 -> 0.35)
    return isNaN(p) ? NaN : p / 100; 
  }
  const parsed = parseFloat(String(x));
  return isNaN(parsed) ? NaN : parsed;
}

// POST /api/call-ev (Mantendo a rota original, mas renomeada para clareza)
app.post('/api/call-ev', (req, res) => {
  const { pot, betToCall, winProb } = req.body;

  const P = Number(pot);
  const B = Number(betToCall);
  const p = parseProb(winProb); // Probabilidade de vitória (decimal, 0 a 1)

  if (!isFinite(P) || !isFinite(B) || !isFinite(p) || p < 0 || p > 1) {
    return res.status(400).json({ error: 'Invalid input. pot, betToCall must be numbers and winProb as decimal (0-1) or percentage (e.g. 0.35 or "35%")' });
  }

  // EV(call) = p * (P + B) - (1 - p) * B
  const ev = p * (P + B) - (1 - p) * B;
  const explanation = `EV(call) = p*(P+B) - (1-p)*B = ${p}*${P + B} - ${1 - p}*${B} = ${ev.toFixed(2)}`;

  res.json({ ev, isPositive: ev > 0, explanation });
});

// NOVO: POST /api/shove-ev
app.post('/api/shove-ev', (req, res) => {
    // P = Pote, B = Shove (Bet), FE = Fold Equity, Eq = Equity se Call
    const { pot, shove, foldEquity, equityIfCalled } = req.body;

    const P = Number(pot);
    const B = Number(shove);
    const FE = parseProb(foldEquity); // Fold Equity (decimal, 0 a 1)
    const Eq = parseProb(equityIfCalled); // Equity se Call (decimal, 0 a 1)

    if (!isFinite(P) || !isFinite(B) || !isFinite(FE) || !isFinite(Eq) || P < 0 || B < 0 || FE < 0 || FE > 1 || Eq < 0 || Eq > 1) {
        return res.status(400).json({ error: 'Invalid input. Check pot/shove numbers and probabilities (Fold Equity/Equity if Called) between 0% and 100%.' });
    }

    // 1. Cálculo do EV se o oponente pagar (EV_call)
    // EV_call = (Eq * (P + B)) - ((1 - Eq) * B)
    const EV_call = (Eq * (P + B)) - ((1 - Eq) * B);
    
    // 2. Cálculo do EV total do Shove
    // EV_shove = (FE * P) + ((1 - FE) * EV_call)
    const ev = (FE * P) + ((1 - FE) * EV_call);

    const explanation = `EV(shove) = (FE * P) + ((1 - FE) * EV_call)\nEV_call = ${EV_call.toFixed(2)}\nEV_shove = ${ev.toFixed(2)}`;

    res.json({ ev, isPositive: ev > 0, explanation });
});

// Middleware para verificar token JWT
const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso não fornecido' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido ou expirado' });
    }
    (req as any).user = user;
    next();
  });
};

// POST /api/auth/register - Registro de novo usuário
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    // Verifica se o usuário já existe
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Cria novo usuário
    const newUser = {
      id: users.length + 1,
      email,
      password: hashedPassword,
    };

    users.push(newUser);

    // Gera token JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      token,
      user: { id: newUser.id, email: newUser.email },
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/auth/login - Login de usuário
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    // Busca usuário
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Email ou senha inválidos' });
    }

    // Verifica senha
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou senha inválidos' });
    }

    // Gera token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/auth/me - Obter informações do usuário autenticado
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = (req as any).user;
  res.json({ user });
});


const PORT = process.env.PORT ? Number(process.env.PORT) : 3333;
app.listen(PORT, () => console.log(`Backend: Server listening on http://localhost:${PORT}`));