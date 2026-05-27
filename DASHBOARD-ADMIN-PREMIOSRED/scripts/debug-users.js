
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

async function debugUsers() {
    console.log('🔄 Debugging Users Fetch...');

    // 1. Authenticate as Admin
    console.log('🔑 Logging in as Admin (admin@premiosred.com)...');
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: 'admin@premiosred.com',
        password: 'PasswordSeguro2026!'
    });

    if (authError || !authData.user) {
        console.error('❌ Admin Login Failed:', authError?.message);
        return;
    }
    console.log(`✅ Admin Logged In. UID: ${authData.user.id}`);

    // 2. Initial Profile Check (Self)
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

    if (profileError) {
        console.error('❌ Failed to fetch own profile:', profileError.message);
    } else {
        console.log('✅ Own Profile loaded:', JSON.stringify(profile));
        console.log(`   Role: ${profile.role}`);
    }

    // 3. Try to fetch ALL users
    console.log('\n🌍 Fetching ALL users...');
    const { data: allUsers, error: listError } = await supabase
        .from('profiles')
        .select('*');

    if (listError) {
        console.error('❌ Failed to list users:', listError.message);
    } else {
        console.log(`✅ Fetched ${allUsers.length} users.`);
        allUsers.forEach(u => console.log(`   - ${u.email} (${u.role})`));
    }
}

debugUsers();
