import { createDrawerNavigator } from "@react-navigation/drawer";
import HomeView from "../../HomeView";
import PacotesList from "../../PacotesList";
import PacoteDetail from "../../PacoteDetail";
import CotacaoCompra from "../../CotacaoCompra";
import CotacaoExterna from "../../CotacaoExterna";
import PacotesAmadeus from "../../PacotesAmadeus";
import PacotesMock from "../../PacotesMock";
import Carteira from "../../Carteira";
import Historico from "../../Historico";
import Perfil from "../../Perfil";
import AgentManagePacotes from "../../AgentManagePacotes";
import Logout from "../../Logout";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../authProvider/AuthProvider";

const Drawer = createDrawerNavigator();

const MenuDrawer = () => {
  const { perfil } = useAuth();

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
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Pacotes"
        component={PacotesList}
        options={{
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="airplane" size={size} color={color} />
          ),
        }}
      />
      {/* <Drawer.Screen
        name="PacotesAmadeus"
        component={PacotesAmadeus}
        options={{ 
          title: 'Ofertas de Viagem',
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="earth" size={size} color={color} />
          )
        }}
      /> */}
      <Drawer.Screen
        name="PacotesMock"
        component={PacotesMock}
        options={{ 
          title: 'Pacotes Nacionais',
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="beach" size={size} color={color} />
          )
        }}
      />
      <Drawer.Screen
        name="PacoteDetail"
        component={PacoteDetail}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      <Drawer.Screen
        name="CotacaoCompra"
        component={CotacaoCompra}
        options={{ title: 'Cotação & Compra', drawerIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="cart" size={size} color={color} />
        )}}
      />
      {/* <Drawer.Screen
        name="CotacaoExterna"
        component={CotacaoExterna}
        options={{ title: 'Cotação API Externa', drawerIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="cloud-search" size={size} color={color} />
        )}}
      /> */}
      <Drawer.Screen
        name="Carteira"
        component={Carteira}
        options={{ drawerIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="wallet" size={size} color={color} />
        )}}
      />
      <Drawer.Screen
        name="Historico"
        component={Historico}
        options={{ drawerIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="history" size={size} color={color} />
        )}}
      />
      <Drawer.Screen
        name="Perfil"
        component={Perfil}
        options={{ drawerIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="account" size={size} color={color} />
        )}}
      />
      {perfil === 'AGENTE' && (
        <Drawer.Screen
          name="AreaAgente"
          component={AgentManagePacotes}
          options={{ title: 'Área do Agente', drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="briefcase" size={size} color={color} />
          )}}
        />
      )}
      <Drawer.Screen
        name="Sair"
        component={Logout}
        options={{ drawerIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="logout" size={size} color={color} />
        )}}
      />
    </Drawer.Navigator>
  );
};

export default MenuDrawer;
