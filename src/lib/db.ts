/**
 * DEPRECATED: This file previously held the MongoDB/Mongoose connection helper.
 *
 * The project has fully migrated to Supabase.
 * For database access, import the supabase client from "@/lib/supabase":
 *
 *   import { supabase } from "@/lib/supabase";
 *
 * This file is kept as a placeholder to avoid any residual import errors.
 * It can be safely deleted once all references to "@/lib/db" are removed.
 */

export default async function dbConnect() {
  // No-op — MongoDB is no longer used.
  console.warn("[dbConnect] Deprecated: This project uses Supabase. Import from '@/lib/supabase' instead.");
}
