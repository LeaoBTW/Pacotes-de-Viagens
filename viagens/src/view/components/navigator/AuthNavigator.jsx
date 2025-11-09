import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginView from "../../LoginView";

const AuthStack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
    <AuthStack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false }}
    >
      <AuthStack.Screen name="Login" component={LoginView} />
    </AuthStack.Navigator>
  );
}
