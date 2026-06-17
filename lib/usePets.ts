import { useEffect, useState } from "react";
import { Pet } from "../types";
import { supabase } from "./supabase";

export function usePets() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPets();
  }, []);

  async function fetchPets() {
    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) console.error(error);
    else setPets(data || []);
    setLoading(false);
  }

  return { pets, loading, refetch: fetchPets };
}
