import { StyleSheet, ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import theme from './styles/theme';

export default function HomeView(){
    return(
        <SafeAreaView style={[styles.container, {backgroundColor: theme.colors.background}] }>
          <View style={styles.content}>
            <Text style={styles.title}>Bem-vindo ao Pacote de Viagens</Text>
            <Text style={styles.subtitle}>Encontre e compre pacotes com facilidade.</Text>
          </View>
        </SafeAreaView>
    )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content:{
    padding: 24,
    alignItems: 'center'
  },
  title:{
    fontSize: 22,
    color: theme.colors.textOnPrimary,
    marginBottom:8
  },
  subtitle:{
    color: theme.colors.textOnPrimary
  },
  cardContainer: {
    width: "95%",
    marginBottom: 15,
    // alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: "#ffff",
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    color: "#101826",
  },
  text: {
    fontSize: 28,
    textAlign: "center",
  },
  card: {
    fontSize: 20,
    textAlign: "center",
  },
});
