import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Button, Text } from 'react-native-paper';
import { useAuth } from './components/authProvider/AuthProvider';
import theme from './styles/theme';

export default function Perfil(){
  const { logado, nome, logout } = useAuth();

  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <Card style={styles.card}>
        <Card.Title title="Perfil" />
        <Card.Content>
          <Text>Nome: {nome || logado?.nome}</Text>
          <Text>E-mail: {logado?.email}</Text>
          <Text>Perfil: {logado?.perfil}</Text>
        </Card.Content>
        <Card.Actions>
          <Button mode="contained" onPress={logout}>Sair</Button>
        </Card.Actions>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({ container:{ flex:1, padding:12 }, card:{ padding:8, backgroundColor: theme.colors.surface } });
