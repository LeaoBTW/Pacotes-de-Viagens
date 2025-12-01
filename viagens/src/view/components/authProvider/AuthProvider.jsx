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
    const [isLoading, setIsLoading] = useState(true);
    const [perfil, setPerfil] = useState(null);

    const login = async (accessToken, user) => {
      if (accessToken) await AsyncStorage.setItem("@acessToken", accessToken);
      
      let userToStore = user;
      if (accessToken && !user) {
          try {
              const payloadBase64 = accessToken.split('.')[1];
              const decodedPayload = JSON.parse(atob(payloadBase64));
              userToStore = decodedPayload;
          } catch (e) {
              console.error("Failed to decode token", e);
              userToStore = { nome: 'Usuário' };
          }
      }

      if (userToStore) await AsyncStorage.setItem("@user", JSON.stringify(userToStore));

      setAuthToken(accessToken);
      setLogado(userToStore || { nome: 'Usuário logado!' });
      setNome(userToStore?.nome || "");
      setPerfil(userToStore?.perfil || null);
    };

      const logout = async () => {
        setLogado(null);
        setNome("");
        setAuthToken(null);
        setPerfil(null);

        await AsyncStorage.removeItem("@acessToken");
        await AsyncStorage.removeItem("@user");
      };

    useEffect(() => {
      const loadFromStorage = async () => {
        try {
          const token = await AsyncStorage.getItem("@acessToken");
          const userStr = await AsyncStorage.getItem("@user");
          const user = userStr ? JSON.parse(userStr) : null;
          if (token) {
            setAuthToken(token);
          }
          if (user) {
            setLogado(user);
            setNome(user.nome || "");
            setPerfil(user.perfil || null);
          }
        } catch (error) {
          console.error("Erro ao carregar auth do storage:", error);
        } finally {
          setIsLoading(false);
        }
      };

      loadFromStorage();
    }, []);


    return (
      <AuthContext.Provider
        value={{
          authToken,
          logado,
          nome,
          perfil,
          isLoading,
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