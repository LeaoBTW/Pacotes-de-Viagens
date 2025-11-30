import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Card, Button, Text } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';

export default function PacotesList({ navigation }){
  const [pacotes, setPacotes] = useState([]);

  const load = async ()=>{
    const data = await PackageController.listPackages();
    setPacotes(data || []);
  }

  useEffect(()=>{ load(); }, []);

  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <FlatList
        data={pacotes}
        keyExtractor={(item)=>String(item.id)}
        renderItem={({item})=> (
          <Card style={styles.card}>
            <Card.Title title={item.title} />
            <Card.Content>
              <Text>{item.description}</Text>
              <Text>R$ {item.price}</Text>
            </Card.Content>
            <Card.Actions>
              <Button onPress={()=> navigation.navigate('PacoteDetail', { id: item.id })}>Ver</Button>
            </Card.Actions>
          </Card>
        )}
      />
      <Button mode="contained" onPress={()=> navigation.navigate('AreaAgente') } style={styles.fab}>Área do Agente</Button>
    </View>
  )
}

const styles = StyleSheet.create({
  container:{ flex:1, padding: 12 },
  card:{ marginBottom:10, padding: 8, backgroundColor: theme.colors.surface },
  fab:{ marginTop: 12 }
});
