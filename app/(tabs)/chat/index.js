// app/(tabs)/chats/index.js
import { Text, View, Button } from "react-native";
import { Link } from "expo-router";
import { useAuth } from "../../../src/contexts/AuthContext";
export default function ChatList() {
  const { user } = useAuth();

  console.log("Logged in user:", user);

  return (
    <View>
      <Text>Chat List</Text>
      {/* Replace with dynamic chat list */}
      <Link href="/chats/1">Go to Chat Room</Link>
    </View>
  );
}
