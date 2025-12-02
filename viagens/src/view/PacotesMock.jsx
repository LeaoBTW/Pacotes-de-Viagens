import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Button, Text, ActivityIndicator, Chip, Searchbar, Divider } from 'react-native-paper';
import theme from './styles/theme';
import { getRandomPackages, searchPackages, getPackagesByPriceRange } from '../service/MockService';
import { useFocusEffect } from '@react-navigation/native';

export default function PacotesMock({ navigation }) {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterMode, setFilterMode] = useState('random');

    const loadPackages = async () => {
        setLoading(true);
        const data = await getRandomPackages(10);
        setPackages(data);
        setLoading(false);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadPackages();
        setRefreshing(false);
    };

    const handleSearch = async (query) => {
        setSearchQuery(query);
        if (query.trim() === '') {
            loadPackages();
            return;
        }
        setLoading(true);
        const data = await searchPackages(query);
        setPackages(data);
        setLoading(false);
    };

    const handleFilterByPrice = async (min, max) => {
        setLoading(true);
        const data = await getPackagesByPriceRange(min, max);
        setPackages(data);
        setFilterMode('price');
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadPackages();
        }, [])
    );

    const handleBuyPackage = (pkg) => {
        navigation.navigate('CotacaoCompra', { id: pkg.id, isMock: true, packageData: pkg });
    };

    if (loading && packages.length === 0) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator animating={true} size="large" />
                <Text style={styles.loadingText}>Carregando pacotes...</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Text style={styles.title}>Pacotes Disponíveis</Text>
                <Searchbar
                    placeholder="Buscar destino..."
                    onChangeText={handleSearch}
                    value={searchQuery}
                    style={styles.searchbar}
                />
                
                <View style={styles.filterContainer}>
                    <Text style={styles.filterLabel}>Filtrar por preço:</Text>
                    <View style={styles.filterButtons}>
                        <Chip 
                            selected={filterMode === 'random'}
                            onPress={loadPackages}
                            style={styles.filterChip}
                        >
                            Todos
                        </Chip>
                        <Chip 
                            selected={filterMode === 'price' && packages[0]?.price <= 1300}
                            onPress={() => handleFilterByPrice(0, 1300)}
                            style={styles.filterChip}
                        >
                            Até R$ 1.300
                        </Chip>
                        <Chip 
                            selected={filterMode === 'price' && packages[0]?.price > 1300}
                            onPress={() => handleFilterByPrice(1301, 2000)}
                            style={styles.filterChip}
                        >
                            R$ 1.301 - R$ 2.000
                        </Chip>
                        <Chip 
                            onPress={() => handleFilterByPrice(2001, 5000)}
                            style={styles.filterChip}
                        >
                            Acima de R$ 2.000
                        </Chip>
                    </View>
                </View>
            </View>

            <ScrollView 
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {packages.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Nenhum pacote encontrado</Text>
                        <Button mode="contained" onPress={loadPackages} style={styles.retryButton}>
                            Recarregar
                        </Button>
                    </View>
                ) : (
                    packages.map((pkg) => (
                        <Card key={pkg.id} style={styles.card}>
                            {pkg.image && (
                                <Card.Cover source={{ uri: pkg.image }} style={styles.cardImage} />
                            )}
                            <Card.Content>
                                <View style={styles.cardHeader}>
                                    <Text style={styles.destination}>{pkg.destination}</Text>
                                </View>

                                <Text style={styles.description}>{pkg.description}</Text>

                                <Divider style={styles.divider} />

                                <View style={styles.priceSection}>
                                    <Text style={styles.priceLabel}>Preço:</Text>
                                    <Text style={styles.priceValue}>
                                        R$ {pkg.price.toFixed(2)}
                                    </Text>
                                </View>

                                <Text style={styles.milesInfo}>
                                    ou {pkg.price * 10} milhas
                                </Text>
                            </Card.Content>

                            <Card.Actions>
                                <Button 
                                    mode="outlined" 
                                    onPress={() => navigation.navigate('PacoteDetail', { id: pkg.id, isMock: true })}
                                    style={styles.detailButton}
                                >
                                    Ver Detalhes
                                </Button>
                                <Button 
                                    mode="contained" 
                                    onPress={() => handleBuyPackage(pkg)}
                                    style={styles.buyButton}
                                >
                                    Comprar
                                </Button>
                            </Card.Actions>
                        </Card>
                    ))
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        padding: 16,
        backgroundColor: '#fff',
        elevation: 2,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.primary,
        marginBottom: 12,
    },
    searchbar: {
        marginBottom: 12,
        elevation: 0,
        backgroundColor: '#f5f5f5',
    },
    filterContainer: {
        marginTop: 8,
    },
    filterLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#666',
    },
    filterButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    filterChip: {
        marginRight: 8,
        marginBottom: 8,
    },
    scrollView: {
        flex: 1,
        padding: 12,
    },
    card: {
        marginBottom: 12,
        elevation: 2,
    },
    cardImage: {
        height: 200,
    },
    cardHeader: {
        marginTop: 12,
        marginBottom: 8,
    },
    destination: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    description: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    divider: {
        marginVertical: 8,
    },
    priceSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 8,
    },
    priceLabel: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    priceValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    milesInfo: {
        fontSize: 12,
        color: '#666',
        textAlign: 'right',
    },
    detailButton: {
        flex: 1,
        marginRight: 8,
    },
    buyButton: {
        flex: 1,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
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
