import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Animated,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getUserNotes, deleteNote } from "../storage/userStorage";

export default function Notes() {
  const { username } = useLocalSearchParams();
  const router = useRouter();

  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("updated_desc");
  const [expandedNoteId, setExpandedNoteId] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    refresh();
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const refresh = async () => {
    const loaded = await getUserNotes(username);
    setNotes(loaded);
  };

  const logout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel" },
      { text: "Logout", style: "destructive", onPress: () => router.replace("/") },
    ]);
  };

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    let result = notes.filter(
      (n) => (n.title || "").toLowerCase().includes(q) || (n.body || "").toLowerCase().includes(q)
    );

    switch (sortBy) {
      case "updated_desc": result.sort((a, b) => b.updatedAt - a.updatedAt); break;
      case "updated_asc": result.sort((a, b) => a.updatedAt - b.updatedAt); break;
      case "title_asc": result.sort((a, b) => (a.title || "").localeCompare(b.title || "")); break;
      case "title_desc": result.sort((a, b) => (b.title || "").localeCompare(a.title || "")); break;
    }

    return result;
  }, [query, sortBy, notes]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        <View style={styles.header}>
          <Text style={styles.appName}>TaskBar 📝</Text>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Welcome, {username} 👋</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#aaa" />
          <TextInput
            placeholder="Search notes..."
            value={query}
            onChangeText={setQuery}
            style={styles.search}
          />
        </View>

        <View style={styles.sortRow}>
          <Text style={{ fontWeight: "bold", color: "#5A60F1" }}>Sort By:</Text>
          <TouchableOpacity
            onPress={() => setSortBy("updated_desc")}
            style={[styles.sortBtn, sortBy === "updated_desc" && styles.sortBtnActive]}
          >
            <Text style={sortBy === "updated_desc" && styles.sortTextActive}>Updated ↓</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy("updated_asc")}
            style={[styles.sortBtn, sortBy === "updated_asc" && styles.sortBtnActive]}
          >
            <Text style={sortBy === "updated_asc" && styles.sortTextActive}>Updated ↑</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy("title_asc")}
            style={[styles.sortBtn, sortBy === "title_asc" && styles.sortBtnActive]}
          >
            <Text style={sortBy === "title_asc" && styles.sortTextActive}>Title A→Z</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy("title_desc")}
            style={[styles.sortBtn, sortBy === "title_desc" && styles.sortBtnActive]}
          >
            <Text style={sortBy === "title_desc" && styles.sortTextActive}>Title Z→A</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isExpanded = expandedNoteId === item.id;
          return (
            <Animated.View style={styles.card}>
              <TouchableOpacity onPress={() => setExpandedNoteId(isExpanded ? null : item.id)}>
                <View style={styles.row}>
                  {item.imageUri ? (
                    <Image source={{ uri: item.imageUri }} style={styles.thumb} />
                  ) : (
                    <View style={[styles.thumb, styles.noThumb]}>
                      <Ionicons name="image" size={24} color="#888" />
                    </View>
                  )}

                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text numberOfLines={isExpanded ? undefined : 1}>{item.body}</Text>
                    <Text style={styles.date}>{new Date(item.updatedAt).toLocaleString()}</Text>
                  </View>

                  <TouchableOpacity onPress={() => deleteNote(username, item.id).then(refresh)}>
                    <Ionicons name="trash" size={24} color="#ff5555" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.expandedContent}>
                  {item.imageUri && (
                    <Image source={{ uri: item.imageUri }} style={styles.expandedImage} />
                  )}
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => router.push({ pathname: `/note/${item.id}`, params: { username } })}
                  >
                    <Ionicons name="pencil" size={18} color="white" />
                    <Text style={styles.editBtnText}>Edit Note</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Animated.View>
          );
        }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push({ pathname: "/note/new", params: { username } })}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: "#F4F3FF" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, paddingTop: 20 },
  appName: { fontSize: 26, fontWeight: "bold", color: "#5A60F1" },
  logoutBtn: { backgroundColor: "#FF6B6B", padding: 8, borderRadius: 8 },
  title: { fontSize: 22, fontWeight: "bold", color: "#5A60F1", marginBottom: 10 },
  searchBox: { flexDirection: "row", backgroundColor: "white", padding: 10, borderRadius: 12, alignItems: "center", elevation: 3 },
  search: { marginLeft: 8, flex: 1 },
  sortRow: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  sortBtn: { backgroundColor: "#ddd", padding: 6, borderRadius: 6, marginLeft: 8 },
  sortBtnActive: { backgroundColor: "#5A60F1" },
  sortTextActive: { color: "white", fontWeight: "bold" },
  card: { backgroundColor: "white", borderRadius: 12, padding: 10, marginVertical: 6, elevation: 3 },
  itemTitle: { fontWeight: "bold", fontSize: 16 },
  date: { fontSize: 10, color: "#666" },
  thumb: { width: 60, height: 60, borderRadius: 8 },
  noThumb: { backgroundColor: "#eee", justifyContent: "center", alignItems: "center" },
  row: { flexDirection: "row", alignItems: "center" },
  fab: { position: "absolute", right: 20, bottom: 30, backgroundColor: "#5A60F1", width: 60, height: 60, borderRadius: 30, justifyContent: "center", alignItems: "center", elevation: 6 },
  expandedContent: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#eee" },
  expandedImage: { width: "100%", height: 200, borderRadius: 8, marginBottom: 10 },
  editBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#5A60F1", padding: 10, borderRadius: 8 },
  editBtnText: { color: "white", fontWeight: "bold", marginLeft: 5 },
});
