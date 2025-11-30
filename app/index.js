import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { validateUser } from "../storage/userStorage";
import { Ionicons } from "@expo/vector-icons";

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("❌ Error", "Username and password cannot be empty!");
      return;
    }

    const valid = await validateUser(username, password);
    if (valid) {
      router.replace({ pathname: "/notes", params: { username } });
    } else {
      Alert.alert("❌ Invalid credentials", "Please try again.");
    }
  };

  return (
    <LinearGradient colors={["#5A60F1", "#9B4DFF"]} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        {/* App Title - Top Section */}
        <Animated.View style={[styles.titleContainer, { opacity: fadeAnim }]}>
          <Text style={styles.appTitle}>TaskBar</Text>
        </Animated.View>

        {/* Login Form - Bottom Section */}
        <Animated.View
          style={[styles.formContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        >
          <Text style={styles.title}>📝 Login</Text>

          {/* Username Input */}
          <TextInput
            placeholder="Username"
            placeholderTextColor="#aaa"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
          />

          {/* Password Input with show/hide */}
          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Password"
              placeholderTextColor="#aaa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              style={styles.passwordInput}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off" : "eye"}
                size={24}
                color="#5A60F1"
                style={{ marginLeft: 10 }}
              />
            </TouchableOpacity>
          </View>

          {/* Login Button */}
          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Login 🚀</Text>
          </TouchableOpacity>

          {/* Switch to Signup */}
          <TouchableOpacity onPress={() => router.push("/signup")}>
            <Text style={styles.switchText}>Don't have an account? Sign Up ✨</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  titleContainer: {
    flex: 2,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: "10%",
  },
  formContainer: {
    flex: 3,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  appTitle: {
    fontSize: 48,
    fontWeight: "900",
    color: "white",
    marginBottom: 10,
    textAlign: "center",
    textShadowColor: "#000",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    marginBottom: 30,
    textAlign: "center",
  },
  input: {
    width: "80%",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    fontSize: 18,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "80%",
    backgroundColor: "white",
    paddingHorizontal: 15,
    borderRadius: 15,
    marginBottom: 20,
  },
  passwordInput: {
    flex: 1,
    height: 55,
    fontSize: 18,
    color: "#333",
  },
  button: {
    width: "80%",
    backgroundColor: "#FF6B6B",
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 15,
  },
  buttonText: { color: "white", fontSize: 20, fontWeight: "bold" },
  switchText: { color: "white", marginTop: 10, fontSize: 16 },
});
