import { StyleSheet, ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeView(){
    return(
        <SafeAreaView style={styles.container}>
          <Text style={styles.scrollContent}>
            HomeView
          </Text>
        </SafeAreaView>
    )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    padding: 15,
    flexGrow: 1, 
    alignItems: "center",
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
