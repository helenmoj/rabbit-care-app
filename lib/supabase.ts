import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

const supabaseUrl = "https://tlbdeajzzzpkhhjwkcko.supabase.co";
const supabaseAnonKey = "sb_publishable_CUp2B-D1kr1thFeBIskF-g_MFkKvDIB";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
