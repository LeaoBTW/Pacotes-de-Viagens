import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Card, Text, ActivityIndicator } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';
import { useFocusEffect } from '@react-navigation/native';

export default function Historico() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadHistory = async () => {
        setLoading(true);
        const data = await PackageController.getHistory();
        setHistory(data);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [])
    );

    if (loading) {
        return <ActivityIndicator animating={true} style={{ flex: 1, justifyContent: 'center' }} />;
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <FlatList
                data={history}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Title title={`Compra: ${item.destination}`} />
                        <Card.Content>
                            <Text>Valor Pago: R$ {item.amountPaid.toFixed(2)}</Text>
                            <Text>Milhas Usadas: {item.milesUsed}</Text>
                            <Text>Milhas Ganhas: {item.milesEarned}</Text>
                            <Text>Data: {new Date(item.createdAt).toLocaleDateString()}</Text>
                        </Card.Content>
                    </Card>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>Nenhum histórico de compra encontrado.</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 12 },
    card: { marginBottom: 12, padding: 8, backgroundColor: theme.colors.surface },
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
    }
});
