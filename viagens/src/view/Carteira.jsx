import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Button, Text, TextInput } from 'react-native-paper';
import theme from './styles/theme';

export default function Carteira(){
  const [deposit, setDeposit] = useState('');

  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <Card style={styles.card}>
        <Card.Title title="Carteira" />
        <Card.Content>
          <Text>Saldo disponível: R$ 0,00</Text>
        </Card.Content>
        <Card.Actions>
          <TextInput label="Valor a depositar" value={deposit} onChangeText={setDeposit} style={{flex:1}} />
          <Button mode="contained" onPress={()=>{ setDeposit(''); }}>Depositar</Button>
        </Card.Actions>
      </Card>
      <Card style={styles.card}>
        <Card.Title title="Extrato" />
        <Card.Content>
          <Text>Nenhuma movimentação</Text>
        </Card.Content>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({ container:{ flex:1, padding:12 }, card:{ marginBottom:12, padding:8, backgroundColor: theme.colors.surface } });
