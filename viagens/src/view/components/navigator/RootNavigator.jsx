import { useAuth } from "../authProvider/AuthProvider";
import AuthNavigator from "./AuthNavigator";
import MenuDrawer from "./MenuDrawer";
import { View, ActivityIndicator } from 'react-native';

function RootNavigator() {
    const {isAuthenticated, isLoading} = useAuth();

    if (isLoading){
        return (
            <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
                <ActivityIndicator size="large" />
            </View>
        )
    }

    return (
        isAuthenticated ? <MenuDrawer /> : <AuthNavigator />
    )
}

export default RootNavigator;