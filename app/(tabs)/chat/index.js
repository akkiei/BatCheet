import { useState, useEffect, useLayoutEffect } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
} from "react-native";
import { useRouter, useNavigation } from "expo-router";
import { supabase } from "../../../src/utils/supabaseClient";
import { useAuth } from "../../../src/contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";

export default function ChatList() {
  const router = useRouter();
  const { user } = useAuth();
  const [chats, setChats] = useState([]); // This will hold recent chats or search results
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  // Fetch recent chats (default view)
  const fetchRecentChats = async () => {
    setLoading(true);
    try {
      // Query messages where the user is sender or receiver, ordered by most recent
      const { data, error } = await supabase
        .from("chats")
        .select(
          "*, sender:users!chats_sender_fkey(id, username, avatar_url), receiver:users!chats_receiver_fkey(id, username, avatar_url)"
        )
        .or(`sender.eq.${user.id},receiver.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      console.log("Recent Chats:", data);

      const chatPartners = new Set();
      const chatWithUsers = [];
      data.forEach((chat) => {
        if (chat.sender.id === user.id && chat.receiver.id) {
          if (!chatPartners.has[chat.receiver.id]) {
            chatPartners.add(chat.receiver.id);
            chatWithUsers.push({ chat_id: chat.id, user: chat.receiver });
          }
        } else if (chat.sender.id && chat.sender.id !== user.id) {
          if (!chatPartners.has(chat.sender.id)) {
            chatPartners.add(chat.sender.id);
            chatWithUsers.push({ chat_id: chat.id, user: chat.sender });
          }
        }
      });
      console.log("chatWithUsers", chatWithUsers);
      console.log("chatPartners", chatPartners);

      // const recentChats = await getUserProfile(chatWithUsers);
      // console.log("Recent Chats:", recentChats);

      setChats(chatWithUsers);
    } catch (error) {
      console.error("Error fetching recent chats:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const getUserIdFromChat = (userChats) => {
    if (!userChats) return [];
    return userChats.map((userChat) => userChat?.userToDisplay?.id);
  };

  const getUserProfile = async (userChats) => {
    if (!userChats) return [];
    const userIds = getUserIdFromChat(userChats);
    try {
      const { data, error } = await supabase
        .from("users")
        .select("id, username, avatar_url")
        .in("id", userIds);

      if (error) throw error;
      console.log("Recent Chats:", data);
      return data;
    } catch (error) {
      console.error("Error fetching user profile:", error.message);
      return null;
    }
  };

  // Search for users by username when the query is non-empty.
  const searchUser = async (query) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("users")
        .select("id,username,avatar_url")
        .ilike("username", `%${query}%`)
        .neq("id", user.id);

      if (error) throw error;
      console.log("query result", data);

      setChats(data || []);
    } catch (error) {
      console.error("Error fetching users:", error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle search input changes.
  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.trim().length === 0) {
      // Empty query: show recent chats.
      fetchRecentChats();
    } else {
      // Non-empty query: search users.
      searchUser(text);
    }
  };
  const handleDeleteChat = (chat_id) => {
    Alert.alert("Delete Chat", "Are you sure you want to delete this chat?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const { error } = await supabase
              .from("chats")
              .delete()
              .eq("id", chat_id);
            if (error) throw error;
            // Remove deleted chat from local state.
            setChats((prevChats) =>
              prevChats.filter((chat) => chat.chat_id !== chat_id)
            );
          } catch (error) {
            console.error("Error deleting chat:", error.message);
          }
        },
      },
    ]);
  };

  // On initial mount, load recent chats if no search query is present.
  useEffect(() => {
    if (!searchQuery.trim()) {
      fetchRecentChats();
    }
  }, [user]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Chats",
      headerLeft: () => false, // Hides the back button
    });
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>Chats</Text> */}
      <TextInput
        placeholder="Search by the Username"
        value={searchQuery}
        onChangeText={handleSearch}
        style={styles.input}
      />
      {loading ? (
        <ActivityIndicator size="large" color="blue" />
      ) : searchQuery.trim().length === 0 ? (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.chat_id}
          renderItem={({ item }) => (
            <View style={styles.chatRow}>
              <TouchableOpacity
                onPress={() => {
                  router.push({
                    pathname: `/chat/${item.chat_id}`,
                    params: {
                      receiver: item?.user?.username,
                    },
                  });
                }} // this should be chat id
                style={styles.itemContainer}
              >
                {item.user.avatar_url ? (
                  <Image
                    source={{ uri: item.user.avatar_url }}
                    style={styles.avatar}
                  />
                ) : (
                  <Ionicons
                    name="person-circle-outline"
                    size={40}
                    color="#abc"
                    style={styles.avatar}
                  />
                )}

                <Text style={styles.itemText}>{item?.user?.username}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeleteChat(item.chat_id)}
                style={styles.deleteButton}
              >
                <Ionicons name="trash-outline" size={20} color="red" />
              </TouchableOpacity>
            </View>
          )}
        />
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                router.push({
                  pathname: `/chat/newChatRoom`,
                  params: {
                    receiverName: item?.username,
                    receiverId: item?.id,
                  },
                });
              }} // this should be chat id
              style={styles.itemContainer}
            >
              {item.user.avatar_url ? (
                <Image
                  source={{ uri: item.user.avatar_url }}
                  style={styles.avatar}
                />
              ) : (
                <Ionicons
                  name="person-circle-outline"
                  size={40}
                  color="#ccc"
                  style={styles.avatar}
                />
              )}

              <Text style={styles.itemText}>{item?.username}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f9f9f9",
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  itemText: { fontSize: 18, textTransform: "capitalize", color: "#333" },
  deleteButton: {
    padding: 8,
  },
});
