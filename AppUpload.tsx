import React, { useState } from 'react';
import { Button, Image, View, StyleSheet, Alert, Text } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { storage } from './src/firebaseConfig'; 
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";


export default function App() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);


  // Função para escolher imagem da galeria
  const escolherImagemDaGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos da sua permissão para acessar a galeria.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Função para abrir a câmera
  const tirarFoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos da sua permissão para acessar a câmera.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const uploadImagem = async () => {
    if (!imageUri) {
      Alert.alert("Nenhuma imagem selecionada", "Por favor, escolha uma imagem primeiro.");
      return;
    }

    setIsUploading(true);

    try {
      // Usa fetch() para converter a imagem em Blob — funciona no Expo sem precisar de FileSystem
      const response = await fetch(imageUri);
      const blob = await response.blob();

      // Cria um nome único para o arquivo
      const nomeArquivo = `${Date.now()}.jpg`;
      const storageRef = ref(storage, 'images/' + nomeArquivo);

      // Envia o blob para o Firebase Storage
      console.log("Tentando upload para:", `images1/${nomeArquivo}`);
      console.log("Blob size:", blob.size, "type:", blob.type);
      const snapshot = await uploadBytes(storageRef, blob);
      // Obtém a URL de download a partir da referência do snapshot
      const downloadURL = await getDownloadURL(snapshot.ref);
      console.log('Arquivo disponível em', downloadURL); 

      Alert.alert("Upload concluído!", "Sua imagem foi enviada com sucesso!");
    } catch (error) {
      console.error("Erro no upload: ", error);
      Alert.alert("Erro no Upload", "Ocorreu um erro ao enviar sua imagem.");
    } finally {
      setIsUploading(false);
      setImageUri(null);
    }
  };

  return (
    <View style={styles.container}>

      <Button title="Escolher Imagem da Galeria" onPress={escolherImagemDaGaleria} />
      <View style={{ height: 10 }} />
      <Button title="Tirar Foto com a Câmera" onPress={tirarFoto} />

      {/* Exibe a imagem apenas se uma URI estiver definida */}
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        <View>
          <Text>Nenhuma imagem selecionada</Text>
        </View>
      )}

      <Button
        title={isUploading ? "Enviando..." : "Enviar para Firebase"}
        onPress={uploadImagem}
        disabled={!imageUri || isUploading} // Desabilita o botão se não houver imagem ou se estiver enviando
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  image: {
    width: 300,
    height: 300,
    marginTop: 20,
    borderRadius: 10,
  },
});
