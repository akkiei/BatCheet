// utils/supabaseClient.js
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = "https://xeoamltlknkpexpvzhzy.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhlb2FtbHRsa25rcGV4cHZ6aHp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzc4NzMyODksImV4cCI6MjA1MzQ0OTI4OX0.ygwrL3xW0GsbvXRLTscgfpk4LXsIwoStyFH7xuRbadk";

console.log("Supabase URL:", supabaseUrl);
console.log("supabaseKey:", supabaseKey);

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
