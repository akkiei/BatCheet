// app/(tabs)/chats/index.js
import { Text, View, Button } from "react-native";
import { Link, router } from "expo-router";
import { useAuth } from "../../../src/contexts/AuthContext";
import { useEffect } from "react";
export default function ChatList() {
  const { user } = useAuth();

  console.log("Logged in user:", user);

  useEffect(() => {
    console.log("Logged in user:", user);
    if (user == null) {
      router.replace("/auth");
    }
  }, [user]);

  return (
    <View>
      <Text>Chat List</Text>
      {/* Replace with dynamic chat list */}
      <Link href="/chats/1">Go to Chat Room</Link>
    </View>
  );
}
