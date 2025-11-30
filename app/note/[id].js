import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Animated,
  Alert
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getUserNotes, addOrUpdateNote } from "../../storage/userStorage";

export default function EditNote() {
  const { username, id } = useLocalSearchParams();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUri, setImageUri] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    (async () => {
      const notes = await getUserNotes(username);
      const note = notes.find((n) => n.id === id);
      if (note) {
        setTitle(note.title);
        setBody(note.body);
        setImageUri(note.imageUri || null);
      }
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true })
      ]).start();
    })();
  }, []);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (!res.canceled) setImageUri(res.assets[0].uri);
  };

  const takePhoto = async () => {
    const res = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!res.canceled) setImageUri(res.assets[0].uri);
  };

  const save = async () => {
    if (!title.trim()) return Alert.alert("⚠️ Error", "Title cannot be empty");
    await addOrUpdateNote(username, { id, title: title.trim(), body: body.trim(), imageUri });
    router.replace({ pathname: "/notes", params: { username } });
  };

  return (
    <LinearGradient colors={["#5A60F1", "#9B4DFF"]} style={styles.container}>
      <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.title}>✏️ Edit Note</Text>

        <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <TextInput placeholder="Title ✏️" placeholderTextColor="#aaa" style={styles.input} value={title} onChangeText={setTitle} />
          <TextInput placeholder="Body 📝" placeholderTextColor="#aaa" style={[styles.input, styles.bodyInput]} value={body} onChangeText={setBody} multiline />

          {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}

          <View style={styles.row}>
            <TouchableOpacity style={styles.iconBtn} onPress={pickImage}>
              <Ionicons name="image" size={24} color="#5A60F1" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={takePhoto}>
              <Ionicons name="camera" size={24} color="#5A60F1" />
            </TouchableOpacity>
          </View>
        </ScrollView>

        <TouchableOpacity style={styles.saveBtn} onPress={save}>
          <Text style={styles.saveText}>💾 Save Changes</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: { width: "100%", maxHeight: "90%", padding: 20, backgroundColor: "white", borderRadius: 20, elevation: 10 },
  scrollContent: { flexGrow: 0, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: "bold", color: "#5A60F1", textAlign: "center", marginBottom: 15 },
  input: { borderWidth: 1, borderColor: "#ddd", padding: 12, borderRadius: 10, fontSize: 16, marginBottom: 12 },
  bodyInput: { height: 120, textAlignVertical: "top" },
  preview: { width: "100%", height: 400, borderRadius: 12, marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "center", marginVertical: 10 },
  iconBtn: { backgroundColor: "#eee", padding: 12, borderRadius: 10, marginHorizontal: 6 },
  saveBtn: { backgroundColor: "#5A60F1", padding: 14, borderRadius: 12, alignItems: "center", marginTop: 10 },
  saveText: { color: "white", fontSize: 18, fontWeight: "bold" },
});
