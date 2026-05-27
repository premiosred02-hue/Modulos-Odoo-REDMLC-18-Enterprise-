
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

async function deepAuditAdmin() {
    console.log('🕵️ DEEP AUDIT: ADMIN LOGIN FAILURE INVESTIGATION\n');

    // 1. Connection Check
    console.log('1️⃣ Checking Database Connection...');
    const { data: health, error: healthError } = await supabase.from('profiles').select('count', { count: 'exact', head: true });
    if (healthError) {
        console.error("❌ DB ERROR: Cannot connect or RLS blocking public access.", healthError.message);
    } else {
        console.log("✅ Database Connected.");
    }

    // 2. Auth Check (Does the user exist in Auth layer?)
    console.log('\n2️⃣ Attempting Login with Credentials...');
    const email = 'admin@premiosred.com';
    const password = 'PasswordSeguro2026!';

    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({ email, password });

    if (loginError) {
        console.error(`❌ AUTH FAIL: ${loginError.message}`);
        console.log(`   Possible Reason: User does not exist, or password mismatch.`);

        if (loginError.message.includes('Invalid login credentials')) {
            console.log("\n💡 DIAGNOSIS: The user account 'admin@premiosred.com' does not exist in Supabase Auth.");
        }
    } else {
        console.log(`✅ AUTH SUCCESS. User ID: ${loginData.user.id}`);

        // 3. Profile Check (Does the profile match?)
        console.log('\n3️⃣ Checking Profile Table Metadata...');
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', loginData.user.id)
            .single();

        if (profileError) {
            console.error(`❌ PROFILE MISSING: The user exists in Auth, but has NO RECORD in table 'profiles'.`);
            console.error(`   Error details: ${profileError.message}`);

            // Auto-fix attempt: Insert Profile
            console.log("   --> Attempting AUTO-FIX: Create Profile Record...");
            const { error: insertError } = await supabase.from('profiles').insert({
                id: loginData.user.id,
                email: email,
                role: 'super-admin',
                name: 'Super Admin Recovered'
            });

            if (insertError) console.error("   ❌ FIX FAILED:", insertError.message);
            else console.log("   ✅ FIX SUCCESS: Profile created. Try logging in now.");

        } else {
            console.log(`✅ Profile Found.`);
            console.log(`   Current Role: '${profile.role}'`);

            if (profile.role !== 'super-admin') {
                console.error(`❌ ROLE ERROR: User is '${profile.role}', expected 'super-admin'.`);

                // Auto-fix attempt: Update Role
                console.log("   --> Attempting AUTO-FIX: Promoting to Super Admin...");
                const { error: updateError } = await supabase.from('profiles').update({ role: 'super-admin' }).eq('id', loginData.user.id);

                if (updateError) console.error("   ❌ FIX FAILED:", updateError.message);
                else console.log("   ✅ FIX SUCCESS: Role updated. Try logging in now.");
            } else {
                console.log("✅ ALL CHECKS PASSED. You should be able to log in.");
            }
        }
    }
}

deepAuditAdmin();
