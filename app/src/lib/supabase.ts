import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseSecret = process.env.SUPABASE_SECRET_KEY!;

// Bu istemci SADECE backend (Server / API Routes) tarafinda kullanilacak!
// service_role yetkisine sahiptir, frontend'e sizdirilmamalidir.
export const supabaseAdmin = createClient(supabaseUrl, supabaseSecret, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});
