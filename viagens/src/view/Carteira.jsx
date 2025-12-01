import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import {
  Card,
  Button,
  Text,
  TextInput,
  ActivityIndicator,
  Snackbar,
  Portal,
} from "react-native-paper";
import theme from "./styles/theme";
import {
  getWallet,
  getStatement,
  depositApi,
} from "../service/CarteiraService";
import { useFocusEffect } from "@react-navigation/native";

export default function Carteira() {
  const [wallet, setWallet] = useState(null);
  const [statement, setStatement] = useState([]);
  const [deposit, setDeposit] = useState("");
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ visible: false, message: "" });

  const fetchWalletData = async () => {
    setLoading(true);
    const walletData = await getWallet();
    const statementData = await getStatement();
    setWallet(walletData);
    setStatement(statementData);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchWalletData();
    }, [])
  );

  const handleDeposit = async () => {
    if (!deposit || isNaN(deposit) || Number(deposit) <= 0) {
      setSnack({ visible: true, message: "Valor de depósito inválido." });
      return;
    }
    setLoading(true);
    const response = await depositApi(Number(deposit));
    if (response) {
      setSnack({ visible: true, message: "Depósito realizado com sucesso!" });
      setDeposit("");
      fetchWalletData();
    } else {
      setSnack({
        visible: true,
        message: "Erro ao realizar depósito.",
      });
    }
    setLoading(false);
  };

  if (loading && !wallet) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Portal>
        <Snackbar
          visible={snack.visible}
          onDismiss={() => setSnack({ ...snack, visible: false })}
          action={{
            label: "Fechar",
            onPress: () => setSnack({ ...snack, visible: false }),
          }}
        >
          {snack.message}
        </Snackbar>
      </Portal>
      <Card style={styles.card}>
        <Card.Title title="Carteira" />
        <Card.Content>
          <Text>
            Saldo disponível: R${" "}
            {wallet?.saldoDinheiro?.toFixed(2) || "0,00"}
          </Text>
          <Text>Milhas: {wallet?.saldoMilhas || 0}</Text>
        </Card.Content>
        <Card.Actions>
          <TextInput
            label="Valor a depositar"
            value={deposit}
            onChangeText={setDeposit}
            style={{ flex: 1 }}
            keyboardType="numeric"
          />
          <Button mode="contained" onPress={handleDeposit} disabled={loading}>
            Depositar
          </Button>
        </Card.Actions>
      </Card>
      <Card style={styles.card}>
        <Card.Title title="Extrato" />
        <Card.Content>
          {statement.length > 0 ? (
            <FlatList
              data={statement}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.transactionItem}>
                  <Text>{item.descricao}</Text>
                  <Text>
                    {item.tipo === "DEPOSITO" ? "+ " : "- "}
                    R$ {item.valor.toFixed(2)}
                  </Text>
                </View>
              )}
            />
          ) : (
            <Text>Nenhuma movimentação</Text>
          )}
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  card: {
    marginBottom: 12,
    padding: 8,
    backgroundColor: theme.colors.surface,
  },
  transactionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
});
