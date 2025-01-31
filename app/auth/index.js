import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { useAuth } from "../../src/contexts/AuthContext";

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();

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

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", alignSelf: "center" }}>
        Welcome to Bazinga!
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

      <Link href="/auth/signUp" style={{ marginTop: 10, color: "brown" }}>
        Don't have an account? Sign Up Here!
      </Link>
    </View>
  );
}
