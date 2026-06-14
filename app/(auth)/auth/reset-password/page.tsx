"use client"

import { useState } from "react";
import { Lock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

    const router = useRouter();
    const supabase = createClient();

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: "Passwords do not match." });
            return;
        }

        setLoading(true);
        setMessage(null);

        const { error } = await supabase.auth.updateUser({
            password: password
        });

        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            setMessage({ type: 'success', text: "Password updated successfully. Redirecting..." });
            setTimeout(() => {
                router.push("/dashboard");
            }, 2000);
        }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-[100] flex flex-col md:flex-row bg-white overflow-hidden">

            {/* LEFT SIDE: THE VOID (Branding remains identical for continuity) */}
            <div className="relative hidden md:flex md:w-1/2 bg-[#0a0a0a] md:items-center justify-center p-12 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute -top-20 -left-20 w-[500px] h-[500px] bg-[#228B22]/10 blur-[120px] rounded-full animate-pulse" />
                </div>
                <div className="relative z-10 max-w-md text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-2xl mb-8">
                        <Lock className="w-10 h-10 text-[#228B22]" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tighter uppercase leading-[0.9]">
                        Secure <br /> <span className="text-[#228B22]">Recovery.</span>
                    </h1>
                </div>
            </div>

            {/* RIGHT SIDE: THE PHYSICAL (The Form) */}
            <div className="md:flex-1 flex flex-col items-center justify-center p-8 relative">
                <div className="w-full max-w-[450px] space-y-10">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black text-black tracking-tighter uppercase leading-none">
                            New Password
                        </h2>
                        <p className="text-gray-600 text-xs font-medium uppercase tracking-widest">
                            Create your new password to regain access to your account.
                        </p>
                    </div>

                    <form onSubmit={handleReset} className="space-y-5">
                        {message && (
                            <div className={`p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest ${message.type === 'error' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
                                }`}>
                                {message.text}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="space-y-2 group/input">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 ml-1 group-focus-within/input:text-[#228B22] transition-colors">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                                    <Input
                                        required
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="pl-12 h-15 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-[#228B22]/5 transition-all text-sm font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 group/input">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 ml-1 group-focus-within/input:text-[#228B22] transition-colors">Confirm Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                                    <Input
                                        required
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="pl-12 h-15 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-[#228B22]/5 transition-all text-sm font-semibold"
                                    />
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-15 rounded-2xl bg-[#0a0a0a] hover:bg-black text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all cursor-pointer"
                        >
                            {loading ? "Updating..." : "Update Password"}
                            <ChevronRight className="ml-2 w-4 h-4" />
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}