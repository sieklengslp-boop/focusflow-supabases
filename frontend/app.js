import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL = 'https://vcncgfochuimjxrymgxv.supabase.co  ';
const SUPABASE_KEY = 'sb_publishable_tAP0gqjZzHwQStiyKSpYrw_gtjWItm_';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function requireUserId() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error('Sign in required');
  return user.id;
}

const StorageService = {
  async getProfile() {
    const userId = await requireUserId();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, email, avatar_url')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data || { id: userId, name: 'FocusFlow User', email: '', avatar_url: null };
  },
  async saveProfile(profile) {
    const userId = await requireUserId();
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: userId, ...profile, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  async getMissions() {
    const { data, error } = await supabase.from('missions').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  async saveMission(mission) {
    const userId = await requireUserId();
    const payload = { ...mission, user_id: userId };
    if (mission.id) {
      const { id, ...updates } = payload;
      const { error } = await supabase.from('missions').update(updates).eq('id', id);
      if (error) throw error;
    } else {
      const { id, ...insertRow } = payload;
      const { error } = await supabase.from('missions').insert(insertRow);
      if (error) throw error;
    }
  },
  async deleteMission(id) {
    const { error } = await supabase.from('missions').delete().eq('id', id);
    if (error) throw error;
  },
  async getNotes() {
    const { data, error } = await supabase.from('notes').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  async saveNote(note) {
    const userId = await requireUserId();
    const payload = { ...note, user_id: userId };
    if (note.id) {
      const { id, ...updates } = payload;
      const { error } = await supabase.from('notes').update(updates).eq('id', id);
      if (error) throw error;
    } else {
      const { id, ...insertRow } = payload;
      const { error } = await supabase.from('notes').insert(insertRow);
      if (error) throw error;
    }
  },
  async deleteNote(id) {
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (error) throw error;
  }
};

function showToast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

async function syncAuthUI() {
  const { data: { session } } = await supabase.auth.getSession();
  const signedIn = Boolean(session?.user);
  document.getElementById('authCard').classList.toggle('hidden', signedIn);
  document.getElementById('appContent').classList.toggle('hidden', !signedIn);
  document.getElementById('signOutBtn').classList.toggle('hidden', !signedIn);
  document.getElementById('openProfileBtn').classList.toggle('hidden', !signedIn);
}

document.getElementById('authForm').onsubmit = async (e) => {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  let { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const signUp = await supabase.auth.signUp({ email, password });
    error = signUp.error;
  }
  if (error) return showToast(error.message);
  await syncAuthUI();
  showToast('Signed in.');
};

document.getElementById('magicLinkBtn').onclick = async () => {
  const email = document.getElementById('authEmail').value.trim();
  if (!email) return showToast('Enter an email first.');
  const { error } = await supabase.auth.signInWithOtp({ email });
  showToast(error ? error.message : 'Magic link sent to your email.');
};

document.getElementById('signOutBtn').onclick = async () => {
  await supabase.auth.signOut();
  await syncAuthUI();
};

supabase.auth.onAuthStateChange(() => { syncAuthUI(); });
syncAuthUI();

// Reminder loop (15s)
setInterval(async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return;
  const missions = await StorageService.getMissions().catch(() => []);
  const now = Date.now();
  for (const m of missions) {
    if (!m.alert_enabled || m.notified || m.status === 'Completed' || !m.due_datetime) continue;
    if (new Date(m.due_datetime).getTime() <= now) {
      await StorageService.saveMission({ id: m.id, notified: true });
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('FocusFlow Mission Reminder', { body: m.title });
      } else {
        showToast(`Reminder: ${m.title}`);
      }
    }
  }
}, 15000);
