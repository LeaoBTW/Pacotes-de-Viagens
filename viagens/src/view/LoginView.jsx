import { } from "@env";
import { Button, Card, Snackbar, Text, TextInput } from "react-native-paper"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, KeyboardAvoidingView } from "react-native";
import { useEffect, useState } from "react";
import { useAuth } from "./components/authProvider/AuthProvider";
import { loginApi, URL } from "../service/LoginService";
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

const LoginView = ( {navigation} )=>{

    const [showPass, setShowPass] = useState(true)
    const [campos, setCampos] = useState({email: 'admin',senha: '123'})
    const [showSnack, setShowSnack] = 
        useState({ show: false, message:'Login ou Senha incorreta.'})
    
    const [loading, setLoading] = useState(false);
    const {login} = useAuth();
    const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

    const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
        expoClientId: process.env.EXPO_CLIENT_ID,
        androidClientId: process.env.ANDROID_CLIENT_ID,
        webClientId: CLIENT_ID,
    });

    useEffect(()=>{
        const id = setTimeout(() => {
          setShowSnack( {...showSnack, show: false } )
        }, 5000);
        return ()=> clearTimeout(id)
    },[showSnack])

    useEffect(() => {
        if (response?.type === 'success') {
          const { id_token } = response.params;
          fetch(`${URL}/auth/google`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id_token }),
          })
          .then(res => {
            if (!res.ok) {
              throw new Error(`O servidor respondeu com o status: ${res.status}`);
            }
            return res.json();
          })
          .then(data => {
              if(data.accessToken && data.refreshToken){
                  login(data.accessToken, data.refreshToken);
              } else {
                throw new Error("Resposta da API inválida. Faltam tokens.");
              }
          })
          .catch(err => {
              console.error("Erro no fluxo de login com Google:",err);
              setShowSnack({ show: true, message: "Erro ao fazer login com o Google." });
          });
        } else if (response?.type === 'error') {
            console.error("Erro no prompt de autenticação do Google:", response.error);
            setShowSnack({ show: true, message: "Não foi possível iniciar o login com Google." });
        }
      }, [response]);

const handleLogin = async () => {
  setLoading(true);
  const { email, senha } = campos;

  try {
    const response = await loginApi(email, senha); 

    if (response && response.accessToken&& response.refreshToken) {
      login(response.accessToken, response.refreshToken);
    } else {
      setCampos({ email: "", senha: "" });
      setShowSnack({
        show: true,
        message: response?.message || "Login ou Senha incorreta.",
      });
    }
  } catch (error) {
    console.error("Erro na requisição de login:", error);

    setCampos({ email: "", senha: "" });

    let errorMessage = "Erro de conexão. Verifique sua rede/IP.";
    if (error.response && error.response.data.message) {
      errorMessage = error.response.data.message;
    }

    setShowSnack({ show: true, message: errorMessage });
  } finally {
    setLoading(false);
  }
};

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <KeyboardAvoidingView style={{ flex: 1 }}>
          <Pressable
            onPress={() => {
              Keyboard.dismiss();
            }}
          >
            <Card mode="elevated">
              <Card.Title />
              <Card.Content>
                <Text variant="titleLarge">LOGIN</Text>

                <TextInput
                  mode="outlined"
                  right={<TextInput.Icon icon="email" />}
                  value={campos.email}
                  onChangeText={(e) => setCampos({ ...campos, email: e })}
                  label="email"
                />

                <TextInput
                  mode="outlined"
                  label="Senha"
                  secureTextEntry={showPass}
                  value={campos.senha}
                  onChangeText={(e) => setCampos({ ...campos, senha: e })}
                  right={
                    <TextInput.Icon
                      icon={showPass ? "eye" : "eye-closed"}
                      onPress={() => setShowPass(!showPass)}
                    />
                  }
                />
              </Card.Content>
              <Card.Actions>
                <Button
                  onPress={handleLogin}
                  disabled={loading}
                  loading={loading}
                >
                  Ok
                </Button>
              </Card.Actions>
              <Card.Actions>
                <Button
                    disabled={!request}
                    onPress={() => {
                        promptAsync();
                    }}
                >
                    Login com Google
                </Button>
              </Card.Actions>
            </Card>
          </Pressable>
        </KeyboardAvoidingView>

        <SafeAreaProvider>
          <Snackbar visible={showSnack.show}>{showSnack.message}</Snackbar>
        </SafeAreaProvider>
      </SafeAreaView>
    );
}

const styles = StyleSheet.create({
  container:{
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    paddingTop: 200,
    backgroundColor: '#000',
    width: '100%',
  }
})

export default LoginView