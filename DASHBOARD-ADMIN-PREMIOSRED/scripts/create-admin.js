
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

if (!supabaseUrl || !anonKey) {
    console.error('❌ Missing URL or ANON KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, anonKey);

async function createAdminUser() {
    console.log('🔄 Creating Super Admin User...');

    // Credentials to create
    const email = 'admin@premiosred.com';
    const password = 'PasswordSeguro2026!'; // Must be strong

    // 1. Check if user already exists (Try logging in)
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({ email, password });

    let userId = loginData?.user?.id;

    if (!userId) {
        console.log(`\n1️⃣ User not found (or password different). Attempting Signup for: ${email}`);

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name: 'Super Admin',
                    role: 'super-admin' // We try to set metadata, but Profile table is key
                }
            }
        });

        if (signUpError) {
            console.error('❌ Sign Up Failed:', signUpError.message);
            // If "User already registered", we can't promote them without their ID or login.
            // But we can tell the user to run the SQL.
            return;
        }

        userId = signUpData.user?.id;
        console.log(`✅ Admin User Created in Auth: ${userId}`);
    } else {
        console.log(`ℹ️ Admin User already exists in Auth: ${userId}`);
    }

    if (!userId) return;

    // 2. Ensure Profile exists and is Super Admin
    console.log('\n2️⃣ Updating Profile to Super Admin...');

    // Attempt insert (if new)
    const profileData = {
        id: userId,
        email: email,
        name: 'Super Admin',
        role: 'super-admin', // CRITICAL
        status: 'active'
    };

    const { error: upsertError } = await supabase
        .from('profiles')
        .upsert(profileData)
        .select()
        .single();

    if (upsertError) {
        console.error('❌ Profile Update Failed:', upsertError.message);
        console.error('   -> Why? Because "Users update own profile" policy usually allows updating OWN rows.');
        console.error('   -> But "role" column might be protected? RLS usually checks ROW, not COLUMN.');
        console.error('   -> If this fails, you MUST run the SQL script to force the role update.');
    } else {
        console.log(`✅ Profile Updated! User ${email} is now a Super Admin.`);
    }
}

createAdminUser();
