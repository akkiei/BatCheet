import { useState, useLayoutEffect } from "react";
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

export default function Signup() {
  const router = useRouter();
  const { signup } = useAuth();
  const navigation = useNavigation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Welcome To BatCheet",
      headerLeft: () => true, // Hides the back button
    });
  }, [navigation]);
  const handleSignup = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Please enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      await signup(username, password);
      router.replace("/chat");
    } catch (error) {
      Alert.alert("Signup Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", alignSelf: "center" }}>
        Sign Up Here!!
      </Text>
      <TextInput
        placeholder="Choose a username"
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
        <Button title={"Sign Up"} onPress={handleSignup} disabled={loading} />
      )}

      <Link href="/auth" style={{ color: "brown", marginTop: 20 }}>
        Already have an account? Login !!
      </Link>
    </View>
  );
}
