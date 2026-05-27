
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
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials in .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyConnection() {
    console.log('🔄 Connecting to Supabase...');
    console.log(`📍 URL: ${supabaseUrl}`);

    try {
        const { data, error, count } = await supabase
            .from('campaigns')
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.error('❌ Connection Failed with Error:', JSON.stringify(error, null, 2));
            // Try listing tables via RPC if available, or just check simple select
            console.log('Trying simple select to debug...');
            const { error: err2 } = await supabase.from('campaigns').select('id').limit(1);
            if (err2) console.error('Simple select also failed:', JSON.stringify(err2, null, 2));
        } else {
            console.log('✅ Connection Successful!');
            console.log(`📊 Found ${count} records in 'campaigns'.`);
        }
    } catch (err) {
        console.error('❌ Unexpected Error:', err);
    }
}

verifyConnection();
