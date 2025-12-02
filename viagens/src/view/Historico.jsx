import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, ScrollView, Alert } from 'react-native';
import { Card, Text, ActivityIndicator, TextInput, Button, Chip, Portal, Snackbar } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';
import { useFocusEffect } from '@react-navigation/native';

export default function Historico() {
    const [history, setHistory] = useState([]);
    const [filteredHistory, setFilteredHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchDestination, setSearchDestination] = useState('');
    const [filterPeriod, setFilterPeriod] = useState('all');
    const [canceling, setCanceling] = useState(null);
    const [snack, setSnack] = useState({ visible: false, message: "" });

    const loadHistory = async () => {
        setLoading(true);
        const data = await PackageController.getHistory();
        setHistory(data);
        setFilteredHistory(data);
        setLoading(false);
    };

    const applyFilters = () => {
        let filtered = [...history];

        if (searchDestination.trim()) {
            filtered = filtered.filter(item =>
                item.destination.toLowerCase().includes(searchDestination.toLowerCase())
            );
        }

        if (filterPeriod !== 'all') {
            const now = new Date();
            filtered = filtered.filter(item => {
                const itemDate = new Date(item.createdAt);
                const diffDays = Math.floor((now - itemDate) / (1000 * 60 * 60 * 24));

                switch (filterPeriod) {
                    case '7days':
                        return diffDays <= 7;
                    case '30days':
                        return diffDays <= 30;
                    case '90days':
                        return diffDays <= 90;
                    default:
                        return true;
                }
            });
        }

        setFilteredHistory(filtered);
    };

    const clearFilters = () => {
        setSearchDestination('');
        setFilterPeriod('all');
        setFilteredHistory(history);
    };

    const handleCancelPurchase = (item) => {
        Alert.alert(
            "Cancelar Compra",
            `Deseja realmente cancelar a compra de ${item.destination}?\n\nVocê receberá de volta:\n• R$ ${item.amountPaid.toFixed(2)}\n• ${item.milesUsed} milhas\n\nSerá descontado:\n• ${item.milesEarned} milhas ganhas`,
            [
                { text: "Não", style: "cancel" },
                { 
                    text: "Sim, Cancelar", 
                    style: "destructive",
                    onPress: () => confirmCancel(item.id)
                }
            ]
        );
    };

    const confirmCancel = async (id) => {
        setCanceling(id);
        const result = await PackageController.cancelPurchase(id);
        
        if (result && !result.error) {
            setSnack({ visible: true, message: "Compra cancelada com sucesso!" });
            loadHistory();
        } else {
            setSnack({ visible: true, message: result.error || "Erro ao cancelar compra." });
        }
        setCanceling(null);
    };

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [])
    );

    React.useEffect(() => {
        applyFilters();
    }, [searchDestination, filterPeriod, history]);

    if (loading) {
        return <ActivityIndicator animating={true} style={{ flex: 1, justifyContent: 'center' }} />;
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
            <View style={styles.filterContainer}>
                <Text style={styles.filterTitle}>Filtros</Text>

                <TextInput
                    label="Buscar por destino"
                    value={searchDestination}
                    onChangeText={setSearchDestination}
                    mode="outlined"
                    style={styles.searchInput}
                    placeholder="Ex: Rio de Janeiro"
                />

                <Text style={styles.periodLabel}>Período:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
                    <Chip
                        selected={filterPeriod === 'all'}
                        onPress={() => setFilterPeriod('all')}
                        style={styles.chip}
                    >
                        Todos
                    </Chip>
                    <Chip
                        selected={filterPeriod === '7days'}
                        onPress={() => setFilterPeriod('7days')}
                        style={styles.chip}
                    >
                        Últimos 7 dias
                    </Chip>
                    <Chip
                        selected={filterPeriod === '30days'}
                        onPress={() => setFilterPeriod('30days')}
                        style={styles.chip}
                    >
                        Últimos 30 dias
                    </Chip>
                    <Chip
                        selected={filterPeriod === '90days'}
                        onPress={() => setFilterPeriod('90days')}
                        style={styles.chip}
                    >
                        Últimos 90 dias
                    </Chip>
                </ScrollView>

                {(searchDestination || filterPeriod !== 'all') && (
                    <Button mode="text" onPress={clearFilters} style={styles.clearButton}>
                        Limpar Filtros
                    </Button>
                )}

                <Text style={styles.resultCount}>
                    {filteredHistory.length} {filteredHistory.length === 1 ? 'resultado' : 'resultados'}
                </Text>
            </View>

            <FlatList
                data={filteredHistory}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Title 
                            title={`Compra: ${item.destination}`}
                            right={() => (
                                item.status === 'CANCELADA' ? (
                                    <Chip 
                                        style={styles.canceledChip}
                                        textStyle={styles.chipText}
                                    >
                                        CANCELADA
                                    </Chip>
                                ) : (
                                    <Chip 
                                        style={styles.activeChip}
                                        textStyle={styles.chipText}
                                    >
                                        ATIVA
                                    </Chip>
                                )
                            )}
                        />
                        <Card.Content>
                            <Text>Valor Pago: R$ {item.amountPaid.toFixed(2)}</Text>
                            <Text>Milhas Usadas: {item.milesUsed}</Text>
                            <Text>Milhas Ganhas: {item.milesEarned}</Text>
                            <Text>Data: {new Date(item.createdAt).toLocaleDateString('pt-BR')}</Text>
                            <Text style={styles.timeText}>
                                {new Date(item.createdAt).toLocaleTimeString('pt-BR')}
                            </Text>
                        </Card.Content>
                        {item.status !== 'CANCELADA' && (
                            <Card.Actions>
                                <Button 
                                    mode="outlined" 
                                    onPress={() => handleCancelPurchase(item)}
                                    loading={canceling === item.id}
                                    disabled={canceling === item.id}
                                    textColor="#d32f2f"
                                >
                                    Cancelar Compra
                                </Button>
                            </Card.Actions>
                        )}
                    </Card>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>
                            {searchDestination || filterPeriod !== 'all'
                                ? 'Nenhuma compra encontrada com os filtros aplicados.'
                                : 'Nenhum histórico de compra encontrado.'}
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    filterContainer: {
        padding: 16,
        backgroundColor: '#fff',
        elevation: 2,
        marginBottom: 8,
    },
    filterTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12,
        color: theme.colors.primary,
    },
    searchInput: {
        marginBottom: 12,
    },
    periodLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#666',
    },
    chipContainer: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    chip: {
        marginRight: 8,
    },
    clearButton: {
        marginTop: 8,
    },
    resultCount: {
        fontSize: 12,
        color: '#666',
        marginTop: 8,
    },
    card: {
        marginHorizontal: 12,
        marginBottom: 12,
        padding: 8,
        backgroundColor: theme.colors.surface,
    },
    timeText: {
        fontSize: 12,
        color: '#666',
        marginTop: 4,
    },
    emptyContainer: {
        padding: 32,
        alignItems: 'center',
    },
    emptyText: {
        textAlign: 'center',
        color: '#666',
    },
    activeChip: {
        backgroundColor: '#4caf50',
        marginRight: 8,
    },
    canceledChip: {
        backgroundColor: '#f44336',
        marginRight: 8,
    },
    chipText: {
        color: '#fff',
        fontSize: 12,
    },
});
