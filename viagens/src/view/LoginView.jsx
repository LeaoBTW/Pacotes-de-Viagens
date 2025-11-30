import { } from "@env";
import { Button, Card, Snackbar, Text, TextInput } from "react-native-paper"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, KeyboardAvoidingView, Linking } from "react-native";
import { useEffect, useState } from "react";
import { useAuth } from "./components/authProvider/AuthProvider";
import { githubApi, loginApi, URL } from "../service/LoginService";
import * as WebBrowser from 'expo-web-browser';

const LoginView = ( {navigation} )=>{

    const [showPass, setShowPass] = useState(true)
    const [campos, setCampos] = useState({email: 'admin@gmail.com',senha: '123'})
    const [showSnack, setShowSnack] = 
        useState({ show: false, message:'Login ou Senha incorreta.'})
    
    const [loading, setLoading] = useState(false);
    const {login} = useAuth();
    

    useEffect(()=>{
        const id = setTimeout(() => {
          setShowSnack( {...showSnack, show: false } )
        }, 5000);
        return ()=> clearTimeout(id)
    },[showSnack])

const handleLogin = async () => {
  setLoading(true);
  const { email, senha } = campos;

  try {
    const response = await loginApi(email, senha); 

    if (response && response.accessToken) {
      // backend returns { user, accessToken }
      login(response.accessToken, response.user);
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

const handleGitHubLogin = async () => {
  setLoading(true);
  try {
    const response = await githubApi();
    console.log("response View: " + response);
    
    if (response && response.accessToken) {
      login(response.accessToken);
    } else {
      setShowSnack({
        show: true,
        message: "Falha no login com o GitHub.",
      });
    }
  } catch (error) {
    console.error("Erro no login com GitHub:", error);
    setShowSnack({
      show: true,
      message: "Ocorreu um erro durante o login com o GitHub.",
    });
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
                {/* <Button disabled={!request} onPress={() => { promptAsync(); }} >
                    Login com Google
                </Button> */}
                <Button
                    onPress={()=>{handleGitHubLogin();}}
                >
                    Login com GitHub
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