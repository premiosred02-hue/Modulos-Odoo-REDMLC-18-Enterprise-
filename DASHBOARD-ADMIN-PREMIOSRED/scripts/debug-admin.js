
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env');

// Manual .env parser
if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    content.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
            const parts = trimmed.split('=');
            const key = parts[0].trim();
            const value = parts.slice(1).join('=').trim();
            if (key && value) {
                process.env[key] = value;
            }
        }
    });
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, anonKey);

async function forceCreateAdmin() {
    console.log('🔄 Attempting Force Signup for Admin...');

    // We use a timestamped email to bypass potential old user conflicts/rate limits on specific email
    // BUT the user explicitly wants 'admin@premiosred.com'.
    // If that email is "Invalid credentials", it means either:
    // 1. User exists but password wrong
    // 2. User does not exist at all

    const email = 'admin@premiosred.com';
    const password = 'PasswordSeguro2026!';

    // Test Login
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({ email, password });

    if (loginData.user) {
        console.log("✅ LOGIN SUCCESSFUL. The user exists and password is correct.");
        console.log("User ID:", loginData.user.id);

        // Check Profile
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', loginData.user.id).single();
        console.log("User Profile Role:", profile?.role);

        if (profile?.role !== 'super-admin') {
            console.log("⚠️ User is NOT super-admin. You must run the SQL script manually.");
        }
    } else {
        console.log("❌ LOGIN FAILED:", loginError?.message);

        // Attempt Signup
        console.log("Attempting Signup...");
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { role: 'super-admin' } } // Try metadata
        });

        if (signUpError) {
            console.error("❌ SIGNUP FAILED:", signUpError.message);
        } else {
            console.log("✅ SIGNUP SUCCESS! User created (or confirmation sent).");
            console.log("User ID:", signUpData.user?.id);
            if (signUpData.user?.identities?.length === 0) {
                console.log("⚠️ User already registered but likely different password or provider.");
            }
        }
    }
}

forceCreateAdmin();
