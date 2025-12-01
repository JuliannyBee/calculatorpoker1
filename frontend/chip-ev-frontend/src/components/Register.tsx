import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import Footer from './Footer';

const Register = () => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validações
    if (!email || !password || !confirmPassword) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Salva o token no localStorage
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        // Redireciona para a página principal
        navigate('/');
      } else {
        setError(data.error || 'Erro ao criar conta. Tente novamente.');
      }
    } catch (err) {
      setError('Erro de conexão. Verifique se o servidor está rodando.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "p-3 rounded-xl bg-white/15 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition duration-300 shadow-inner w-full text-sm sm:text-base";
  const buttonClass = "mt-4 py-3 rounded-xl bg-cyan-500/90 hover:bg-cyan-400 transition font-semibold text-black shadow-lg hover:shadow-cyan-400/50 disabled:opacity-50 disabled:cursor-not-allowed w-full text-sm sm:text-base";
  // MUDANÇAS: max-w-sm para mobile, md:max-w-md para tablet. max-h-[80vh] e overflow-y-auto garantindo o limite de altura.
  const cardClass = "relative z-10 flex flex-col items-center p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl shadow-cyan-500/10 max-w-sm md:max-w-md w-full mx-6 sm:mx-auto max-h-[80vh] transition-all duration-500 overflow-y-auto";

  return (
    <div
      // AJUSTE: Aumentando o padding vertical (py-12) para que o 80vh seja visível e não fique colado no topo/base
      className="relative flex flex-col items-center justify-center min-h-screen bg-cover bg-center font-sans py-12 pb-20 sm:pb-24"
      style={{ backgroundImage: "url('/bg.png')" }}
    >
      {/* Overlay para escurecer o fundo */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Conteúdo principal com animação */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={cardClass}
      >
        {/* Logo */}
        <img
          src="/icon.png"
          alt="ChipEV Logo"
          className="w-16 h-16 sm:w-20 sm:h-20 mb-4 drop-shadow-[0_0_25px_#00ffff90] animate-pulse-slow"
        />

        {/* Título */}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-wider mb-2">
          <span className="text-cyan-400">Chip</span> EV
        </h1>
        
        <p className="text-gray-300 text-xs sm:text-sm mb-6 text-center italic px-2">
          Crie sua conta para começar
        </p>

        {/* Formulário de Cadastro */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            required
            disabled={isLoading}
          />
          <input
            type="password"
            placeholder="Senha (mínimo 6 caracteres)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            required
            disabled={isLoading}
            minLength={6}
          />
          <input
            type="password"
            placeholder="Confirmar Senha"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
            required
            disabled={isLoading}
            minLength={6}
          />

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm font-medium text-red-300 p-2 bg-red-800/50 rounded"
            >
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            className={buttonClass}
            disabled={isLoading || !email || !password || !confirmPassword}
          >
            {isLoading ? 'Criando conta...' : 'Criar Conta'}
          </button>
        </form>

        {/* Link para login */}
        <p className="mt-4 text-sm text-gray-400 text-center px-2">
          Já tem uma conta?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-cyan-400 hover:text-cyan-300 transition font-semibold"
          >
            Fazer login
          </button>
        </p>
      </motion.div>

      {/* Rodapé Futurista */}
      <Footer />

      {/* CSS customizado para animação de pulso da logo */}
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

export default Register;

