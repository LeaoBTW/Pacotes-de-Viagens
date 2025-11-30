import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Button, Text } from 'react-native-paper';
import theme from './styles/theme';

export default function CotacaoCompra({ route, navigation }){
  const { id } = route.params || {};
  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <Card style={styles.card}>
        <Card.Title title="Cotação & Compra" />
        <Card.Content>
          <Text>Implementar cálculo de cotação e formulário de compra para o pacote {id}</Text>
        </Card.Content>
        <Card.Actions>
          <Button mode="contained">Finalizar Compra</Button>
        </Card.Actions>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({ container:{ flex:1, padding:12 }, card:{ padding:8 } });
