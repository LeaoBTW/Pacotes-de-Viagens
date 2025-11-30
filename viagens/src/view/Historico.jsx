import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';
import theme from './styles/theme';

export default function Historico(){
  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <Card style={styles.card}>
        <Card.Title title="Histórico" />
        <Card.Content>
          <Text>Nenhuma compra registrada</Text>
        </Card.Content>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({ container:{ flex:1, padding:12 }, card:{ padding:8, backgroundColor: theme.colors.surface } });
