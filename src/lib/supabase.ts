import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  throw new Error(
    "Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. See README.md.",
  );
}
if (key.startsWith("sb_secret_")) {
  throw new Error(
    "VITE_SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable key.",
  );
}

export const supabase = createClient<Database>(url, key);

export function avatarUrl(path: string | null | undefined) {
  return path
    ? supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl
    : undefined;
}
