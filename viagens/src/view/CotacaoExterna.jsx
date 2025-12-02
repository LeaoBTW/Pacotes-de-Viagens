import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { 
    Card, Button, Text, TextInput, ActivityIndicator, 
    Snackbar, Portal, RadioButton, Divider, Chip 
} from 'react-native-paper';
import theme from './styles/theme';
import { getWallet } from '../service/CarteiraService';
import { 
    getPackageQuote, 
    calculateMixedPayment, 
    convertToMiles,
    purchaseExternalPackage 
} from '../service/AmadeusService';
import { useFocusEffect } from '@react-navigation/native';

export default function CotacaoExterna({ route, navigation }) {
    const { prefilledData } = route.params || {};
    
    const [wallet, setWallet] = useState(null);
    const [loading, setLoading] = useState(false);
    const [quote, setQuote] = useState(null);
    const [snack, setSnack] = useState({ visible: false, message: "" });

    // Parâmetros de busca
    const [origin, setOrigin] = useState(prefilledData?.origin || 'GRU');
    const [destination, setDestination] = useState(prefilledData?.destination || 'JFK');
    const [departureDate, setDepartureDate] = useState(prefilledData?.departureDate || '');
    const [returnDate, setReturnDate] = useState(prefilledData?.returnDate || '');
    const [adults, setAdults] = useState('1');

    // Parâmetros de pagamento
    const [paymentMethod, setPaymentMethod] = useState('money');
    const [milesToUse, setMilesToUse] = useState('');
    const [paymentDetails, setPaymentDetails] = useState(null);

    const loadWallet = async () => {
        const w = await getWallet();
        setWallet(w);
    };

    useFocusEffect(
        useCallback(() => {
            loadWallet();
        }, [])
    );

    const handleSearch = async () => {
        if (!origin || !destination || !departureDate) {
            setSnack({ visible: true, message: "Preencha origem, destino e data de partida" });
            return;
        }

        setLoading(true);
        try {
            const result = await getPackageQuote({
                origin,
                destination,
                departureDate,
                returnDate: returnDate || null,
                adults: parseInt(adults) || 1,
            });

            setQuote(result);
            setPaymentMethod('money');
            setMilesToUse('');
            setSnack({ visible: true, message: "Cotação obtida com sucesso!" });
        } catch (error) {
            setSnack({ visible: true, message: "Erro ao buscar cotação. Verifique os dados." });
            setQuote(null);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (quote) {
            const totalPrice = quote.totalPrice;

            if (paymentMethod === 'money') {
                setPaymentDetails({
                    moneyToPay: totalPrice,
                    milesToUse: 0,
                    milesToEarn: convertToMiles(totalPrice),
                });
            } else if (paymentMethod === 'miles') {
                const requiredMiles = convertToMiles(totalPrice);
                setPaymentDetails({
                    moneyToPay: 0,
                    milesToUse: requiredMiles,
                    milesToEarn: 0,
                });
            } else if (paymentMethod === 'both') {
                const miles = parseFloat(milesToUse) || 0;
                const result = calculateMixedPayment(
                    totalPrice,
                    miles,
                    wallet?.saldoMilhas || 0
                );
                setPaymentDetails({
                    moneyToPay: result.moneyToPay,
                    milesToUse: result.milesToUse,
                    milesToEarn: Math.round(result.moneyToPay), 
                    discount: result.discount,
                });
            }
        }
    }, [paymentMethod, milesToUse, quote, wallet]);

    const handlePurchase = async () => {
        if (!paymentDetails || !quote) return;

        // Validações
        if (paymentDetails.moneyToPay > (wallet?.saldoDinheiro || 0)) {
            setSnack({ visible: true, message: "Saldo insuficiente em dinheiro" });
            return;
        }

        if (paymentDetails.milesToUse > (wallet?.saldoMilhas || 0)) {
            setSnack({ visible: true, message: "Milhas insuficientes" });
            return;
        }

        setLoading(true);

        const purchaseData = {
            destination: `${origin} → ${destination}`,
            totalPrice: quote.totalPrice,
            paymentMethod,
            milesToUse: paymentDetails.milesToUse,
            flightPrice: quote.flightPrice,
            hotelPrice: quote.hotelPrice,
        };

        const result = await purchaseExternalPackage(purchaseData);

        if (result && !result.error) {
            setSnack({ visible: true, message: "Compra realizada com sucesso!" });
            setTimeout(() => navigation.navigate('Historico'), 2000);
        } else {
            setSnack({ visible: true, message: result.error || "Erro ao processar a compra." });
        }

        setLoading(false);
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Portal>
                <Snackbar
                    visible={snack.visible}
                    onDismiss={() => setSnack({ ...snack, visible: false })}
                    action={{ label: 'Fechar', onPress: () => setSnack({ ...snack, visible: false }) }}
                >
                    {snack.message}
                </Snackbar>
            </Portal>

            <Card style={styles.card}>
                <Card.Title title="Buscar Pacote de Viagem" subtitle="Powered by Amadeus API" />
                <Card.Content>
                    <Text style={styles.sectionTitle}>Dados da Viagem</Text>
                    
                    <TextInput
                        label="Origem (Código IATA)"
                        value={origin}
                        onChangeText={setOrigin}
                        placeholder="Ex: GRU, CGH, SDU"
                        style={styles.input}
                        mode="outlined"
                    />

                    <TextInput
                        label="Destino (Código IATA)"
                        value={destination}
                        onChangeText={setDestination}
                        placeholder="Ex: JFK, LAX, MIA"
                        style={styles.input}
                        mode="outlined"
                    />

                    <TextInput
                        label="Data de Partida (YYYY-MM-DD)"
                        value={departureDate}
                        onChangeText={setDepartureDate}
                        placeholder="2025-01-15"
                        style={styles.input}
                        mode="outlined"
                    />

                    <TextInput
                        label="Data de Retorno (YYYY-MM-DD) - Opcional"
                        value={returnDate}
                        onChangeText={setReturnDate}
                        placeholder="2025-01-22"
                        style={styles.input}
                        mode="outlined"
                    />

                    <TextInput
                        label="Número de Adultos"
                        value={adults}
                        onChangeText={setAdults}
                        keyboardType="numeric"
                        style={styles.input}
                        mode="outlined"
                    />

                    <Button 
                        mode="contained" 
                        onPress={handleSearch} 
                        loading={loading}
                        disabled={loading}
                        style={styles.searchButton}
                    >
                        Buscar Cotação
                    </Button>
                </Card.Content>
            </Card>

            {quote && (
                <>
                    <Card style={styles.card}>
                        <Card.Title title="Resultado da Cotação" />
                        <Card.Content>
                            <View style={styles.priceRow}>
                                <Text style={styles.label}>Voo:</Text>
                                <Text style={styles.value}>
                                    {quote.currency} {quote.flightPrice.toFixed(2)}
                                </Text>
                            </View>

                            <View style={styles.priceRow}>
                                <Text style={styles.label}>Hotel:</Text>
                                <Text style={styles.value}>
                                    {quote.currency} {quote.hotelPrice.toFixed(2)}
                                </Text>
                            </View>

                            <Divider style={styles.divider} />

                            <View style={styles.priceRow}>
                                <Text style={styles.totalLabel}>Total:</Text>
                                <Text style={styles.totalValue}>
                                    {quote.currency} {quote.totalPrice.toFixed(2)}
                                </Text>
                            </View>

                            <Text style={styles.info}>
                                Equivalente a {convertToMiles(quote.totalPrice)} milhas
                            </Text>

                            {quote.flights.length > 0 && (
                                <View style={styles.detailsSection}>
                                    <Text style={styles.sectionTitle}>Voos Disponíveis:</Text>
                                    <Text style={styles.smallText}>
                                        {quote.flights.length} opção(ões) encontrada(s)
                                    </Text>
                                </View>
                            )}

                            {quote.hotels.length > 0 && (
                                <View style={styles.detailsSection}>
                                    <Text style={styles.sectionTitle}>Hotéis Disponíveis:</Text>
                                    <Text style={styles.smallText}>
                                        {quote.hotels.length} opção(ões) encontrada(s)
                                    </Text>
                                </View>
                            )}
                        </Card.Content>
                    </Card>

                    <Card style={styles.card}>
                        <Card.Title title="Forma de Pagamento" />
                        <Card.Content>
                            <Text style={styles.walletInfo}>
                                Seu Saldo: R$ {wallet?.saldoDinheiro?.toFixed(2) || '0.00'} | 
                                Milhas: {wallet?.saldoMilhas || 0}
                            </Text>

                            <RadioButton.Group 
                                onValueChange={newValue => setPaymentMethod(newValue)} 
                                value={paymentMethod}
                            >
                                <View style={styles.radioOption}>
                                    <RadioButton value="money" />
                                    <Text>Pagar com Dinheiro</Text>
                                </View>
                                <View style={styles.radioOption}>
                                    <RadioButton value="miles" />
                                    <Text>Pagar com Milhas</Text>
                                </View>
                                <View style={styles.radioOption}>
                                    <RadioButton value="both" />
                                    <Text>Pagar com Dinheiro e Milhas (Composição)</Text>
                                </View>
                            </RadioButton.Group>

                            {paymentMethod === 'both' && (
                                <TextInput
                                    label="Milhas a utilizar"
                                    value={milesToUse}
                                    onChangeText={setMilesToUse}
                                    keyboardType="numeric"
                                    style={styles.input}
                                    mode="outlined"
                                    right={
                                        <TextInput.Affix 
                                            text={`Máx: ${wallet?.saldoMilhas || 0}`} 
                                        />
                                    }
                                />
                            )}

                            {paymentDetails && (
                                <View style={styles.summaryBox}>
                                    <Text style={styles.summaryTitle}>Resumo do Pagamento:</Text>
                                    
                                    <View style={styles.summaryRow}>
                                        <Text>Dinheiro a pagar:</Text>
                                        <Text style={styles.summaryValue}>
                                            R$ {paymentDetails.moneyToPay.toFixed(2)}
                                        </Text>
                                    </View>

                                    <View style={styles.summaryRow}>
                                        <Text>Milhas a usar:</Text>
                                        <Text style={styles.summaryValue}>
                                            {paymentDetails.milesToUse}
                                        </Text>
                                    </View>

                                    {paymentDetails.milesToEarn > 0 && (
                                        <View style={styles.summaryRow}>
                                            <Text>Milhas a ganhar:</Text>
                                            <Chip icon="star" style={styles.chip}>
                                                +{paymentDetails.milesToEarn}
                                            </Chip>
                                        </View>
                                    )}

                                    {paymentDetails.discount > 0 && (
                                        <View style={styles.summaryRow}>
                                            <Text>Desconto (milhas):</Text>
                                            <Text style={styles.discountValue}>
                                                -R$ {paymentDetails.discount.toFixed(2)}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            )}
                        </Card.Content>
                        <Card.Actions>
                            <Button 
                                mode="contained" 
                                onPress={handlePurchase}
                                disabled={!paymentDetails}
                            >
                                Confirmar Compra
                            </Button>
                        </Card.Actions>
                    </Card>
                </>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 12 },
    card: { marginBottom: 12, padding: 8 },
    input: { marginVertical: 6 },
    searchButton: { marginTop: 12 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginTop: 12, marginBottom: 8 },
    priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
    label: { fontSize: 14 },
    value: { fontSize: 14, fontWeight: '500' },
    totalLabel: { fontSize: 16, fontWeight: 'bold' },
    totalValue: { fontSize: 16, fontWeight: 'bold', color: theme.colors.primary },
    divider: { marginVertical: 8 },
    info: { fontSize: 12, color: '#666', marginTop: 4 },
    detailsSection: { marginTop: 12 },
    smallText: { fontSize: 12, color: '#666' },
    walletInfo: { marginBottom: 12, padding: 8, backgroundColor: '#f5f5f5', borderRadius: 4 },
    radioOption: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
    summaryBox: { 
        marginTop: 16, 
        padding: 12, 
        backgroundColor: '#f9f9f9', 
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0'
    },
    summaryTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
    summaryRow: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        marginVertical: 4,
        alignItems: 'center'
    },
    summaryValue: { fontWeight: '600' },
    discountValue: { fontWeight: '600', color: 'green' },
    chip: { height: 28 },
});
