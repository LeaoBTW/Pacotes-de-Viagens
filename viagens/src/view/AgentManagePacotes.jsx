import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Card, Button, Text, TextInput, ActivityIndicator, Snackbar, Portal } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';
import { useFocusEffect } from '@react-navigation/native';

export default function AgentManagePacotes() {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snack, setSnack] = useState({ visible: false, message: "" });
    const [editingPackage, setEditingPackage] = useState(null); // null or { id, destination, description, price, image }

    const loadPackages = async () => {
        setLoading(true);
        const data = await PackageController.listPackages();
        setPackages(data);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadPackages();
        }, [])
    );

    const handleSave = async () => {
        if (!editingPackage.destination || !editingPackage.description || !editingPackage.price) {
            setSnack({ visible: true, message: "Preencha todos os campos obrigatórios." });
            return;
        }

        setLoading(true);
        let result;
        if (editingPackage.id) { // Update
            result = await PackageController.updatePackage(editingPackage.id, editingPackage);
        } else { // Create
            result = await PackageController.createPackage(editingPackage);
        }
        setLoading(false);

        if (result) {
            setSnack({ visible: true, message: `Pacote ${editingPackage.id ? 'atualizado' : 'criado'} com sucesso!` });
            setEditingPackage(null);
            loadPackages();
        } else {
            setSnack({ visible: true, message: "Erro ao salvar pacote." });
        }
    };

    const handleDelete = async (id) => {
        setLoading(true);
        const success = await PackageController.deletePackage(id);
        setLoading(false);
        if (success) {
            setSnack({ visible: true, message: "Pacote removido com sucesso!" });
            loadPackages();
        } else {
            setSnack({ visible: true, message: "Erro ao remover pacote." });
        }
    };

    if (loading && !editingPackage) {
        return <ActivityIndicator animating={true} style={{ flex: 1, justifyContent: 'center' }} />;
    }

    if (editingPackage) {
        return (
            <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
                <Card style={styles.card}>
                    <Card.Title title={editingPackage.id ? "Editar Pacote" : "Novo Pacote"} />
                    <Card.Content>
                        <TextInput
                            label="Destino"
                            value={editingPackage.destination}
                            onChangeText={(text) => setEditingPackage({ ...editingPackage, destination: text })}
                            style={styles.input}
                        />
                        <TextInput
                            label="Descrição"
                            value={editingPackage.description}
                            onChangeText={(text) => setEditingPackage({ ...editingPackage, description: text })}
                            style={styles.input}
                        />
                        <TextInput
                            label="Preço"
                            value={String(editingPackage.price)}
                            onChangeText={(text) => setEditingPackage({ ...editingPackage, price: parseFloat(text) || 0 })}
                            keyboardType="numeric"
                            style={styles.input}
                        />
                        <TextInput
                            label="URL da Imagem"
                            value={editingPackage.image}
                            onChangeText={(text) => setEditingPackage({ ...editingPackage, image: text })}
                            style={styles.input}
                        />
                    </Card.Content>
                    <Card.Actions>
                        <Button onPress={() => setEditingPackage(null)}>Cancelar</Button>
                        <Button mode="contained" onPress={handleSave} disabled={loading}>Salvar</Button>
                    </Card.Actions>
                </Card>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Portal>
                <Snackbar
                    visible={snack.visible}
                    onDismiss={() => setSnack({ ...snack, visible: false })}
                    action={{ label: 'Fechar', onPress: () => setSnack({ ...snack, visible: false }) }}
                >
                    {snack.message}
                </Snackbar>
            </Portal>
            <Button 
                mode="contained" 
                onPress={() => setEditingPackage({ destination: '', description: '', price: 0, image: '' })}
                style={styles.fab}
            >
                Adicionar Novo Pacote
            </Button>
            <FlatList
                data={packages}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Title title={item.destination} />
                        <Card.Content>
                            <Text>R$ {item.price.toFixed(2)}</Text>
                        </Card.Content>
                        <Card.Actions>
                            <Button onPress={() => setEditingPackage(item)}>Editar</Button>
                            <Button onPress={() => handleDelete(item.id)} color={theme.colors.error}>Remover</Button>
                        </Card.Actions>
                    </Card>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>Nenhum pacote cadastrado.</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 12 },
    card: { marginBottom: 12, padding: 8, backgroundColor: theme.colors.surface },
    fab: { marginVertical: 12 },
    input: { marginBottom: 8 },
    emptyText: { textAlign: 'center', marginTop: 20 }
});
