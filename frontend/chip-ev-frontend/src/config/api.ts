// Configuração da URL da API
// Em desenvolvimento, usa localhost
// Em produção (app), você precisará configurar a URL do seu servidor

// Verifica se está rodando no Capacitor (app mobile)
const isCapacitor = () => {
  return !!(window as any).Capacitor;
};

const getApiUrl = () => {
  // Se estiver rodando no Capacitor (app mobile)
  if (isCapacitor()) {
    // Para produção, substitua pela URL do seu servidor backend
    // Exemplo: 'https://seu-servidor.com/api'
    // IMPORTANTE: Configure esta URL antes de gerar o APK!
    return import.meta.env.VITE_API_URL || 'https://seu-servidor.com/api';
  }
  
  // Para desenvolvimento local (web)
  if (import.meta.env.DEV) {
    return 'http://localhost:3333/api';
  }
  
  // Para produção web (se necessário)
  return import.meta.env.VITE_API_URL || 'http://localhost:3333/api';
};

export const API_URL = getApiUrl();

