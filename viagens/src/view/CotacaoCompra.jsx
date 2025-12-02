import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Button, Text, RadioButton, TextInput, ActivityIndicator, Snackbar, Portal } from 'react-native-paper';
import theme from './styles/theme';
import PackageController from '../mvc/controllers/PackageController';
import { getWallet } from '../service/CarteiraService';
import { getPackageById, purchaseMockPackage } from '../service/MockService';
import { useFocusEffect } from '@react-navigation/native';

export default function CotacaoCompra({ route, navigation }) {
    const { id, isMock, packageData } = route.params || {};
    const [pacote, setPacote] = useState(packageData || null);
    const [wallet, setWallet] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('money'); 
    const [milesToUse, setMilesToUse] = useState('');
    const [moneyToPay, setMoneyToPay] = useState(0);
    const [loading, setLoading] = useState(true);
    const [snack, setSnack] = useState({ visible: false, message: "" });

    const loadData = async () => {
        if (id) {
            setLoading(true);
            let p = packageData;
            if (!p) {
                if (isMock) {
                    p = await getPackageById(id);
                } else {
                    p = await PackageController.getPackage(id);
                }
            }
            const w = await getWallet();
            setPacote(p);
            setWallet(w);
            setMoneyToPay(p?.price || 0);
        }
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [id, isMock])
    );

    useEffect(() => {
        if (pacote) {
            if (paymentMethod === 'money') {
                setMoneyToPay(pacote.price);
                setMilesToUse('');
            } else if (paymentMethod === 'miles') {
                setMoneyToPay(0);
                setMilesToUse((pacote.price * 10).toString());
            } else if (paymentMethod === 'both') {
                const miles = parseFloat(milesToUse) || 0;
                const money = Math.max(0, pacote.price - (miles / 10));
                setMoneyToPay(money);
            }
        }
    }, [paymentMethod, milesToUse, pacote]);

    const handlePurchase = async () => {
        setLoading(true);
        
        if (isMock) {
            const purchaseDetails = {
                destination: pacote.destination,
                price: pacote.price,
                paymentMethod,
                milesToUse: paymentMethod !== 'money' ? parseFloat(milesToUse) : 0,
            };
            const result = await purchaseMockPackage(purchaseDetails);
            
            if (result && !result.error) {
                setSnack({ visible: true, message: "Compra realizada com sucesso!" });
                setTimeout(() => navigation.navigate('Historico'), 2000);
            } else {
                setSnack({ visible: true, message: result.error || "Erro ao processar a compra." });
            }
        } else {
            const purchaseDetails = {
                packageId: id,
                paymentMethod,
                milesToUse: paymentMethod !== 'money' ? parseFloat(milesToUse) : 0,
            };
            const result = await PackageController.purchasePackage(purchaseDetails);

            if (result && !result.error) {
                setSnack({ visible: true, message: "Compra realizada com sucesso!" });
                setTimeout(() => navigation.navigate('Historico'), 2000);
            } else {
                setSnack({ visible: true, message: result.error || "Erro ao processar a compra." });
            }
        }
        
        setLoading(false);
    };

    if (loading) return <ActivityIndicator animating={true} style={{ flex: 1, justifyContent: 'center' }} />;
    if (!pacote) return <View style={styles.container}><Text>Pacote não encontrado.</Text></View>;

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
            <Card style={styles.card}>
                <Card.Title title={`Comprar: ${pacote.destination}`} />
                <Card.Content>
                    <Text style={styles.price}>Valor do Pacote: R$ {pacote.price.toFixed(2)}</Text>
                    <Text>Seu Saldo: R$ {wallet?.saldoDinheiro?.toFixed(2) || '0.00'} | Milhas: {wallet?.saldoMilhas || 0}</Text>
                    
                    <RadioButton.Group onValueChange={newValue => setPaymentMethod(newValue)} value={paymentMethod}>
                        <View style={styles.radioOption}>
                            <RadioButton value="money" />
                            <Text>Pagar com Dinheiro (Ganha {pacote.price} milhas)</Text>
                        </View>
                        <View style={styles.radioOption}>
                            <RadioButton value="miles" />
                            <Text>Pagar com Milhas (Custo: {pacote.price * 10} milhas)</Text>
                        </View>
                        <View style={styles.radioOption}>
                            <RadioButton value="both" />
                            <Text>Pagar com Dinheiro e Milhas</Text>
                        </View>
                    </RadioButton.Group>

                    {paymentMethod === 'both' && (
                        <TextInput
                            label="Milhas a utilizar"
                            value={milesToUse}
                            onChangeText={setMilesToUse}
                            keyboardType="numeric"
                            style={styles.input}
                        />
                    )}

                    <Text style={styles.summary}>Resumo do Pagamento:</Text>
                    <Text>Dinheiro a pagar: R$ {moneyToPay.toFixed(2)}</Text>
                    <Text>Milhas a usar: {paymentMethod === 'money' ? 0 : parseFloat(milesToUse) || 0}</Text>

                </Card.Content>
                <Card.Actions>
                    <Button mode="contained" onPress={handlePurchase} disabled={loading}>
                        Confirmar Compra
                    </Button>
                </Card.Actions>
            </Card>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 12 },
    card: { padding: 8 },
    price: { marginTop: 8, fontWeight: 'bold', marginBottom: 16 },
    radioOption: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
    input: { marginVertical: 8 },
    summary: { marginTop: 16, fontWeight: 'bold' }
});
