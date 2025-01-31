import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../utils/supabaseClient";
import CryptoJS from "crypto-js";
import { Alert } from "react-native";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
          setIsLoggedIn(true);
        }
      } catch (error) {
        console.error("Error checking login status:", error);
      }
    };
    checkLoginStatus();
  }, []);

  const mapSupabaseError = (error) => {
    if (!error) return "An unknown error occurred.";
    const errorMap = {
      23505: "Username already exists.",
      "28P01": "Invalid username or password.",
      P0001: "Custom database error.",
      "22P02": "Invalid input format.",
    };
    return errorMap[error.code] || error.message || "Something went wrong.";
  };

  const hashPassword = (password) => {
    if (!password || typeof password !== "string") {
      throw new Error("Invalid input: Password must be a string");
    }
    return CryptoJS.SHA256(password).toString();
  };

  const login = async (username, password) => {
    try {
      const { data: user, error } = await supabase
        .from("users")
        .select("*")
        .eq("username", username)
        .single();

      if (error || !user) {
        throw new Error("Invalid username or password");
      }

      const hashedInputPassword = hashPassword(password);
      if (hashedInputPassword !== user.password) {
        throw new Error("Invalid username or password");
      }

      await AsyncStorage.setItem("user", JSON.stringify(user));
      setUser(user);
      setIsLoggedIn(true);
    } catch (error) {
      console.error("Login Error:", error);
      throw new Error(mapSupabaseError(error));
    }
  };

  const signup = async (username, password) => {
    try {
      const hashedPassword = hashPassword(password);

      const { data, error } = await supabase
        .from("users")
        .insert([{ username, password: hashedPassword }])
        .select()
        .single();

      if (error) {
        Alert.alert("Error", mapSupabaseError(error));
      }

      await AsyncStorage.setItem("user", JSON.stringify(data));
      setUser(data);
      setIsLoggedIn(true);
    } catch (error) {
      console.error("Signup Error:", error);
      Alert.alert("Error", mapSupabaseError(error));
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem("user");
      setUser(null);
      setIsLoggedIn(false);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
