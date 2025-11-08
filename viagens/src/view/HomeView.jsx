import { StyleSheet,ScrollView, View } from "react-native";

export default function HomeView(){
    return(
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text>
                Home View
                </Text>
            </ScrollView>
        </View>
    )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  scrollContent: {
    padding: 15,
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
