import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Button, Text, ActivityIndicator, Chip, Divider } from 'react-native-paper';
import theme from './styles/theme';
import { getReadyPackages, convertToMiles } from '../service/AmadeusService';
import { useFocusEffect } from '@react-navigation/native';

export default function PacotesAmadeus({ navigation }) {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadPackages = async () => {
        setLoading(true);
        const data = await getReadyPackages({ origin: "GRU", maxResults: 10 });
        setPackages(data);
        setLoading(false);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadPackages();
        setRefreshing(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadPackages();
        }, [])
    );

    const handleBuyPackage = (pkg) => {
        navigation.navigate('CotacaoExterna', { 
            prefilledData: {
                origin: pkg.origin,
                destination: pkg.destination,
                departureDate: pkg.departureDate,
                returnDate: pkg.returnDate,
            }
        });
    };

    if (loading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator animating={true} size="large" />
                <Text style={styles.loadingText}>Buscando pacotes...</Text>
            </View>
        );
    }

    if (packages.length === 0) {
        return (
            <View style={[styles.container, styles.centered]}>
                <Text style={styles.emptyText}>Nenhum pacote disponível no momento</Text>
                <Button mode="contained" onPress={loadPackages} style={styles.retryButton}>
                    Tentar Novamente
                </Button>
            </View>
        );
    }

    return (
        <ScrollView 
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            <View style={styles.header}>
                <Text style={styles.title}>Pacotes de Viagem</Text>
                <Text style={styles.subtitle}>Ofertas saindo de São Paulo</Text>
            </View>

            {packages.map((pkg) => (
                <Card key={pkg.id} style={styles.card}>
                    <Card.Content>
                        <View style={styles.cardHeader}>
                            <Text style={styles.destination}>{pkg.destinationName}</Text>
                            <Chip icon="airplane" style={styles.chip}>
                                {pkg.destination}
                            </Chip>
                        </View>

                        <Divider style={styles.divider} />

                        <View style={styles.priceSection}>
                            <View style={styles.priceRow}>
                                <Text style={styles.label}>Voo:</Text>
                                <Text style={styles.value}>
                                    {pkg.currency} {pkg.flightPrice.toFixed(2)}
                                </Text>
                            </View>

                            <View style={styles.priceRow}>
                                <Text style={styles.label}>Hotel (estimado):</Text>
                                <Text style={styles.value}>
                                    {pkg.currency} {pkg.hotelPrice.toFixed(2)}
                                </Text>
                            </View>

                            <Divider style={styles.divider} />

                            <View style={styles.priceRow}>
                                <Text style={styles.totalLabel}>Total:</Text>
                                <Text style={styles.totalValue}>
                                    {pkg.currency} {pkg.totalPrice.toFixed(2)}
                                </Text>
                            </View>

                            <Text style={styles.milesInfo}>
                                ou {convertToMiles(pkg.totalPrice)} milhas
                            </Text>
                        </View>

                        {pkg.departureDate && (
                            <View style={styles.dateSection}>
                                <Text style={styles.dateLabel}>Datas:</Text>
                                <Text style={styles.dateText}>
                                    {pkg.departureDate} {pkg.returnDate ? `até ${pkg.returnDate}` : ''}
                                </Text>
                            </View>
                        )}
                    </Card.Content>

                    <Card.Actions>
                        <Button 
                            mode="contained" 
                            onPress={() => handleBuyPackage(pkg)}
                            style={styles.buyButton}
                        >
                            Ver Detalhes e Comprar
                        </Button>
                    </Card.Actions>
                </Card>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 12,
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        marginBottom: 16,
        paddingHorizontal: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    card: {
        marginBottom: 12,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    destination: {
        fontSize: 20,
        fontWeight: 'bold',
        flex: 1,
    },
    chip: {
        marginLeft: 8,
    },
    divider: {
        marginVertical: 8,
    },
    priceSection: {
        marginVertical: 8,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 4,
    },
    label: {
        fontSize: 14,
        color: '#666',
    },
    value: {
        fontSize: 14,
        fontWeight: '500',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    milesInfo: {
        fontSize: 12,
        color: '#666',
        textAlign: 'right',
        marginTop: 4,
    },
    dateSection: {
        marginTop: 12,
        padding: 8,
        backgroundColor: '#f5f5f5',
        borderRadius: 4,
    },
    dateLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    dateText: {
        fontSize: 12,
        color: '#666',
    },
    buyButton: {
        flex: 1,
        marginHorizontal: 8,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    emptyText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 16,
    },
    retryButton: {
        marginTop: 8,
    },
});
