import { createContext, useContext, useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null)


const useAuth = ()=>{
    return useContext(AuthContext)
}

const AuthProvider = ({children}) =>{

    const [logado, setLogado] = useState(null);
    const [nome, setNome] = useState("Zezin da Silva");
    const [authToken, setAuthToken] = useState(null);

    const login = async (accessToken) => {

      await AsyncStorage.setItem("@acessToken", accessToken);

      setAuthToken(accessToken);
      setLogado({nome: 'Usuário logado!'});
    };

      const logout = async () => {
        setLogado(null);
        setNome("");
        setAuthToken(null);

        await AsyncStorage.removeItem("@acessToken");
      };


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