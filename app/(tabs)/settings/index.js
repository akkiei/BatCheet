// app/(tabs)/settings/index.js
import { Text, View, Button } from "react-native";
import { Link } from "expo-router";
import { useAuth } from "../../../src/contexts/AuthContext";
export default function Settings() {
  const { logout } = useAuth();
  return (
    <View>
      <Text>Settings</Text>
      <Link href="/settings/profile">Profile</Link>
      <Link href="/settings/preferences">Preferences</Link>
      <Button title="Logout" onPress={logout} />
    </View>
  );
}
