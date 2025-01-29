import { useEffect, useState } from "react";
import { useRouter, Slot, Stack } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text } from "react-native";
import { AuthProvider, useAuth } from "../src/contexts/AuthContext";

export default function Layout() {
  return (
    <AuthProvider>
      <AuthHandler />
    </AuthProvider>
  );
}
function AuthHandler() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoggedIn === false) {
      router.replace("/auth"); // Redirect if not logged in
    }
  }, [isLoggedIn]);

  if (isLoggedIn === null) {
    return (
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitleAlign: "center",
        headerStyle: { backgroundColor: "#6200ea" },
        headerTintColor: "#fff",
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="auth/index"
        options={{ headerShown: true, title: "Login" }}
      />
    </Stack>
  ); // This allows children routes to render
}
