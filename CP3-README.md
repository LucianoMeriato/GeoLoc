# CP3 - Geolocalização

Funcionalidade de captura de GPS adicionada ao protótipo de leitura de código de barras.

## O que foi feito

Implementação dos 4 requisitos do desafio:

1. **Capturar o código** — feito no `BarcodeScannerScreen.js` via `CameraView` do `expo-camera` (já existia).
2. **Capturar a localização atual** — adicionada captura via `expo-location` no mesmo fluxo do scan.
3. **Enviar código + localização para a HomeScreen** — propagado via `navigation.navigate('Home', { scannedBarcode, scannedLocation })`.
4. **Salvar o produto no Firebase com o campo `location`** — `HomeScreen.js` inclui `location` no objeto enviado para `createProduct()`/`updateProduct()`.

## Arquivos alterados

- `src/screens/BarcodeScannerScreen.js` — adicionada captura de GPS após o scan
- `src/screens/HomeScreen.js` — recebe `scannedLocation` via route params, salva e exibe a localização
- `app.json` — plugin `expo-location` + permissões iOS/Android
- `package.json` — dependência `expo-location`

## Formato do produto no Firebase Realtime Database

```json
{
  "name": "Coca-Cola 2L",
  "price": "9.90",
  "barcode": "7891234567890",
  "location": {
    "latitude": -23.55052,
    "longitude": -46.633308
  }
}
```

Se a permissão de localização for negada pelo usuário, o campo `location` é salvo como `null` (o app continua funcionando).

## Como rodar

```bash
npm install
npx expo install expo-location   # garante a versão correta para o SDK
npx expo start
```

Abra no Expo Go (no celular físico, pois precisa de GPS) e leia um código de barras. A localização será capturada automaticamente e gravada no Firebase junto com o produto.

## Configuração do Firebase

Preencher `src/firebase/config.js` com as credenciais do projeto Firebase do grupo (Realtime Database habilitado).
