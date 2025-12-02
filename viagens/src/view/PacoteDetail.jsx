import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Card, Button, Text, ActivityIndicator } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';
import { getPackageById } from '../service/MockService';
import { useFocusEffect } from '@react-navigation/native';

export default function PacoteDetail({ route, navigation }){
  const { id, isMock } = route.params || {};
  const [pacote, setPacote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    if (!id) {
        navigation.goBack();
    }
  }, [id]);

  const load = async ()=>{
    if(id) {
        setLoading(true);
        let p;
        if (isMock) {
            p = await getPackageById(id);
        } else {
            p = await PackageController.getPackage(id);
        }
        setPacote(p);
        setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [id, isMock])
  );

  if(loading) return <ActivityIndicator animating={true} style={{flex: 1, justifyContent: 'center'}} />;
  if(!pacote) return <View style={styles.container}><Text>Pacote não encontrado.</Text></View>;

  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <Card style={styles.card}>
        <Card.Title title={pacote.destination} />
        {pacote.image && <Image source={{ uri: pacote.image }} style={styles.image} />}
        <Card.Content>
          <Text>{pacote.description}</Text>
          <Text style={styles.price}>R$ {pacote.price.toFixed(2)}</Text>
        </Card.Content>
        <Card.Actions>
          <Button mode="contained" onPress={()=> navigation.navigate('CotacaoCompra', { 
            id: pacote.id, 
            isMock: isMock,
            packageData: pacote 
          })}>Comprar</Button>
        </Card.Actions>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({ 
    container:{ flex:1, padding:12 }, 
    card:{ padding:8 }, 
    price:{ marginTop:8, fontWeight:'bold' },
    image: {
        height: 200,
        marginBottom: 10,
    }
});
