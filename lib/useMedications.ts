import { useEffect, useState } from "react";
import { Medication } from "../types";
import { supabase } from "./supabase";

export function useMedications(petId: string) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedications();
  }, [petId]);

  async function fetchMedications() {
    const { data, error } = await supabase
      .from("medications")
      .select("*")
      .eq("pet_id", petId)
      .order("created_at", { ascending: true });

    if (error) console.error(error);
    else setMedications(data || []);
    setLoading(false);
  }

  async function markAsGiven(medicationId: string) {
    const today = new Date().toISOString().split("T")[0];
    const medication = medications.find((m) => m.id === medicationId);
    if (!medication) return;

    const nextDue = new Date();
    nextDue.setDate(nextDue.getDate() + medication.frequency_days);
    const nextDueDate = nextDue.toISOString().split("T")[0];

    const { error } = await supabase
      .from("medications")
      .update({ last_given_date: today, next_due_date: nextDueDate })
      .eq("id", medicationId);

    if (error) console.error(error);
    else fetchMedications();
  }

  return { medications, loading, markAsGiven, refetch: fetchMedications };
}
