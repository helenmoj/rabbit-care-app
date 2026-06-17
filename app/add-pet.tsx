import { router } from "expo-router";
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

export default function AddPetScreen() {
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert("Error", "Please give your rabbit a name!");
      return;
    }

    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("pets").insert({
      name: name.trim(),
      breed: breed.trim() || null,
      birthdate: birthdate.trim() || null,
      user_id: user?.id,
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

      <Text style={styles.title}>Add a Rabbit 🐰</Text>

      <Text style={styles.label}>Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="DD/MM/YYYY"
        value={birthdate}
        onChangeText={(text) => {
          // Convert DD/MM/YYYY to YYYY-MM-DD for storage
          const parts = text.split("/");
          if (parts.length === 3 && parts[2].length === 4) {
            setBirthdate(`${parts[2]}-${parts[1]}-${parts[0]}`);
          } else {
            setBirthdate(text);
          }
        }}
      />

      <Text style={styles.label}>Breed</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Mini Lop"
        value={breed}
        onChangeText={setBreed}
      />

      <Text style={styles.label}>Birthday</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={birthdate}
        onChangeText={setBirthdate}
        keyboardType="numeric"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save Rabbit</Text>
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
  button: {
    backgroundColor: "#6B8F6B",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
