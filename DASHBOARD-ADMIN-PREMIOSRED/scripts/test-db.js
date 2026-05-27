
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
const serviceRoleKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ Missing credentials in .env');
    process.exit(1);
}

console.log(`🔑 Service Key loaded (First 10 chars): ${serviceRoleKey.substring(0, 10)}...`);

// Explicit options to ensure no persistence issues in Node environment
const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function runDiagnostics() {
    console.log('🔄 Running Supabase Diagnostics...');
    console.log(`📍 URL: ${supabaseUrl}`);

    try {
        // 1. Verify Service Role by listing users (Admin only operation)
        console.log('\n1️⃣ Verifying Service Role Access (List Users)...');
        const { data: { users }, error: authError } = await adminClient.auth.admin.listUsers();

        if (authError) {
            console.error('❌ Auth Admin Check Failed:', authError.message);
            console.error('   -> The provided SERVICE_ROLE_KEY might be invalid or expired.');
            return;
        }
        console.log(`✅ Auth Access OK. Found ${users.length} users.`);

        // 2. Test INSERT with Service Role (Should bypass RLS)
        console.log('\n2️⃣ Testing Database Write (Bypass RLS)...');
        const testCampaign = {
            slug: `test-sys-${Date.now()}`,
            name: 'System Test Campaign',
            active: false
        };

        const { data: campaign, error: dbError } = await adminClient
            .from('campaigns')
            .insert(testCampaign)
            .select()
            .single();

        if (dbError) {
            console.error('❌ Database Write Failed:', dbError.message);
            console.error('   -> Details:', JSON.stringify(dbError));
            if (dbError.code === '42501') {
                console.error('   -> 42501 = Insufficient Privileges. RLS is blocking Service Role (Unusual).');
            }
        } else {
            console.log(`✅ Write Successful! Created ID: ${campaign.id}`);

            // Cleanup
            await adminClient.from('campaigns').delete().eq('id', campaign.id);
            console.log('✅ Cleanup Successful');
        }

    } catch (err) {
        console.error('❌ Unexpected Error:', err);
    }
}

runDiagnostics();
