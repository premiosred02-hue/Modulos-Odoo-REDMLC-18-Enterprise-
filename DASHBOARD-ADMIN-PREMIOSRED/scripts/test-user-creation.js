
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

async function testUserCreation() {
    console.log('🔄 Verifying User Creation Flow...');

    // 1. Authenticate as Admin
    console.log('🔑 Logging in as Admin (admin@premiosred.com)...');
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: 'admin@premiosred.com',
        password: 'PasswordSeguro2026!'
    });

    if (authError || !authData.user) {
        console.error('❌ Admin Login Failed:', authError?.message);
        console.log('⚠️ Ensure admin user exists and password is correct.');
        return;
    }
    console.log('✅ Admin Logged In.');

    // 2. Call RPC to create a new user
    const testEmail = `test_user_${Date.now()}@example.com`;
    const testPass = 'Test1234!';
    console.log(`\n🆕 Creating new user via RPC: ${testEmail}`);

    const { data: newUserId, error: rpcError } = await supabase.rpc('admin_create_user', {
        new_email: testEmail,
        new_password: testPass,
        new_name: 'Test Automatic User',
        new_role: 'client',
        new_city: 'Test City',
        new_phone: '600000111'
    });

    if (rpcError) {
        console.error('❌ RPC Call Failed:', rpcError.message);
        console.error('   -> Check if SQL Function "admin_create_user" exists and permissions are correct.');
        return;
    }

    console.log(`✅ User Created via RPC! ID: ${newUserId}`);

    // 3. Verify Login with new user (Open a new client instance)
    console.log('\n🔓 Verifying Login with new credentials...');
    const clientSupabase = createClient(supabaseUrl, anonKey); // Clean client
    const { data: loginData, error: loginError } = await clientSupabase.auth.signInWithPassword({
        email: testEmail,
        password: testPass
    });

    if (loginError) {
        console.error('❌ New User Login Failed:', loginError.message);
    } else {
        console.log('✅ New User Login Successful!');
        console.log('🎉 SYSTEM VERIFIED: Admin can create users and they can log in.');
    }
}

testUserCreation();
