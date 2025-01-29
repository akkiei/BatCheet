import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = await AsyncStorage.getItem("userToken");
      setIsLoggedIn(!!token); // Convert token existence to boolean
    };

    checkLoginStatus();
  }, []);

  const login = async (token, user) => {
    try {
      console.log("User logged in:", token);
      await AsyncStorage.setItem("userToken", token);
      await AsyncStorage.setItem("user", user); // replace with User Object
      setIsLoggedIn(true);
      setUser(user);
    } catch (error) {
      console.error("Error during login:", error);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("userToken");
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout, user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
