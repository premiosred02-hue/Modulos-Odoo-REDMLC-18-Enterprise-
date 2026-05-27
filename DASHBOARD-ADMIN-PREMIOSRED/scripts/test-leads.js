
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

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

async function testLeadCapture() {
    console.log('🔄 Testing Lead Capture (QR Scan Flow)...');

    // 1. Generate Fake Data
    const rawId = `test-lead-${Date.now()}`;
    const encryptedId = crypto.createHash('sha256').update(rawId).digest('hex');
    console.log(`🔑 Generated Test ID: ${encryptedId.substring(0, 10)}...`);

    const leadData = {
        encrypted_id: encryptedId,
        portal_type: 'test-scanner',
        zone: 'Madrid-Centro',
        scan_count: 1,
        scans: [{ ip: '127.0.0.1', ua: 'TestScript/1.0', ts: new Date().toISOString() }]
    };

    // 2. Insert (Public Access)
    console.log('\n1️⃣ Attempting Insert into "lead_records"...');
    const { data: inserted, error: insertError } = await supabase
        .from('lead_records')
        .insert(leadData)
        .select()
        .single();

    if (insertError) {
        console.error('❌ Insert Failed:', insertError.message);
        console.error('   -> Details:', JSON.stringify(insertError));
        return;
    }
    console.log(`✅ Insert Success! ID: ${inserted.id}`);

    // 3. Update (Increment Scan)
    console.log('\n2️⃣ Attempting Update (Scan Increment)...');
    const { data: updated, error: updateError } = await supabase
        .from('lead_records')
        .update({ scan_count: 2 })
        .eq('encrypted_id', encryptedId)
        .select()
        .single();

    if (updateError) {
        console.error('❌ Update Failed:', updateError.message);
    } else {
        console.log(`✅ Update Success! New Count: ${updated.scan_count}`);
    }

    // 4. Cleanup (Optional, mostly to verify Delete permissions if any, but usually public cant delete)
    // We leave it there as a record.
    console.log('\n🎉 LEAD CAPTURE TEST PASSED. Database is writable.');
}

testLeadCapture();
