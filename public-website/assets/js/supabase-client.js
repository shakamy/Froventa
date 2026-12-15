/* Supabase client for public pages. Auth credentials use a first-party cookie;
   carts, accounts, and business records are stored only in Supabase. */
(() => {
  const storage = {
    getItem(key) {
      const prefix = encodeURIComponent(key) + "=";
      const found = document.cookie.split("; ").find((part) => part.startsWith(prefix));
      return found ? decodeURIComponent(found.slice(prefix.length)) : null;
    },
    setItem(key, value) {
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    },
    removeItem(key) {
      document.cookie = `${encodeURIComponent(key)}=; Path=/; Max-Age=0; SameSite=Lax`;
    },
  };
  window.FROVENTA_DB_READY = (async () => {
    const config = window.FROVENTA_SUPABASE_CONFIG || {};
    if (!config.url || !config.publishableKey || /ADD_SUPABASE|YOUR_|PLACEHOLDER/i.test(config.publishableKey)) throw new Error("Supabase public configuration is required");
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    window.froventaSupabase = createClient(config.url, config.publishableKey, {
      auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
    window.dispatchEvent(new Event("froventa:db-ready"));
    return window.froventaSupabase;
  })().catch((error) => {
    window.dispatchEvent(new CustomEvent("froventa:db-error", { detail: error }));
    throw error;
  });
})();
