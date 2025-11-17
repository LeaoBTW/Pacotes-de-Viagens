import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null)


const useAuth = ()=>{
    return useContext(AuthContext)
}

const AuthProvider = ({children}) =>{

    const [logado, setLogado] = useState(null);
    const [nome, setNome] = useState("Zezin da Silva");
    const [authToken, setAuthToken] = useState(null);
    const [loading, setLoading] = useState(true); // Adicionar estado de carregamento

    useEffect(() => {
      const loadTokens = async () => {
        try {
          const storedToken = await AsyncStorage.getItem('token');
          const storedRefreshToken = await AsyncStorage.getItem('refreshToken');
          if (storedToken && storedRefreshToken) {
            setAuthToken(storedToken);
            setLogado({nome: 'Usuário logado!'}); // Ou carregar informações do usuário se disponíveis
          }
        } catch (error) {
          console.error("Failed to load tokens from AsyncStorage", error);
        } finally {
          setLoading(false);
        }
      };
      loadTokens();
    }, []);

    const login = async (accessToken, refreshToken) => {

      await AsyncStorage.setItem("token", accessToken);
      await AsyncStorage.setItem("refreshToken", refreshToken);

      setAuthToken(accessToken);
      setLogado({nome: 'Usuário logado!'});
    };

      const logout = async () => {
        setLogado(null);
        setNome("");
        setAuthToken(null);

        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("refreshToken");
      };

    if (loading) {
      return null; // Ou um componente de carregamento
    }

    return (
      <AuthContext.Provider
        value={{
          authToken,
          logado,
          nome,
          login,
          logout,
          isAuthenticated: !!authToken,
        }}
      >
        {children}
      </AuthContext.Provider>
    );

}

export {useAuth, AuthProvider};