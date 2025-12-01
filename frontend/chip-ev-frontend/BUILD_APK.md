# Guia para Gerar APK do Chip EV

Este guia explica como transformar o aplicativo React em um APK Android usando Capacitor.

## 📋 Pré-requisitos

1. **Node.js** (v18 ou superior)
2. **Java JDK 17 ou superior** - [Download](https://www.oracle.com/java/technologies/downloads/)
3. **Android Studio** - [Download](https://developer.android.com/studio)
4. **Android SDK** (instalado via Android Studio)

### Configurar Variáveis de Ambiente

Adicione ao seu `PATH`:
- `JAVA_HOME` - caminho para o JDK
- `ANDROID_HOME` - caminho para o Android SDK (geralmente em `%LOCALAPPDATA%\Android\Sdk`)

## 🚀 Passo a Passo

### 1. Build do Frontend

Primeiro, faça o build do projeto React:

```bash
cd frontend/chip-ev-frontend
npm run build
```

### 2. Inicializar Capacitor (Primeira vez apenas)

```bash
npx cap init
```

Quando solicitado:
- **App name**: Chip EV
- **App ID**: com.chipev.app
- **Web dir**: dist

### 3. Adicionar Plataforma Android

```bash
npx cap add android
```

### 4. Sincronizar com Android

```bash
npm run android:sync
```

Este comando:
- Faz o build do frontend
- Sincroniza os arquivos com o projeto Android
- Copia os assets necessários

### 5. Abrir no Android Studio

```bash
npm run android:open
```

Ou manualmente:
```bash
npx cap open android
```

### 6. Configurar o Projeto no Android Studio

1. Abra o Android Studio
2. Aguarde o Gradle sincronizar
3. Configure o SDK mínimo (recomendado: API 24 - Android 7.0)

### 7. Configurar a URL da API

**IMPORTANTE**: Antes de gerar o APK, você precisa configurar a URL do backend:

1. Edite `src/config/api.ts`
2. Substitua `'https://seu-servidor.com/api'` pela URL real do seu backend
3. Ou configure uma variável de ambiente

### 8. Gerar APK de Debug (Teste)

No Android Studio:
1. Vá em **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Aguarde a compilação
3. O APK estará em: `android/app/build/outputs/apk/debug/app-debug.apk`

Ou via linha de comando:
```bash
cd android
./gradlew assembleDebug
```

O APK estará em: `android/app/build/outputs/apk/debug/app-debug.apk`

### 9. Gerar APK de Release (Produção)

#### 9.1. Criar Keystore (Primeira vez)

```bash
keytool -genkey -v -keystore chip-ev-release.keystore -alias chip-ev -keyalg RSA -keysize 2048 -validity 10000
```

Guarde a senha e as informações em local seguro!

#### 9.2. Configurar o Keystore

1. Copie o arquivo `chip-ev-release.keystore` para a pasta `android/app/`
2. Crie o arquivo `android/keystore.properties`:

```properties
storePassword=sua_senha_aqui
keyPassword=sua_senha_aqui
keyAlias=chip-ev
storeFile=chip-ev-release.keystore
```

3. Edite `android/app/build.gradle` e adicione no início:

```gradle
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

E configure o `buildTypes`:

```gradle
android {
    ...
    signingConfigs {
        release {
            if (keystorePropertiesFile.exists()) {
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
                storeFile file(keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
            }
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

#### 9.3. Gerar APK de Release

No Android Studio:
1. Vá em **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Selecione **release**
3. O APK estará em: `android/app/build/outputs/apk/release/app-release.apk`

Ou via linha de comando:
```bash
cd android
./gradlew assembleRelease
```

## 🔧 Comandos Úteis

```bash
# Build e sincronizar
npm run android:sync

# Abrir no Android Studio
npm run android:open

# Build de debug
npm run android:build

# Build de release
npm run android:build:release
```

## 📱 Testar o APK

### Emulador Android

1. Abra o Android Studio
2. Crie um emulador: **Tools** → **Device Manager** → **Create Device**
3. Execute: **Run** → **Run 'app'**

### Dispositivo Físico

1. Ative **Opções do Desenvolvedor** no seu Android
2. Ative **Depuração USB**
3. Conecte via USB
4. Execute: **Run** → **Run 'app'**

### Instalar APK Manualmente

1. Transfira o arquivo `.apk` para o dispositivo
2. Permita instalação de fontes desconhecidas nas configurações
3. Toque no arquivo para instalar

## ⚠️ Importante

1. **Backend**: O app precisa de um backend rodando. Configure a URL em `src/config/api.ts`
2. **Permissões**: Verifique as permissões necessárias em `android/app/src/main/AndroidManifest.xml`
3. **Versão**: Atualize a versão em `android/app/build.gradle` antes de cada release
4. **Ícone**: Personalize o ícone do app em `android/app/src/main/res/`

## 🐛 Troubleshooting

### Erro: "SDK location not found"
Configure `ANDROID_HOME` no seu sistema.

### Erro: "Gradle sync failed"
Execute: `cd android && ./gradlew clean`

### Erro: "Build failed"
Verifique se o Java JDK está configurado corretamente.

### App não conecta ao backend
Verifique a URL da API em `src/config/api.ts` e as permissões de internet no `AndroidManifest.xml`.

## 📚 Recursos

- [Documentação Capacitor](https://capacitorjs.com/docs)
- [Documentação Android](https://developer.android.com/)

