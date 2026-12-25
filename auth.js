(() => {
  const cfg = window.MUSKAN_CONFIG || {};
  const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes("YOUR_PROJECT") && !cfg.supabaseAnonKey.includes("YOUR_");
  window.moAuth = {
    ready,
    client: ready && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null,
    async signUp(email, password, fullName) {
      if (!this.client) throw new Error("Supabase configuration is missing.");
      const { data, error } = await this.client.auth.signUp({
        email, password, options: { data: { full_name: fullName } }
      });
      if (error) throw error;
      return data;
    },
    async signIn(email, password) {
      if (!this.client) throw new Error("Supabase configuration is missing.");
      const { data, error } = await this.client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    },
    async signOut() {
      if (!this.client) return;
      const { error } = await this.client.auth.signOut();
      if (error) throw error;
    },
    async getProfile() {
      if (!this.client) throw new Error("Supabase configuration is missing.");
      const { data: { user }, error: authError } = await this.client.auth.getUser();
      if (authError) throw authError;
      if (!user) return null;
      const { data, error } = await this.client.from("profiles").select("id,full_name,phone,role").eq("id", user.id).single();
      if (error) throw error;
      return { user, profile: data };
    }
  };
})();
