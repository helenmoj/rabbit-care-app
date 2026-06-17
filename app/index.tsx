import { router } from "expo-router";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { usePets } from "../lib/usePets";
import { Pet } from "../types";

import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

export default function HomeScreen() {
  const { pets, loading, refetch } = usePets();

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, []),
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6B8F6B" />
      </View>
    );
  }

  function renderPet({ item }: { item: Pet }) {
    return (
      <TouchableOpacity
        style={styles.petCard}
        onPress={() => router.push(`/pet/${item.id}`)}
      >
        <Text style={styles.petEmoji}>🐰</Text>
        <View>
          <Text style={styles.petName}>{item.name}</Text>
          {item.breed && <Text style={styles.petBreed}>{item.breed}</Text>}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🐰 Rabbit Care</Text>

      {pets.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No rabbits yet!</Text>
          <Text style={styles.emptySubtext}>
            Add your first rabbit to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={pets}
          keyExtractor={(item) => item.id}
          renderItem={renderPet}
          contentContainerStyle={styles.list}
        />
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/add-pet")}
      >
        <Text style={styles.addButtonText}>+ Add Rabbit</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 24, paddingTop: 60 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 24 },
  list: { gap: 12 },
  petCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#F5F9F5",
    borderWidth: 1,
    borderColor: "#E0EBE0",
  },
  petEmoji: { fontSize: 36 },
  petName: { fontSize: 18, fontWeight: "600" },
  petBreed: { fontSize: 14, color: "#666", marginTop: 2 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 20, fontWeight: "600", marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: "#666" },
  addButton: {
    backgroundColor: "#6B8F6B",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  addButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
