import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Footer from './Footer';

// Ícone de Informação (SVG sem classes de layout ou interação)
const InfoIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 text-cyan-400"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const CloseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-white cursor-pointer hover:text-red-400 transition"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const Home = () => {
  const navigate = useNavigate();
  
  // Estados tipados como string para os inputs
  const [pot, setPot] = useState<string>('');
  const [bet, setBet] = useState<string>('');
  
  // Campos para cálculo de Shove EV
  const [foldEquity, setFoldEquity] = useState<string>(''); // Probabilidade de oponentes foldarem (%)
  const [equityIfCalled, setEquityIfCalled] = useState<string>(''); // Sua Equidade se receber call (%)
  
  // Estado tipado para o resultado: pode ser null (inicial) ou number
  const [result, setResult] = useState<number | null>(null);
  
  // Estado tipado para controle de erro
  const [error, setError] = useState<string>('');

  // Estado para o pop-up de ajuda
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);

  /**
   * Calcula o Expected Value (EV) completo para uma jogada All-In/Shove,
   * incluindo o fator Fold Equity.
   */
  const calculateEV = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Converte e valida os inputs
    const P: number = parseFloat(pot);     // tamanho do pote (P)
    const B: number = parseFloat(bet);     // valor da aposta/shove (B)
    const FE_percent: number = parseFloat(foldEquity); // Fold Equity (%)
    const Eq_percent: number = parseFloat(equityIfCalled); // Equidade se Call (%)

    if (isNaN(P) || isNaN(B) || isNaN(FE_percent) || isNaN(Eq_percent) || P < 0 || B < 0 || FE_percent < 0 || FE_percent > 100 || Eq_percent < 0 || Eq_percent > 100) {
      setError('Por favor, insira valores numéricos válidos (Probabilidades entre 0 e 100).');
      setResult(null);
      return;
    }

    // Converte probabilidades para decimal
    const FE: number = FE_percent / 100;
    const Eq: number = Eq_percent / 100;

    // 1. Cálculo do EV se o oponente pagar (EV_call)
    // EV_call = (Eq * (P + B)) - ((1 - Eq) * B)
    const EV_call: number = (Eq * (P + B)) - ((1 - Eq) * B);
    
    // 2. Cálculo do EV total do Shove
    // EV_shove = (FE * P) + ((1 - FE) * EV_call)
    const ev: number = (FE * P) + ((1 - FE) * EV_call);
    
    setResult(ev);
  };

  // Determina a cor do resultado (Verde para +EV, Vermelho para -EV)
  const resultColor = result !== null ? (result >= 0 ? 'text-green-400' : 'text-red-400') : 'text-white';
  
  // Tipografia e design
  const inputClass = "p-3 rounded-xl bg-white/15 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition duration-300 shadow-inner w-full text-sm sm:text-base";
  const buttonClass = "mt-4 py-3 rounded-xl bg-cyan-500/90 hover:bg-cyan-400 transition font-semibold text-black shadow-lg hover:shadow-cyan-400/50 w-full text-sm sm:text-base";
  
  // MUDANÇAS: max-w-sm para mobile, md:max-w-md para tablet. max-h-[80vh] e overflow-y-auto garantindo o limite de altura.
  const cardClass = "relative z-10 flex flex-col items-center p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl shadow-cyan-500/10 max-w-sm md:max-w-md w-full mx-6 sm:mx-auto max-h-[80vh] transition-all duration-500 overflow-y-auto";
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };
  
  return (
    <div
      // AJUSTE: Aumentando o padding vertical (py-12) para que o 80vh seja visível e não fique colado no topo/base
      className="relative flex flex-col items-center justify-center min-h-screen bg-cover bg-center font-sans py-12 pb-20 sm:pb-24"
      style={{ backgroundImage: "url('/bg.png')" }} 
    >
      {/* Overlay para escurecer o fundo e dar efeito futurista */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Botão de Logout */}
      <button
        onClick={handleLogout}
        className="absolute top-4 right-4 z-20 px-3 py-2 sm:px-4 rounded-xl bg-red-500/90 hover:bg-red-400 transition font-semibold text-white shadow-lg text-sm sm:text-base"
      >
        Sair
      </button>

      {/* Conteúdo principal com animação inicial */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={cardClass}
      >
        {/* Ícone (Coloque o icon.png na pasta public) */}
        <img
          src="/icon.png"
          alt="ChipEV Logo"
          className="w-16 h-16 sm:w-20 sm:h-20 mb-4 drop-shadow-[0_0_25px_#00ffff90] animate-pulse-slow"
        />

        {/* Título da Aplicação e Botão de Ajuda */}
        <div className="flex items-center justify-center mb-2 flex-wrap gap-2 px-2">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-wider text-center">
            Shove <span className="text-cyan-400">EV Tool</span>
            </h1>
            {/* CORREÇÃO: Alinhamento vertical e estilo do botão de ajuda */}
            <button 
                onClick={() => setIsHelpOpen(true)}
                className="p-1 h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center rounded-lg bg-cyan-500/40 hover:bg-cyan-500/60 transition duration-300 flex-shrink-0"
            >
                <InfoIcon />
            </button>
        </div>
        
        {/* Descrição atualizada */}
        <p className="text-gray-300 text-xs sm:text-sm mb-6 text-center italic px-2">
          Calcule o Valor Esperado (EV) de jogadas All-In (Shoves) com Fold Equity.
        </p>

        {/* Formulário da Calculadora */}
        <form onSubmit={calculateEV} className="flex flex-col gap-4 w-full">
          <input
            type="number"
            step="any"
            placeholder="1. Tamanho do Pote (P)"
            value={pot}
            onChange={(e) => setPot(e.target.value)}
            className={inputClass}
          />
          <input
            type="number"
            step="any"
            placeholder="2. Valor do Shove (B)"
            value={bet}
            onChange={(e) => setBet(e.target.value)}
            className={inputClass}
          />
          <input
            type="number"
            step="any"
            placeholder="3. Fold Equity (%)"
            value={foldEquity}
            onChange={(e) => setFoldEquity(e.target.value)}
            className={inputClass}
          />
          <input
            type="number"
            step="any"
            placeholder="4. Equidade se Call (%)"
            value={equityIfCalled}
            onChange={(e) => setEquityIfCalled(e.target.value)}
            className={inputClass}
          />

          <button
            type="submit"
            className={buttonClass}
            // Apenas habilita se todos os campos tiverem algum valor
            disabled={!pot || !bet || !foldEquity || !equityIfCalled}
          >
            Calcular Shove EV
          </button>
        </form>

        {/* Exibição de Resultado ou Erro */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 text-sm font-medium text-yellow-300 p-2 bg-red-800/50 rounded"
          >
            {error}
          </motion.div>
        )}
        
        {/* 'result.toFixed(2)' é seguro aqui pois já checamos que 'result' não é null */}
        {result !== null && !error && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="mt-6 text-xl sm:text-2xl font-extrabold tracking-wide text-center px-2"
          >
            EV do Shove:{" "}
            <span className={resultColor}>
              {result.toFixed(2)} chips
            </span>
          </motion.div>
        )}
      </motion.div>

      {/* MODAL DE AJUDA */}
      {isHelpOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 z-30 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="bg-gray-800 border border-cyan-400/50 rounded-xl p-4 sm:p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl relative mx-2"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-xl font-bold text-cyan-400">O que é Shove EV?</h2>
              {/* Botão de fechar com fundo semi-transparente para melhor visibilidade e clique */}
              <button onClick={() => setIsHelpOpen(false)} className="p-1 rounded-md bg-white/10 hover:bg-white/20 transition flex-shrink-0">
                <CloseIcon />
              </button>
            </div>
            
            <p className="text-gray-200 text-xs sm:text-sm mb-4">
              O **Expected Value (EV)** de um All-in (Shove) é o lucro ou prejuízo médio que você espera a longo prazo.
            </p>

            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Fórmula Completa:</h3>
            <div className="bg-black/30 p-2 sm:p-3 rounded-lg overflow-x-auto text-xs sm:text-sm text-yellow-300 mb-4">
              <p>EV = (FE × P) + ((1 - FE) × EV_call)</p>
            </div>
            
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Significado dos Inputs:</h3>
            <ul className="text-gray-300 text-xs sm:text-sm space-y-2">
              <li>
                <span className="font-bold text-cyan-300">1. Pote (P):</span> O valor total do pote que você ganha se o oponente foldar.
              </li>
              <li>
                <span className="font-bold text-cyan-300">2. Shove (B):</span> O valor que você está arriscando (sua aposta/all-in).
              </li>
              <li>
                <span className="font-bold text-cyan-300">3. Fold Equity (FE):</span> Sua estimativa da probabilidade do oponente foldar (largar a mão).
              </li>
              <li>
                <span className="font-bold text-cyan-300">4. Equidade se Call (Eq):</span> Sua chance de ganhar a mão *se* o oponente pagar (geralmente calculada com software como Equilab).
              </li>
            </ul>

            <button
              onClick={() => setIsHelpOpen(false)}
              className="mt-6 py-2 px-4 rounded-xl bg-cyan-500/90 hover:bg-cyan-400 transition font-semibold text-black w-full text-sm sm:text-base"
            >
              Entendido
            </button>
          </motion.div>
        </motion.div>
      )}

      {/* Rodapé Futurista */}
      <Footer />
      
      {/* CSS customizado para animação de pulso sutil da logo */}
      <style>{`
        @keyframes pulse-slow {
          0%, 100% {
            filter: drop-shadow(0 0 15px #00ffff90);
          }
          50% {
            filter: drop-shadow(0 0 35px #00ffffcc);
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 4s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default Home;

