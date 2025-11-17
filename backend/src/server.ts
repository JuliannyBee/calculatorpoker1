import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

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


const PORT = process.env.PORT ? Number(process.env.PORT) : 3333;
app.listen(PORT, () => console.log(`Backend: Server listening on http://localhost:${PORT}`));