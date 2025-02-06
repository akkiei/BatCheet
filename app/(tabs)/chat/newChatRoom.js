import { useState, useEffect, useLayoutEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useAuth } from "../../../src/contexts/AuthContext";
import { supabase } from "../../../src/utils/supabaseClient";
import { Ionicons } from "@expo/vector-icons";

export default function ChatRoom() {
  const { user } = useAuth();
  // Extract the dynamic id parameter from the URL as chatId.
  const { receiverName, receiverId } = useLocalSearchParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const navigation = useNavigation();
  console.log("receiver", receiverName, receiverId);

  useEffect(() => {
    // check if chat already exists for receiver
    const fetchChat = async () => {
      try {
        const { data, error } = await supabase
          .from("chats")
          .select("*")
          .eq("sender", user.id)
          .eq("receiver", receiverId);
        if (error) {
          console.error("Error fetching chat:", error.message);
        } else if (data.length > 0) {
          const chatId = data[0].id;
          router.replace({
            pathname: `/chat/${chatId}`,
            params: {
              receiver: receiverName,
            },
          });
        }
      } catch (error) {
        console.error("Error fetching chat:", error.message);
      }
    };
    fetchChat();
  }, []);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    // create Chat instance for first time only
    try {
      const { data, chatError } = await supabase
        .from("chats")
        .insert([
          {
            sender: user.id,
            receiver: receiverId,
          },
        ])
        .select()
        .single();
      console.log("chat created:", data);

      if (chatError) {
        console.error("Error creating chat:", chatError.message);
        throw chatError;
      }
      const { error } = await supabase.from("messages").insert([
        {
          sender: user.id,
          chat: data.id,
          content: newMessage,
        },
      ]);

      if (error) {
        console.error("Error sending message:", error.message);
      }
      router.replace({
        pathname: `/chat/${data.id}`,
        params: {
          receiver: receiverName,
        },
      });
    } catch (error) {
      console.error("Send message error:", error.message);
    }
  };

  // Set the header title for the Chat Room.
  useLayoutEffect(() => {
    navigation.setOptions({
      title: receiverName?.toUpperCase() || "Chat",
      headerLeft: () => null,
    });
  }, [navigation]);

  // Render each message bubble
  const renderMessage = ({ item }) => {
    const isOutgoing = item.sender === user?.id;
    return (
      <View
        style={[
          styles.messageContainer,
          isOutgoing ? styles.outgoing : styles.incoming,
        ]}
      >
        <Text style={styles.messageText}>{item.content}</Text>
        {/* Optionally add timestamp: */}
        <Text style={styles.timestamp}>
          {new Date(item.created_at).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
      />
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Type a message..."
          value={newMessage}
          onChangeText={setNewMessage}
          style={styles.input}
          multiline
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendButton}>
          <Ionicons name="send" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e5ddd5" },
  messagesList: {
    flexGrow: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 10,
    paddingVertical: 20,
  },
  messageContainer: {
    marginVertical: 4,
    padding: 10,
    borderRadius: 10,
    maxWidth: "80%",
  },
  outgoing: {
    alignSelf: "flex-end",
    backgroundColor: "#acc8c6",
    borderBottomRightRadius: 0,
  },
  incoming: {
    alignSelf: "flex-start",
    backgroundColor: "#ffd",
    borderBottomLeftRadius: 0,
  },
  messageText: { fontSize: 16, color: "#000" },
  timestamp: {
    fontSize: 10,
    color: "#555",
    alignSelf: "flex-end",
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    backgroundColor: "#fff",
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: "#614C7E",
    width: 45,
    height: 45,
    borderRadius: 45 / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
