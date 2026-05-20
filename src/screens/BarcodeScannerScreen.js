import { useState } from 'react';
import { View, Text, Button, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';

export default function BarcodeScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // CP3 - Captura a localização atual do dispositivo.
  // Retorna { latitude, longitude } ou null se não for possível obter.
  async function captureCurrentLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permissão negada',
          'Sem a permissão de localização, o produto será salvo sem GPS.'
        );
        return null;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});

      return {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };
    } catch (error) {
      console.error('Erro ao capturar localização:', error);
      Alert.alert('Erro', 'Não foi possível capturar a localização.');
      return null;
    }
  }

  async function handleBarcodeScanned({ data }) {
    if (scanned) return;

    setScanned(true);
    setLoadingLocation(true);

    // CP3 - Fluxo:
    // 1. Capturar o código (já temos em "data")
    // 2. Capturar a localização atual
    // 3. Enviar código + localização para a HomeScreen
    const location = await captureCurrentLocation();

    setLoadingLocation(false);

    Alert.alert('Código lido', data, [
      {
        text: 'OK',
        onPress: () => {
          navigation.navigate('Home', {
            scannedBarcode: data,
            scannedLocation: location, // pode ser null se permissão for negada
          });
        },
      },
    ]);
  }

  if (!permission) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Text>Carregando permissões da câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 20, marginBottom: 20, textAlign: 'center' }}>
          Precisamos da permissão da câmera para ler o código de barras.
        </Text>

        <Button title="Permitir acesso à câmera" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />
      </View>

      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 20, marginBottom: 10 }}>
          Leitor de Código de Barras
        </Text>

        <Text style={{ marginBottom: 20 }}>
          Aponte a câmera para um código de barras.
        </Text>

        {loadingLocation && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <ActivityIndicator />
            <Text style={{ marginLeft: 10 }}>Capturando localização...</Text>
          </View>
        )}

        {scanned && !loadingLocation && (
          <Button
            title="Ler novamente"
            onPress={() => {
              setScanned(false);
            }}
          />
        )}
      </View>
    </View>
  );
}
