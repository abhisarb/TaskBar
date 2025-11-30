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
import { createUser } from "../storage/userStorage";
import { Ionicons } from "@expo/vector-icons";

export default function Signup() {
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

  const signup = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("❌ Error", "Username and password cannot be empty");
      return;
    }

    const result = await createUser(username.trim(), password.trim());
    if (result.success) {
      Alert.alert("✅ Success", "Account created!");
      router.replace({ pathname: "/notes", params: { username } });
    } else {
      Alert.alert("❌ Error", result.message);
    }
  };

  return (
    <LinearGradient colors={["#5A60F1", "#9B4DFF"]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center" }}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], width: "90%" }}>
            <Text style={styles.appName}>TaskBar 📝</Text>
            <Text style={styles.title}>Create Account ✨</Text>

            <TextInput
              placeholder="Username"
              placeholderTextColor="#eee"
              style={styles.input}
              value={username}
              onChangeText={setUsername}
            />

            <View style={{ position: "relative" }}>
              <TextInput
                placeholder="Password"
                placeholderTextColor="#eebbbbff"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={showPassword}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons name={showPassword ? "eye-off" : "eye"} size={24} color="#bec0e8ff" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={signup}>
              <Text style={styles.buttonText}>Sign Up 🚀</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.loginLink} onPress={() => router.push("/")}>
              <Text style={styles.loginText}>Already have an account? 🔑 Login</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appName: { fontSize: 32, color: "white", fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  title: { fontSize: 26, color: "white", fontWeight: "bold", marginBottom: 30, textAlign: "center" },
  input: {
    backgroundColor: "rgba(255,255,255,0.2)",
    color: "white",
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 18,
  },
  eyeBtn: { position: "absolute", right: 14, top: 14 },
  button: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#5A60F1", fontWeight: "bold", fontSize: 18 },
  loginLink: { marginTop: 16 },
  loginText: { color: "white", textAlign: "center", fontSize: 16 },
});
