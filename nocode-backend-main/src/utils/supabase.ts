import { SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

export const supabase: any = supabaseUrl && supabaseKey
  ? new SupabaseClient(supabaseUrl, supabaseKey)
  : {
      storage: {
        from: () => ({
          upload: async () => ({ data: null, error: { message: "Supabase not configured" } }),
          getPublicUrl: () => ({ publicUrl: "" }),
          remove: async () => ({ data: null, error: { message: "Supabase not configured" } })
        })
      }
    };
