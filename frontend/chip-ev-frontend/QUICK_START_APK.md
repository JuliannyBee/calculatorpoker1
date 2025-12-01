# 🚀 Guia Rápido - Gerar APK

## Passos Rápidos

### 1. Instalar Dependências (se ainda não fez)
```bash
cd frontend/chip-ev-frontend
npm install
```

### 2. Build do Projeto
```bash
npm run build
```

### 3. Inicializar Capacitor (Primeira vez apenas)
```bash
npx cap init
```
- **App name**: Chip EV
- **App ID**: com.chipev.app  
- **Web dir**: dist

### 4. Adicionar Android
```bash
npx cap add android
```

### 5. Sincronizar
```bash
npx cap sync android
```

### 6. Abrir no Android Studio
```bash
npx cap open android
```

### 7. No Android Studio
1. Aguarde o Gradle sincronizar
2. Vá em **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
3. O APK estará em: `android/app/build/outputs/apk/debug/app-debug.apk`

## ⚠️ IMPORTANTE - Configurar Backend

Antes de gerar o APK, edite `src/config/api.ts` e configure a URL do seu backend:

```typescript
// Substitua esta linha:
return import.meta.env.VITE_API_URL || 'https://seu-servidor.com/api';

// Por algo como:
return import.meta.env.VITE_API_URL || 'https://api.seudominio.com/api';
```

Depois, faça o build novamente:
```bash
npm run build
npx cap sync android
```

## 📱 Testar

### Emulador
1. Crie um emulador no Android Studio
2. Clique em **Run** (▶️)

### Dispositivo Físico
1. Ative **Depuração USB** no Android
2. Conecte via USB
3. Clique em **Run** (▶️)

## 📚 Documentação Completa

Veja `BUILD_APK.md` para instruções detalhadas sobre:
- Configuração de keystore para release
- Troubleshooting
- Personalização do app

