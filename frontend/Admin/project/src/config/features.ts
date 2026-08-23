/**
 * Legacy Supabase content CMS (ContentTab).
 * No REST API equivalent — enable only until migration/removal decision.
 * Set VITE_ENABLE_LEGACY_SUPABASE_CONTENT=true in .env to activate.
 */
export const ENABLE_LEGACY_SUPABASE_CONTENT =
  import.meta.env.VITE_ENABLE_LEGACY_SUPABASE_CONTENT === "true";
