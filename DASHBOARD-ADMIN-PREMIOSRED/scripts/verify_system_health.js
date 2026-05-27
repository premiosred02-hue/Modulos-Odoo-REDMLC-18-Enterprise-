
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

async function verifySystem() {
    console.log('🔍 STARTING SYSTEM VERIFICATION...\n');

    // 1. ADMIN LOGIN
    console.log('1️⃣  Testing Admin Login...');
    const email = 'admin@premiosred.com';
    const password = 'PasswordSeguro2026!'; // The password we enforced via SQL

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (authError || !authData.user) {
        console.error('❌ Admin Login FAILED:', authError?.message);
        console.log('   -> Cannot proceed with Admin tests.');
        return;
    }
    console.log('✅ Admin Logged In successfully.');

    // 2. CHECK USER LISTING (RLS Policy Check)
    console.log('\n2️⃣  Testing User Listing (RLS)...');
    const { data: users, error: listError } = await supabase.from('profiles').select('*').limit(5);

    if (listError) {
        console.error('❌ Failed to list users:', listError.message);
        if (listError.code === '42501') {
            console.error('   -> RLS Permission Denied. The Failsafe Policy might be missing.');
        }
    } else {
        console.log(`✅ User Listing success. Found ${users.length} users visible to Admin.`);
        if (users.length === 0) console.log('   (List is empty, but query succeeded)');
    }

    // 3. CHECK QR LEAD CREATION & DELETION
    console.log('\n3️⃣  Testing QR Lead Lifecycle...');

    // A. Create
    const testLead = {
        name: 'System Verify Lead',
        encrypted_id: `verify-${Date.now()}`,
        status: 'Active',
        scan_count: 0
    };

    const { data: lead, error: createError } = await supabase
        .from('lead_records')
        .insert(testLead)
        .select()
        .single();

    if (createError) {
        console.error('❌ Lead Creation FAILED:', createError.message);
    } else {
        console.log(`✅ Lead Created: ID ${lead.id}`);

        // B. Delete (Strict Admin RPC)
        console.log('   -> Attempting Delete via admin_delete_lead RPC...');
        const { error: deleteError } = await supabase.rpc('admin_delete_lead', { lead_id: lead.id });

        if (deleteError) {
            console.error('❌ Lead Deletion FAILED:', deleteError.message);
        } else {
            // Verify it's gone
            const { data: check } = await supabase.from('lead_records').select('*').eq('id', lead.id).single();
            if (!check) {
                console.log('✅ Lead Deleted successfully (Verified: Record not found).');
            } else {
                console.error('❌ Lead Deletion seemingly succeeded but record still exists.');
            }
        }
    }

    console.log('\n🏁 VERIFICATION COMPLETE.');
}

verifySystem();
