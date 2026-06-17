import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function AddMedicationScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const [name, setName] = useState("");
  const [frequencyDays, setFrequencyDays] = useState("");
  const [lastGivenDate, setLastGivenDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  function calculateNextDue(lastGiven: string, frequency: number): string {
    let date: Date;

    if (lastGiven.includes("/")) {
      const parts = lastGiven.split("/");
      date = new Date(
        parseInt(parts[2]),
        parseInt(parts[1]) - 1,
        parseInt(parts[0]),
      );
    } else {
      date = new Date(lastGiven);
    }

    if (isNaN(date.getTime())) return "";

    date.setDate(date.getDate() + frequency);
    return date.toISOString().split("T")[0];
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a medication name");
      return;
    }
    if (!frequencyDays || isNaN(Number(frequencyDays))) {
      Alert.alert("Error", "Please enter a valid frequency in days");
      return;
    }

    setLoading(true);

    const frequency = parseInt(frequencyDays);
    const nextDueDate = lastGivenDate
      ? calculateNextDue(lastGivenDate, frequency) || null
      : null;

    const { error } = await supabase.from("medications").insert({
      pet_id: petId,
      name: name.trim(),
      frequency_days: frequency,
      last_given_date: lastGivenDate || null,
      next_due_date: nextDueDate,
      notes: notes.trim() || null,
    });

    if (error) Alert.alert("Error", error.message);
    else router.back();

    setLoading(false);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Add Medication 💊</Text>

      <Text style={styles.label}>Medication Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Panacur, Metacam"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Frequency (days) *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 28 for monthly, 365 for yearly"
        value={frequencyDays}
        onChangeText={setFrequencyDays}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Last Given Date</Text>
      <TextInput
        style={styles.input}
        placeholder="DD/MM/YYYY"
        value={lastGivenDate}
        onChangeText={setLastGivenDate}
        keyboardType="numeric"
      />

      <Text style={styles.helper}>
        💡 Leave blank if never given — you can mark as given from the rabbit's
        screen
      </Text>

      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="e.g. Give with food, 0.3ml dose"
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save Medication</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  back: { color: "#6B8F6B", fontSize: 16, marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 32 },
  label: { fontSize: 14, fontWeight: "600", color: "#444", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  textArea: { height: 80, textAlignVertical: "top" },
  helper: {
    fontSize: 13,
    color: "#888",
    marginTop: -12,
    marginBottom: 20,
    fontStyle: "italic",
  },
  button: {
    backgroundColor: "#6B8F6B",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
