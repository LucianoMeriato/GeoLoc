import { useEffect, useState } from "react";
import { View, Text, TextInput, Button, Alert, FlatList } from "react-native";
import {
  createProduct,
  getProducts,
  deleteProduct,
  updateProduct,
} from "../firebase/productService";

export default function HomeScreen({ navigation, route }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [barcode, setBarcode] = useState("");
  // CP3 - estado para armazenar a localização capturada junto com o scan
  const [location, setLocation] = useState(null);
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);

  async function loadProducts() {
    try {
      const productList = await getProducts();
      setProducts(productList);
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível carregar os produtos.");
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (route.params?.scannedBarcode) {
      setBarcode(String(route.params.scannedBarcode));
    }

    // CP3 - HomeScreen recebe a localização capturada na BarcodeScannerScreen
    if (route.params?.scannedLocation) {
      setLocation(route.params.scannedLocation);
    }
  }, [route.params?.scannedBarcode, route.params?.scannedLocation]);

  function clearForm() {
    setName("");
    setPrice("");
    setBarcode("");
    setLocation(null); // CP3 - limpa a localização junto com o resto do formulário
    setEditingProductId(null);
  }

  async function handleSaveProduct() {
    if (!name.trim() || !price.trim()) {
      Alert.alert("Atenção", "Preencha nome e preço do produto.");
      return;
    }

    // CP3 - objeto salvo no Firebase agora inclui o campo "location".
    // Formato exatamente como o professor especificou no PDF:
    // {
    //   name: "Nome do Produto",
    //   price: "10.00",
    //   barcode: "7891234567890",
    //   location: { latitude: -23.55052, longitude: -46.633308 }
    // }
    const productData = {
      name: name.trim(),
      price: price.trim(),
      barcode: barcode ? String(barcode).trim() : "",
      location: location, // pode ser null se a permissão de GPS foi negada
    };

    try {
      if (editingProductId) {
        await updateProduct(editingProductId, productData);
        Alert.alert("Sucesso", "Produto atualizado com sucesso!");
      } else {
        await createProduct(productData);
        Alert.alert("Sucesso", "Produto cadastrado com sucesso!");
      }

      clearForm();
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível salvar o produto.");
    }
  }

  function handleEditProduct(product) {
    setName(product.name || "");
    setPrice(product.price || "");
    setBarcode(product.barcode || "");
    setLocation(product.location || null); // CP3
    setEditingProductId(product.id);
  }

  function handleCancelEdit() {
    clearForm();
  }

  async function handleDeleteProduct(productId) {
    const confirmDelete = window.confirm(
      "Tem certeza que deseja excluir este produto?",
    );

    if (!confirmDelete) return;

    try {
      await deleteProduct(productId);

      if (editingProductId === productId) {
        clearForm();
      }

      Alert.alert("Sucesso", "Produto excluído com sucesso!");
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível excluir o produto.");
    }
  }

  function handleOpenScanner() {
    navigation.navigate("BarcodeScanner");
  }

  // CP3 - helper para formatar a localização na UI
  function formatLocation(loc) {
    if (!loc || loc.latitude == null || loc.longitude == null) {
      return "Não informada";
    }
    return `${loc.latitude.toFixed(6)}, ${loc.longitude.toFixed(6)}`;
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, marginTop: 40, marginBottom: 20 }}>
        Bem-vindo!
      </Text>

      <View style={{ marginBottom: 20 }}>
        <Button title="Ler código de barras" onPress={handleOpenScanner} />
      </View>

      <TextInput
        placeholder="Nome do produto"
        value={name}
        onChangeText={setName}
        style={{
          borderWidth: 1,
          marginBottom: 10,
          padding: 10,
          borderRadius: 5,
        }}
      />

      <TextInput
        placeholder="Preço"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        style={{
          borderWidth: 1,
          marginBottom: 10,
          padding: 10,
          borderRadius: 5,
        }}
      />

      <TextInput
        placeholder="Código de barras"
        value={barcode}
        onChangeText={setBarcode}
        style={{
          borderWidth: 1,
          marginBottom: 10,
          padding: 10,
          borderRadius: 5,
        }}
      />

      {/* CP3 - exibe a localização capturada no scan, antes do save */}
      <View
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          backgroundColor: "#f5f5f5",
          padding: 10,
          borderRadius: 5,
          marginBottom: 20,
        }}
      >
        <Text style={{ fontWeight: "bold", marginBottom: 4 }}>
          Localização capturada:
        </Text>
        <Text>{formatLocation(location)}</Text>
      </View>

      <Button
        title={editingProductId ? "Atualizar produto" : "Cadastrar produto"}
        onPress={handleSaveProduct}
      />

      {editingProductId && (
        <View style={{ marginTop: 10 }}>
          <Button title="Cancelar edição" onPress={handleCancelEdit} />
        </View>
      )}

      <Text style={{ fontSize: 20, marginTop: 30, marginBottom: 10 }}>
        Produtos cadastrados
      </Text>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text>Nenhum produto cadastrado.</Text>}
        renderItem={({ item }) => (
          <View
            style={{
              borderWidth: 1,
              borderRadius: 5,
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Text>Nome: {item.name}</Text>
            <Text>Preço: {item.price}</Text>
            <Text>Código de barras: {item.barcode || "Não informado"}</Text>
            {/* CP3 - mostra a localização salva junto com cada produto */}
            <Text>Localização: {formatLocation(item.location)}</Text>

            <View style={{ marginTop: 10 }}>
              <Button title="Editar" onPress={() => handleEditProduct(item)} />
            </View>

            <View style={{ marginTop: 10 }}>
              <Button
                title="Excluir"
                onPress={() => handleDeleteProduct(item.id)}
              />
            </View>
          </View>
        )}
      />

      <View style={{ marginTop: 20 }}>
        <Button title="Sair" onPress={() => navigation.navigate("Login")} />
      </View>
    </View>
  );
}
