import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Button, Text } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';

export default function PacoteDetail({ route, navigation }){
  const { id } = route.params || {};
  const [pacote, setPacote] = useState(null);

  useEffect(()=>{
    const load = async ()=>{
      const p = await PackageController.getPackage(id);
      setPacote(p);
    }
    load();
  },[id])

  if(!pacote) return null;

  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <Card style={styles.card}>
        <Card.Title title={pacote.title} />
        <Card.Content>
          <Text>{pacote.description}</Text>
          <Text style={styles.price}>R$ {pacote.price}</Text>
        </Card.Content>
        <Card.Actions>
          <Button mode="contained" onPress={()=> navigation.navigate('CotacaoCompra', { id: pacote.id })}>Comprar</Button>
        </Card.Actions>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({ container:{ flex:1, padding:12 }, card:{ padding:8 }, price:{ marginTop:8, fontWeight:'bold' } });
