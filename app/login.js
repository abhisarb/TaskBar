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
  ScrollView,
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
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const login = async () => {
    const valid = await validateUser(username, password);
    if (valid) {
      router.replace({ pathname: "/notes", params: { username } });
    } else {
      Alert.alert("❌ Login Failed", "Invalid username or password");
    }
  };

  return (
    <LinearGradient colors={["#5A60F1", "#9B4DFF"]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center" }}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], width: "90%" }}
          >
            <Text style={styles.appTitle}>📝 TaskBar</Text>
            <Text style={styles.subtitle}>👋 Welcome Back</Text>

            <TextInput
              placeholder="Username"
              placeholderTextColor="#eee"
              style={styles.input}
              value={username}
              onChangeText={setUsername}
            />

            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Password"
                placeholderTextColor="#efdcdcff"
                style={[styles.input, { flex: 1 }]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={24}
                  color="black"
                  style={{ marginLeft: 10 }}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={login}>
              <Text style={styles.buttonText}>Login 🚀</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signupLink}
              onPress={() => router.push("/signup")}
            >
              <Text style={styles.signupText}>Don't have an account? ✨ Sign up</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 36,
    color: "white",
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 24,
    color: "white",
    marginBottom: 30,
    textAlign: "center",
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.2)",
    color: "Green",
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 18,
  },
  passwordContainer: {
    flexDirection: "center",
    alignItems: "center",
    backgroundColor: "rgba(206, 170, 170, 0.2)",
    borderRadius: 12,
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#47604dff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  appTitle: {
    fontSize: 48,
    fontWeight: "bold",
    color: "blue",
    marginBottom: 20,
    textAlign: "center",
    textShadowColor: "#e94d4dff",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
  },
  buttonText: { color: "#5A60F1", fontWeight: "bold", fontSize: 18 },
  signupLink: { marginTop: 16 },
  signupText: { color: "white", textAlign: "center", fontSize: 16 },
});
