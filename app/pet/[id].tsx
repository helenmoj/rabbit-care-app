import { router, useLocalSearchParams } from "expo-router";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useMedications } from "../../lib/useMedications";
import { usePets } from "../../lib/usePets";

function getDueStatus(nextDueDate?: string) {
  if (!nextDueDate) return { label: "Not given yet", color: "#999" };

  const today = new Date();
  const due = new Date(nextDueDate);
  const diffDays = Math.ceil(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 0)
    return { label: `Overdue by ${Math.abs(diffDays)} days`, color: "#E53935" };
  if (diffDays === 0) return { label: "Due today!", color: "#FB8C00" };
  if (diffDays <= 7)
    return { label: `Due in ${diffDays} days`, color: "#FB8C00" };
  return { label: `Due ${nextDueDate}`, color: "#6B8F6B" };
}

export default function PetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pets, loading: petsLoading } = usePets();
  const { medications, loading: medsLoading, markAsGiven } = useMedications(id);

  const pet = pets.find((p) => p.id === id);

  if (petsLoading || medsLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6B8F6B" />
      </View>
    );
  }

  if (!pet) {
    return (
      <View style={styles.centered}>
        <Text>Rabbit not found</Text>
      </View>
    );
  }

  function handleMarkAsGiven(medicationId: string, medicationName: string) {
    Alert.alert("Mark as Given", `Mark ${medicationName} as given today?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Yes, given!", onPress: () => markAsGiven(medicationId) },
    ]);
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.emoji}>🐰</Text>
        <Text style={styles.name}>{pet.name}</Text>
        {pet.breed && <Text style={styles.breed}>{pet.breed}</Text>}
        {pet.birthdate && (
          <Text style={styles.birthdate}>Born {pet.birthdate}</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Medications</Text>

        {medications.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No medications yet</Text>
            <Text style={styles.emptySubtext}>
              Add {pet.name}'s first medication below
            </Text>
          </View>
        ) : (
          <FlatList
            data={medications}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => {
              const status = getDueStatus(item.next_due_date);
              return (
                <View style={styles.medCard}>
                  <View style={styles.medInfo}>
                    <Text style={styles.medName}>{item.name}</Text>
                    <Text style={styles.medFrequency}>
                      Every {item.frequency_days} days
                    </Text>
                    <Text style={[styles.medStatus, { color: status.color }]}>
                      {status.label}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.givenButton}
                    onPress={() => handleMarkAsGiven(item.id, item.name)}
                  >
                    <Text style={styles.givenButtonText}>✓ Given</Text>
                  </TouchableOpacity>
                </View>
              );
            }}
          />
        )}
      </View>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push(`/add-medication?petId=${id}`)}
      >
        <Text style={styles.addButtonText}>+ Add Medication</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 24, paddingTop: 60 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  back: { color: "#6B8F6B", fontSize: 16, marginBottom: 24 },
  header: { alignItems: "center", marginBottom: 32 },
  emoji: { fontSize: 64, marginBottom: 8 },
  name: { fontSize: 28, fontWeight: "bold" },
  breed: { fontSize: 16, color: "#666", marginTop: 4 },
  birthdate: { fontSize: 14, color: "#999", marginTop: 4 },
  section: { flex: 1 },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 16 },
  list: { gap: 12 },
  empty: { alignItems: "center", paddingVertical: 32 },
  emptyText: { fontSize: 16, fontWeight: "600", color: "#666" },
  emptySubtext: { fontSize: 14, color: "#999", marginTop: 4 },
  medCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#F5F9F5",
    borderWidth: 1,
    borderColor: "#E0EBE0",
  },
  medInfo: { flex: 1 },
  medName: { fontSize: 16, fontWeight: "600" },
  medFrequency: { fontSize: 13, color: "#666", marginTop: 2 },
  medStatus: { fontSize: 13, fontWeight: "600", marginTop: 4 },
  givenButton: {
    backgroundColor: "#6B8F6B",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  givenButtonText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  addButton: {
    backgroundColor: "#6B8F6B",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  addButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
