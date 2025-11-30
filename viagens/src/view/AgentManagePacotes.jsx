import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Button, Text, TextInput, List } from 'react-native-paper';
import PackageController from '../mvc/controllers/PackageController';
import theme from './styles/theme';

export default function AgentManagePacotes(){
  const [pacotes, setPacotes] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [editingId, setEditingId] = useState(null);

  const load = async ()=>{
    const data = await PackageController.listPackages();
    setPacotes(data || []);
  }

  useEffect(()=>{ load(); }, []);

  const clearForm = ()=>{ setTitle(''); setDescription(''); setPrice(''); setEditingId(null); }

  const handleSave = async ()=>{
    const payload = { title, description, price: parseFloat(price) || 0 };
    if(editingId){
      await PackageController.updatePackage(editingId, payload);
    } else {
      await PackageController.createPackage(payload);
    }
    await load();
    clearForm();
  }

  const handleEdit = (p)=>{
    setEditingId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setPrice(String(p.price));
  }

  const handleDelete = async (id)=>{
    await PackageController.deletePackage(id);
    await load();
  }

  return (
    <View style={[styles.container, {backgroundColor: theme.colors.background}] }>
      <Card style={styles.card}>
        <Card.Title title="Gerenciar Pacotes" />
        <Card.Content>
          <TextInput label="Título" value={title} onChangeText={setTitle} style={styles.input} />
          <TextInput label="Descrição" value={description} onChangeText={setDescription} style={styles.input} />
          <TextInput label="Preço" keyboardType="numeric" value={price} onChangeText={setPrice} style={styles.input} />
          <Button mode="contained" onPress={handleSave} style={{marginTop:8}}>Salvar</Button>
        </Card.Content>
      </Card>

      <List.Section>
        {pacotes.map(p => (
          <List.Item
            key={p.id}
            title={p.title}
            description={`R$ ${p.price} - ${p.description}`}
            right={() => (
              <View style={{flexDirection:'row'}}>
                <Button onPress={()=> handleEdit(p)}>Editar</Button>
                <Button onPress={()=> handleDelete(p.id)}>Excluir</Button>
              </View>
            )}
          />
        ))}
      </List.Section>
    </View>
  )
}

const styles = StyleSheet.create({ container:{ flex:1, padding:12 }, card:{ marginBottom:12, padding:8, backgroundColor: theme.colors.surface }, input:{ marginBottom:8 } });
