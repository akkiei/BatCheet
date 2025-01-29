// app/(tabs)/chats/[id].js
import { Text, View } from "react-native";

export default function ChatRoom({ params }) {
  return (
    <View>
      <Text>Chat Room {params?.id}</Text>
      {/* Here, you can display chat messages based on the chat ID */}
    </View>
  );
}
