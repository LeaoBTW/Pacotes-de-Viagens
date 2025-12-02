import React, { useState, useCallback } from 'react';
import { StyleSheet, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, Text, ActivityIndicator, Chip, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import theme from './styles/theme';
import { getDashboardStats } from '../service/DashboardService';
import { useFocusEffect } from '@react-navigation/native';

export default function HomeView(){
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('all');

    const loadStats = async () => {
        setLoading(true);
        const data = await getDashboardStats(period);
        setStats(data);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [period])
    );

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, {backgroundColor: theme.colors.background}]}>
                <ActivityIndicator animating={true} size="large" />
            </SafeAreaView>
        );
    }

    return(
        <SafeAreaView style={[styles.container, {backgroundColor: theme.colors.background}]}>
            <ScrollView style={styles.scrollView}>
                <View style={styles.header}>
                    <Text style={styles.title}>Dashboard</Text>
                    <Text style={styles.subtitle}>Resumo das suas viagens</Text>
                </View>

                {/* <View style={styles.periodContainer}>
                    <Text style={styles.periodLabel}>Período:</Text> */}
                    {/* <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <Chip
                            selected={period === 'all'}
                            onPress={() => setPeriod('all')}
                            style={styles.chip}
                        >
                            Tudo
                        </Chip>
                        <Chip
                            selected={period === '7days'}
                            onPress={() => setPeriod('7days')}
                            style={styles.chip}
                        >
                            7 dias
                        </Chip>
                        <Chip
                            selected={period === '30days'}
                            onPress={() => setPeriod('30days')}
                            style={styles.chip}
                        >
                            30 dias
                        </Chip>
                        <Chip
                            selected={period === '90days'}
                            onPress={() => setPeriod('90days')}
                            style={styles.chip}
                        >
                            90 dias
                        </Chip>
                        <Chip
                            selected={period === 'year'}
                            onPress={() => setPeriod('year')}
                            style={styles.chip}
                        >
                            1 ano
                        </Chip> */}
                    {/* </ScrollView> */}
                {/* </View> */}

                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.statRow}>
                            <MaterialCommunityIcons name="cash" size={32} color="#4caf50" />
                            <View style={styles.statContent}>
                                <Text style={styles.statLabel}>Total Gasto</Text>
                                <Text style={styles.statValue}>
                                    R$ {stats?.totalSpent?.toFixed(2) || '0.00'}
                                </Text>
                            </View>
                        </View>
                    </Card.Content>
                </Card>

                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.statRow}>
                            <MaterialCommunityIcons name="airplane-takeoff" size={32} color="#2196f3" />
                            <View style={styles.statContent}>
                                <Text style={styles.statLabel}>Milhas Usadas</Text>
                                <Text style={styles.statValue}>
                                    {stats?.totalMilesUsed?.toLocaleString() || '0'}
                                </Text>
                            </View>
                        </View>
                    </Card.Content>
                </Card>

                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.statRow}>
                            <MaterialCommunityIcons name="star" size={32} color="#ff9800" />
                            <View style={styles.statContent}>
                                <Text style={styles.statLabel}>Milhas Acumuladas</Text>
                                <Text style={styles.statValue}>
                                    {stats?.totalMilesEarned?.toLocaleString() || '0'}
                                </Text>
                            </View>
                        </View>
                    </Card.Content>
                </Card>

                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.statRow}>
                            <MaterialCommunityIcons name="shopping" size={32} color="#9c27b0" />
                            <View style={styles.statContent}>
                                <Text style={styles.statLabel}>Total de Compras</Text>
                                <Text style={styles.statValue}>
                                    {stats?.totalPurchases || 0}
                                </Text>
                            </View>
                        </View>
                    </Card.Content>
                </Card>

                <Divider style={styles.divider} />

                <Card style={styles.balanceCard}>
                    <Card.Title title="Saldo Atual" />
                    <Card.Content>
                        <View style={styles.balanceRow}>
                            <View style={styles.balanceItem}>
                                <MaterialCommunityIcons name="wallet" size={24} color="#4caf50" />
                                <Text style={styles.balanceLabel}>Dinheiro</Text>
                                <Text style={styles.balanceValue}>
                                    R$ {stats?.currentBalance?.money?.toFixed(2) || '0.00'}
                                </Text>
                            </View>
                            <View style={styles.balanceItem}>
                                <MaterialCommunityIcons name="star-circle" size={24} color="#ff9800" />
                                <Text style={styles.balanceLabel}>Milhas</Text>
                                <Text style={styles.balanceValue}>
                                    {stats?.currentBalance?.miles?.toLocaleString() || '0'}
                                </Text>
                            </View>
                        </View>
                    </Card.Content>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    header: {
        padding: 20,
        backgroundColor: theme.colors.primary,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#fff',
        opacity: 0.9,
    },
    periodContainer: {
        padding: 16,
        backgroundColor: '#fff',
        elevation: 1,
    },
    periodLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#666',
    },
    chip: {
        marginRight: 8,
    },
    card: {
        margin: 12,
        elevation: 2,
    },
    statRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statContent: {
        marginLeft: 16,
        flex: 1,
    },
    statLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    divider: {
        marginVertical: 16,
        marginHorizontal: 12,
    },
    balanceCard: {
        margin: 12,
        marginBottom: 24,
        elevation: 3,
        backgroundColor: '#f5f5f5',
    },
    balanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    balanceItem: {
        alignItems: 'center',
        padding: 16,
    },
    balanceLabel: {
        fontSize: 12,
        color: '#666',
        marginTop: 8,
        marginBottom: 4,
    },
    balanceValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
});
