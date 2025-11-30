import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { useAuth } from './components/authProvider/AuthProvider';

export default function Logout({ navigation }){
  const { logout } = useAuth();

  useEffect(()=>{
    const doLogout = async ()=>{
      await logout();
      navigation.navigate('Login');
    }
    doLogout();
  },[]);

  return (
    <View style={styles.container}>
      <Text>Saindo...</Text>
    </View>
  )
}

const styles = StyleSheet.create({ container:{ flex:1, justifyContent:'center', alignItems:'center' } });
