// app/auth/signup.js
import { Text, View, TextInput, Button } from "react-native";
import { Link, useRouter } from "expo-router";

export default function Signup() {
  const router = useRouter();

  const handleSignup = async () => {
    // Simulate signup and store the token
    console.log("Signing up...");
    
    await AsyncStorage.setItem("userToken", "abc123");
    // Redirect to the chats page after successful signup
    router.replace("/chat");
  };

  return (
    <View>
      <Text>Sign Up</Text>
      <TextInput placeholder="Username" />
      <TextInput placeholder="Email" />
      <TextInput placeholder="Password" secureTextEntry />
      <Button title="Sign Up" onPress={handleSignup} />
      <Link href="/auth">Already have an account? Login</Link>
    </View>
  );
}
