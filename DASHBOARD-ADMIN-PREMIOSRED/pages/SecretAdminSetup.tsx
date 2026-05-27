
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import { supabase } from '../services/supabaseClient';

export const SecretAdminSetup: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('admin@premiosred.com');
    const [password, setPassword] = useState('PasswordSeguro2026!');
    const [logs, setLogs] = useState<string[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const addLog = (msg: string) => setLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);

    const handleFix = async () => {
        setIsProcessing(true);
        addLog("🚀 Starting Emergency Fix Process...");

        try {
            // 1. Check if user currently exists in Auth
            addLog("🔍 Checking if Admin exists in Auth...");
            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

            let userId = signInData.user?.id;

            if (signInError) {
                addLog(`❌ Sign In Failed: ${signInError.message}`);

                if (signInError.message.includes('Invalid login credentials')) {
                    addLog("💡 Diagnosis: User does not exist or password wrong.");

                    // Attempt Signup
                    addLog("🆕 Attempting to create user...");
                    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
                        email,
                        password,
                        options: {
                            data: { name: 'Super Admin Recovery' }
                        }
                    });

                    if (signUpError) {
                        addLog(`❌ Creation Failed: ${signUpError.message}`);
                        throw signUpError;
                    } else {
                        addLog("✅ User Created successfully!");
                        userId = signUpData.user?.id;
                    }
                } else {
                    throw signInError;
                }
            } else {
                addLog("✅ Auth Login Successful.");
            }

            if (!userId) throw new Error("Could not retrieve User ID.");

            // 2. Fix Profile (The Database Part)
            addLog(`🔧 Checking Profile for User ID: ${userId}`);

            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (profileError || !profile) {
                addLog("⚠️ Profile missing. Creating proper profile...");

                const { error: insertError } = await supabase.from('profiles').insert({
                    id: userId,
                    email: email,
                    name: 'Super Admin',
                    role: 'super-admin' // We attempt to set it directly
                });

                if (insertError) {
                    addLog(`❌ Profile Creation Failed: ${insertError.message}`);
                    addLog("ℹ️ NOTE: If this failed due to RLS, you MUST run the SQL below manually.");
                    setStep(2); // Show SQL fallback
                } else {
                    addLog("✅ Profile Created with 'super-admin' role!");
                }
            } else {
                addLog(`ℹ️ Profile found. Current Role: ${profile.role}`);
                if (profile.role !== 'super-admin') {
                    addLog("🔄 Attempting to update role to 'super-admin'...");
                    const { error: updateError } = await supabase.from('profiles').update({ role: 'super-admin' }).eq('id', userId);

                    if (updateError) {
                        addLog(`❌ Role Update Failed: ${updateError.message}`);
                        setStep(2);
                    } else {
                        addLog("✅ Role Updated Successfully!");
                    }
                } else {
                    addLog("✨ User is already fully configured.");
                }
            }

            if (step === 1) {
                addLog("🎉 Process Complete. You should be able to login.");
            }

        } catch (err: any) {
            addLog(`⛔ CRITICAL ERROR: ${err.message}`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-mono text-green-400">
            <div className="w-full max-w-2xl bg-black border border-green-800 rounded-lg shadow-2xl overflow-hidden">
                <div className="bg-green-900/20 p-4 border-b border-green-800 flex justify-between items-center">
                    <h1 className="text-xl font-bold uppercase tracking-widest">🛠️ System Recovery Console</h1>
                    <span className="text-xs bg-red-900 text-red-200 px-2 py-1 rounded">RESTRICTED_ACCESS</span>
                </div>

                <div className="p-6 space-y-6">
                    <div className="bg-slate-900/50 p-4 rounded border border-slate-700">
                        <h2 className="text-sm font-bold text-slate-400 uppercase mb-4">Credentials Manager</h2>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label className="text-xs text-slate-500">Target Email</label>
                                <input
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-green-500"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-slate-500">Security Key</label>
                                <input
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-green-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="h-40 overflow-y-auto bg-black border border-green-900/50 p-2 text-xs font-mono rounded">
                        {logs.length === 0 ? <span className="text-slate-600">Waiting for command...</span> : logs.map((l, i) => <div key={i}>{l}</div>)}
                    </div>

                    {step === 2 && (
                        <div className="bg-yellow-900/20 p-4 border border-yellow-700 rounded text-yellow-500 text-xs">
                            <strong>⚠️ AUTOMATIC FIX BLOCKED BY SECURITY POLICY (RLS)</strong>
                            <p className="mt-2">The system cannot set yourself as admin directly from the client. You must run this SQL in Supabase Dashboard:</p>
                            <div className="bg-black p-2 mt-2 rounded border border-yellow-800 font-mono select-all">
                                UPDATE public.profiles SET role = 'super-admin' WHERE email = '{email}';
                            </div>
                        </div>
                    )}

                    <div className="flex gap-4">
                        <button
                            onClick={handleFix}
                            disabled={isProcessing}
                            className={`flex-1 py-3 font-bold uppercase tracking-widest rounded ${isProcessing ? 'bg-slate-700 cursor-wait' : 'bg-green-700 hover:bg-green-600 text-white'}`}
                        >
                            {isProcessing ? 'Executing Diagnostics...' : 'Authorize & Repair Access'}
                        </button>
                        <button
                            onClick={() => navigate('/admin-login')}
                            className="px-6 py-3 border border-slate-600 text-slate-400 hover:text-white hover:border-white uppercase tracking-widest text-xs rounded"
                        >
                            Return to Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
