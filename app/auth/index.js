import { useEffect, useState } from "react";
import { Text, View, TextInput, Button } from "react-native";
import { Link, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../../src/contexts/AuthContext";

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async () => {
    // Simulate login and store the token
    console.log("Logging in...");

    await login("DUMMY-TOKEN", "USER-AKKIEI");
    console.log("before login redirect");

    router.replace("/chat");
    console.log("after login redirect");
  };

  return (
    <View>
      <Text>Login</Text>
      <TextInput placeholder="Username" />
      <TextInput placeholder="Password" secureTextEntry />
      <Button title="Login" onPress={handleLogin} />
      <Link href="/auth/signUp">Don't have an account? Sign Up</Link>
    </View>
  );
}
