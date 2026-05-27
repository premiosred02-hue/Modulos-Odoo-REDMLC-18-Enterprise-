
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

async function testUserFlow() {
    console.log('🔄 Testing User Registration Flow...');

    // 1. Sign Up
    // Use a valid timestamp-based email to avoid conflicts and validation errors
    const email = `usuario.prueba.${Date.now()}@gmail.com`;
    const password = 'PasswordSeguro123!';

    console.log(`\n1️⃣ Attempting Sign Up for: ${email}`);
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password
    });

    if (authError) {
        console.error('❌ Sign Up Failed:', authError.message);
        return;
    }

    const user = authData.user;
    if (!user) {
        console.error('❌ Sign Up Succeeded but no User returned.');
        return;
    }
    console.log(`✅ User Created: ${user.id}`);

    // 2. Create Profile (This requires the INSERT policy)
    console.log('\n2️⃣ Attempting to Create Profile Record...');
    const profileData = {
        id: user.id,
        email: email,
        name: 'Cliente Prueba',
        role: 'client'
    };

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert(profileData)
        .select()
        .single();

    if (profileError) {
        console.error('❌ Profile Creation Failed:', profileError.message);
        console.error('   -> Possible Cause: Missing INSERT policy on "profiles" table.');
    } else {
        console.log(`✅ Profile Created Successfully: ${profile.name}`);
    }
}

testUserFlow();
