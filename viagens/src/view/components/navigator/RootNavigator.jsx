import { useAuth } from "../authProvider/AuthProvider";
import AuthNavigator from "./AuthNavigator";
import MenuDrawer from "./MenuDrawer";

function RootNavigator() {
    const {isAuthenticated, isLoading} = useAuth();

    if (isLoading){
        // return <LoadindScren></LoadindScren>
    }

    return (
        isAuthenticated ? <MenuDrawer /> : <AuthNavigator />
    )
}

export default RootNavigator;