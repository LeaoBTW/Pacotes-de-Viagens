import { createContext, useContext, useState } from "react";


const AuthContext = createContext(null)


const useAuth = ()=>{
    return useContext(AuthContext)
}

const AuthProvider = ({children}) =>{

    const [logado, setLogado] = useState(null)
    const [nome, setNome] = useState("Zezin da Silva")
    const [isAuthenticated, setIsAuthencticated ] = useState(false);

    const login = (email, senha)=>{
        if (email.toLowerCase() == 'admin' && senha == '123'){
            setLogado({id: 1, nome: 'Iago Silva', idade: 26, saldo: 10000, tipo: 'admin'})
            setIsAuthencticated(true);
            return true
        }
        if (email.toLowerCase() == 'user' && senha == '123'){
            setLogado({id: 2, nome: 'Gabriel Leão', idade: 32, saldo: 300, tipo: 'apostador'})
            return true
        }
        setLogado(null)
        return false
      }

      const logout = () =>{
        setLogado(null)
        setNome('')

      }


    return (
        <AuthContext.Provider value={{logado, nome ,login, logout, isAuthenticated}}>
            {children}
        </AuthContext.Provider>
    )

}

export {useAuth, AuthProvider};