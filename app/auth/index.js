import { useEffect, useState, useLayoutEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Link, useRouter, useNavigation } from "expo-router";
import { useAuth } from "../../src/contexts/AuthContext";

export default function Login() {
  const router = useRouter();
  const { login, isLoggedIn } = useAuth();
  const navigation = useNavigation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Hey", "Please fill in all the fields");
      return;
    }

    setLoading(true);
    try {
      await login(username, password);
      router.replace("/chat");
    } catch (error) {
      Alert.alert("Login Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Welcome to BatCheet",
      headerLeft: () => false, // Hides the back button
    });
  }, [navigation]);

  useEffect(() => {
    if (isLoggedIn) {
      router.replace("/chat");
    }
  }, [isLoggedIn]);

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 17, fontWeight: "300", alignSelf: "center" }}>
        Enter Your Credentials to Login
      </Text>
      <TextInput
        placeholder="UserName"
        value={username}
        onChangeText={setUsername}
        keyboardType="default"
        autoCapitalize="none"
        style={{ borderWidth: 1, marginVertical: 10, padding: 8 }}
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1, marginVertical: 10, padding: 8 }}
      />

      {loading ? (
        <ActivityIndicator size="large" color="blue" />
      ) : (
        <Button title={"Login"} onPress={handleLogin} disabled={loading} />
      )}

      <Link href="/auth/signUp" style={{ color: "brown", marginTop: 20 }}>
        Don't have an account? Sign Up Here!
      </Link>
    </View>
  );
}
