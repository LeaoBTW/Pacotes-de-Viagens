import { createDrawerNavigator } from "@react-navigation/drawer";
import HomeView from "../../HomeView";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const Drawer = createDrawerNavigator();

const MenuDrawer = () => {
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: "#0B1220" },
        headerTintColor: "#fff",
        drawerActiveTintColor: "#0B1220",
        drawerStyle: { width: 260 },
      }}
    >
      <Drawer.Screen 
     name="Home"
     component={HomeView}
     options={{
        drawerIcon: ({color, size}) =>{
            <MaterialCommunityIcons name="home-outline" size={size} color={color} />
        }
     }} 
      />
    </Drawer.Navigator>
  );
};

export default MenuDrawer;
