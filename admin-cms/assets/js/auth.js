const gate = document.getElementById("cmsAuthGate");
const form = document.getElementById("cmsLoginForm");
const message = document.getElementById("cmsLoginMessage");
const submit = document.getElementById("cmsLoginSubmit");
const logout = document.getElementById("cmsLogout");
const sessionBadge = document.getElementById("cmsSessionBadge");
const staffIdentity = document.getElementById("staffIdentity");
const staffRole = document.getElementById("staffRole");
const staffAvatar = document.getElementById("staffAvatar");
const config = window.FROVENTA_SUPABASE_CONFIG || {};
const roleNames = {
  owner: "Owner",
  admin: "Administrator",
  orders: "Orders",
  inventory: "Inventory",
  finance: "Finance",
  fulfilment: "Fulfilment",
};

function setMessage(text, kind = "info") {
  message.textContent = text;
  message.dataset.state = kind;
}

function unlockWorkspace(label, role = "Staff") {
  gate.hidden = true;
  document.body.classList.remove("auth-locked");
  sessionBadge.textContent = label;
  staffIdentity.textContent = currentEmail;
  staffRole.textContent = role;
  staffAvatar.textContent = (staffIdentity.textContent || "F")
    .slice(0, 1)
    .toUpperCase();
  logout.hidden = false;
}

function lockWorkspace(note = "Sign in with your assigned staff account.") {
  document.body.classList.add("auth-locked");
  gate.hidden = false;
  sessionBadge.textContent = "STAFF SIGN IN REQUIRED";
  staffIdentity.textContent = "Signed out";
  staffRole.textContent = "";
  staffAvatar.textContent = "—";
  logout.hidden = true;
  if (note) setMessage(note);
}

function isPrivilegedKey(key) {
  if (key.startsWith("sb_secret_") || /service.role/i.test(key)) return true;
  const parts = key.split(".");
  if (parts.length !== 3) return false;
  try {
    const payload = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const claims = JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, "=")));
    return claims.role === "service_role";
  } catch {
    return false;
  }
}

const key = typeof config.publishableKey === "string" ? config.publishableKey.trim() : "";
const configured =
  typeof config.url === "string" &&
  config.url.startsWith("https://") &&
  key.length > 10 &&
  !/ADD_SUPABASE|YOUR_|PLACEHOLDER/i.test(key);

if (!configured) {
  form.hidden = true;
  setMessage(
    "CMS database connection is not configured. Add the Supabase publishable key and reload.",
    "error",
  );
  sessionBadge.textContent = "DATABASE NOT CONFIGURED";
} else if (isPrivilegedKey(key)) {
  form.hidden = true;
  setMessage(
    "This key cannot be used in a browser. Use the Supabase publishable key; never expose a secret or service-role key.",
    "error",
  );
  sessionBadge.textContent = "LOGIN NOT CONFIGURED";
} else {
  initializeSupabaseAuth();
}

let currentEmail = "Staff";
let authClient;

const authCookieStorage = {
  getItem(key) {
    const prefix = encodeURIComponent(key) + "=";
    const entry = document.cookie.split("; ").find((part) => part.startsWith(prefix));
    return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
  },
  setItem(key, value) {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  },
  removeItem(key) {
    document.cookie = `${encodeURIComponent(key)}=; Path=/; Max-Age=0; SameSite=Lax`;
  },
};

async function initializeSupabaseAuth() {
  try {
    const { createClient } = await import(
      "https://esm.sh/@supabase/supabase-js@2",
    );
    authClient = createClient(config.url, key, {
      auth: { storage: authCookieStorage, persistSession: true, autoRefreshToken: true },
    });
    window.froventaSupabase = authClient;
    const { data, error } = await authClient.auth.getSession();
    if (error) throw error;
    if (data.session) await verifyStaffAccess();
    else lockWorkspace("Sign in with your assigned staff account.");

    authClient.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") lockWorkspace("You have been signed out.");
    });
  } catch {
    form.hidden = true;
    setMessage(
      "Could not connect to Supabase Auth. Check the project URL, publishable key, and connection, then reload.",
      "error",
    );
    sessionBadge.textContent = "AUTH CONNECTION ERROR";
  }
}

async function verifyStaffAccess() {
  setMessage("Checking staff access…");
  try {
    const { data: userData, error: userError } = await authClient.auth.getUser();
    if (userError || !userData.user) {
      lockWorkspace("Please sign in again.");
      return false;
    }
    const { data: role, error: roleError } = await authClient.rpc(
      "current_staff_role",
    );
    if (roleError) {
      await authClient.auth.signOut();
      lockWorkspace(
        "Staff access could not be checked. Confirm the staff-role migration has deployed.",
      );
      return false;
    }
    if (!role || !roleNames[role]) {
      await authClient.auth.signOut();
      lockWorkspace("This account does not have an active Froventa staff role.");
      return false;
    }
    currentEmail = userData.user.email || "Froventa staff";
    unlockWorkspace("STAFF ACCESS ACTIVE", roleNames[role]);
    window.dispatchEvent(new CustomEvent("froventa:staff-ready", { detail: { role } }));
    return true;
  } catch {
    await authClient.auth.signOut();
    lockWorkspace("Staff access could not be verified. Please try again.");
    return false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!authClient) return;
  submit.disabled = true;
  submit.textContent = "Signing in…";
  setMessage("Signing in…");
  try {
    const email = document.getElementById("cmsLoginEmail").value.trim();
    const password = document.getElementById("cmsLoginPassword").value;
    const { error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setMessage("Sign-in failed. Check your email and password, then try again.", "error");
      return;
    }
    await verifyStaffAccess();
  } catch {
    setMessage("Could not sign in right now. Check your connection and try again.", "error");
  } finally {
    submit.disabled = false;
    submit.textContent = "Sign in";
  }
});

logout.addEventListener("click", async () => {
  if (!authClient) return;
  logout.disabled = true;
  try {
    const { error } = await authClient.auth.signOut();
    if (error) setMessage("Sign-out could not be completed. Please try again.", "error");
  } finally {
    logout.disabled = false;
  }
});
