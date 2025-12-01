import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, Image } from 'react-native';
import { Card, Button, Text, ActivityIndicator } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from './components/authProvider/AuthProvider';

export default function PacotesList({ navigation }){
  const [pacotes, setPacotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { perfil } = useAuth();

  const load = async ()=>{
    setLoading(true);
    const data = await PackageController.listPackages();
    setPacotes(data || []);
    setLoading(false);
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  if (loading) {
    return <ActivityIndicator animating={true} style={{flex: 1, justifyContent: 'center'}} />;
  }

  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <FlatList
        data={pacotes}
        keyExtractor={(item)=>String(item.id)}
        renderItem={({item})=> (
          <Card style={styles.card}>
            <Card.Title title={item.destination} />
            {item.image && <Image source={{ uri: item.image }} style={styles.image} />}
            <Card.Content>
              <Text>{item.description}</Text>
              <Text>R$ {item.price.toFixed(2)}</Text>
            </Card.Content>
            <Card.Actions>
              <Button onPress={()=> navigation.navigate('PacoteDetail', { id: item.id })}>Ver Detalhes</Button>
            </Card.Actions>
          </Card>
        )}
      />
      {perfil === 'AGENTE' && (
        <Button mode="contained" onPress={()=> navigation.navigate('AreaAgente') } style={styles.fab}>Área do Agente</Button>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container:{ flex:1, padding: 12 },
  card:{ marginBottom:10, padding: 8, backgroundColor: theme.colors.surface },
  fab:{ marginTop: 12 },
  image: {
    height: 150,
    marginBottom: 10,
  }
});
