/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle, Mail, MapPin, Phone, X } from "lucide-react";
import { IoLogoWhatsapp } from "react-icons/io5";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUser } from "@/hooks/use-auth";
import { usePathname } from "next/navigation";
import { createContactMessage } from "@/app/actions/createContactMessage";

/* ─── CSS-only fade-up animation ─────────────────────────────────────────────
   Add this block to your globals.css (or keep inline via <style> in layout).
   It replaces every framer-motion variant with a single keyframe + utility.

   @keyframes fadeUp {
     from { opacity: 0; transform: translateY(14px); }
     to   { opacity: 1; transform: translateY(0); }
   }
   .anim-fade-up {
     animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) both;
   }
   .anim-delay-1 { animation-delay: 0.08s; }
   .anim-delay-2 { animation-delay: 0.16s; }
   .anim-delay-3 { animation-delay: 0.24s; }
   .anim-delay-4 { animation-delay: 0.32s; }
   .anim-delay-5 { animation-delay: 0.40s; }

   If you already have a globals.css, paste only the block above.
   The component uses standard Tailwind classes plus these custom utilities.
────────────────────────────────────────────────────────────────────────────── */

export default function ContactUsHybrid() {
    const { isSignedIn, isLoaded } = useUser();
    const pathname = usePathname()
    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
        consent: true,
    });
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [openSignUp, setOpenSignUp] = useState(false);

    const update = (k: string, v: any) => setForm((s) => ({ ...s, [k]: v }));

    function validate() {
        if (!form.name.trim()) return "Please enter your name.";
        if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
            return "Please enter a valid email.";
        if (!form.message.trim() || form.message.length < 10)
            return "Message should be at least 10 characters.";
        return null;
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        const v = validate();
        if (v) {
            setError(v);
            toast.error(v);
            return;
        }

        setLoading(true);
        try {
            const result = await createContactMessage({
                name: form.name,
                email: form.email,
                subject: form.subject,
                message: form.message,
                consent: form.consent ? "yes" : "no",
            });

            if (!result) throw new Error("Failed to save message");

            setSent(true);
            toast.success("Message sent — we'll reply shortly.");
            setForm({ name: "", email: "", subject: "", message: "", consent: true });
        } catch (err: any) {
            setError(err?.message || "Something went wrong. Please try again later.");
            toast.error(err?.message || "Please check your network and try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            {/* Inline keyframes — remove if added to globals.css */}
            <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .anim-fade-up          { animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) both; }
        .anim-delay-1          { animation-delay: 0.08s; }
        .anim-delay-2          { animation-delay: 0.16s; }
        .anim-delay-3          { animation-delay: 0.24s; }
        .anim-delay-4          { animation-delay: 0.32s; }
        .anim-delay-5          { animation-delay: 0.40s; }

        /* Spinner for submit button */
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          display: inline-block;
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          vertical-align: middle;
          margin-right: 6px;
        }

        /* Pulse ring on success icon */
        @keyframes pulseRing {
          0%   { transform: scale(1);   opacity: 0.6; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .pulse-ring {
          animation: pulseRing 1.4s ease-out infinite;
        }

        /* Map hover */
        .map-iframe { transition: filter 0.4s ease, opacity 0.4s ease; }
        .map-iframe:hover { filter: none; opacity: 1; }

        /* Contact card hover lift */
        .contact-card {
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .contact-card:hover {
          transform: translateY(-2px);
          border-color: rgba(134,239,172,0.25);
        }

        /* FAQ card hover */
        .faq-card {
          transition: background 0.25s ease, border-color 0.25s ease, transform 0.2s ease;
        }
        .faq-card:hover {
          background: rgba(0,0,0,0.45);
          border-color: rgba(134,239,172,0.2);
          transform: translateY(-2px);
        }

        /* Input focus ring override — tighter/greener */
        .form-input:focus-within {
          outline: none;
          box-shadow: 0 0 0 2px rgba(74,222,128,0.35);
        }

        /* Smooth button press */
        .btn-submit:not(:disabled):active { transform: scale(0.97); }
        .btn-submit { transition: background 0.18s ease, transform 0.1s ease; }
      `}</style>

            <main className="min-h-screen py-12 px-6 bg-gradient-to-b from-[#071511] via-[#071414] to-[#05060a] text-white">
                <div className="max-w-7xl mx-auto">

                    {/* ── Hero ─────────────────────────────────────────────────────────── */}
                    <section className="relative overflow-hidden rounded-3xl px-6 py-16 lg:py-24 bg-black/30 backdrop-blur-sm border border-white/[0.06] shadow-2xl anim-fade-up">
                        {/* Ambient glow */}
                        <div
                            aria-hidden
                            className="absolute -top-20 left-1/2 -translate-x-1/2 w-[700px] h-[320px] rounded-full pointer-events-none"
                            style={{
                                background:
                                    "radial-gradient(ellipse at center, rgba(74,222,128,0.18) 0%, transparent 70%)",
                                filter: "blur(40px)",
                            }}
                        />

                        <div className="max-w-5xl mx-auto text-center relative">
                            <h1 className="font-inter font-extrabold text-3xl md:text-5xl tracking-tight anim-fade-up anim-delay-1">
                                Talk to MarketBlack
                            </h1>

                            <p className="mt-4 max-w-2xl mx-auto text-green-100/70 font-instrument text-base md:text-lg anim-fade-up anim-delay-2">
                                Have a partnership idea, need support, or want to join as a
                                creator? Send us a message and we&apos;ll get back within 24
                                hours.
                            </p>

                            <div className="mt-8 flex items-center justify-center gap-3 anim-fade-up anim-delay-3">
                                <Button
                                    asChild
                                    className="bg-green-500 text-black hover:bg-green-400 font-semibold px-6 rounded-xl transition-colors duration-200"
                                >
                                    {isSignedIn ? (
                                        <a
                                            href="mailto:support@marketblack.ng"
                                            className="hover:no-underline text-black"
                                        >
                                            Send Mail
                                        </a>
                                    ) : (
                                        <Link href={`/auth?mode=login&next=${encodeURIComponent(pathname)}`}>Get Started</Link>
                                    )}
                                </Button>
                                <Button
                                    variant="ghost"
                                    asChild
                                    className="text-white/70 hover:text-white hover:bg-white/8 rounded-xl transition-colors duration-200"
                                >
                                    <Link href="/about-us">About Us</Link>
                                </Button>
                            </div>
                        </div>
                    </section>

                    {/* ── Two-column grid ──────────────────────────────────────────────── */}
                    <section className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">

                        {/* Left — Contact details */}
                        <div className="space-y-5">
                            {/* Reach us card */}
                            <div className="anim-fade-up anim-delay-1 rounded-2xl bg-gradient-to-br from-black/40 to-black/20 border border-white/[0.06] p-6 sm:px-8 shadow-lg">
                                <h3 className="font-inter text-xl font-semibold">
                                    Reach us directly
                                </h3>
                                <p className="mt-2 text-green-100/70 font-instrument text-sm">
                                    Prefer a direct channel? Use email, WhatsApp or schedule a
                                    call — we&apos;ll help you pick the right onboarding path.
                                </p>

                                <div className="mt-5 grid gap-3">
                                    {[
                                        {
                                            icon: <Mail className="w-4 h-4 text-green-300" />,
                                            label: "Email",
                                            content: (
                                                <a
                                                    href="mailto:support@marketblack.ng"
                                                    className="text-green-100/75 hover:text-green-300 transition-colors text-sm"
                                                >
                                                    support@marketblack.ng
                                                </a>
                                            ),
                                        },
                                        {
                                            icon: <IoLogoWhatsapp className="w-4 h-4 text-green-400" />,
                                            label: "WhatsApp",
                                            content: (
                                                <a
                                                    href="https://wa.me/message/VJDHTF3ZRSXJD1"
                                                    className="text-green-100/75 hover:text-green-300 transition-colors text-sm"
                                                >
                                                    +234 802 731 6215
                                                </a>
                                            ),
                                        },
                                        {
                                            icon: <Phone className="w-4 h-4 text-green-300" />,
                                            label: "Phone",
                                            content: (
                                                <span className="text-green-100/75 text-sm">
                                                    Mon – Fri. (09:00 – 17:00 WAT)
                                                </span>
                                            ),
                                        },
                                        {
                                            icon: <MapPin className="w-4 h-4 text-green-300" />,
                                            label: "Location",
                                            content: (
                                                <span className="text-green-100/75 text-sm">
                                                    Lagos, Nigeria
                                                </span>
                                            ),
                                        },
                                    ].map(({ icon, label, content }) => (
                                        <div
                                            key={label}
                                            className="contact-card flex items-center gap-4 rounded-xl bg-black/30 border border-white/[0.06] px-4 py-3"
                                        >
                                            <div className="shrink-0 p-2.5 rounded-lg bg-white/[0.04]">
                                                {icon}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-medium text-white/50 uppercase tracking-wider mb-0.5">
                                                    {label}
                                                </p>
                                                {content}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Support promise */}
                            <div className="anim-fade-up anim-delay-2 rounded-2xl border border-white/[0.06] bg-white/[0.04] p-6">
                                <h4 className="font-inter font-semibold text-white">
                                    Support promise
                                </h4>
                                <p className="mt-2 text-green-100/70 font-instrument text-sm">
                                    We reply to support requests within 24 hours on business days;
                                    urgent issues are prioritised when flagged in the subject.
                                </p>
                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    <div className="p-3 rounded-xl bg-black/30 border border-white/[0.04] text-center">
                                        <div className="text-green-300 font-bold text-lg">24h</div>
                                        <div className="text-xs text-green-100/60 mt-0.5">Response time</div>
                                    </div>
                                    <div className="p-3 rounded-xl bg-black/30 border border-white/[0.04] text-center">
                                        <div className="text-green-300 font-bold text-lg">Priority</div>
                                        <div className="text-xs text-green-100/60 mt-0.5">Urgent requests</div>
                                    </div>
                                </div>
                            </div>

                            {/* Office hours */}
                            <div className="anim-fade-up anim-delay-3 rounded-2xl bg-black/30 border border-white/[0.06] p-6">
                                <h4 className="font-inter font-semibold text-white">
                                    Office hours
                                </h4>
                                <p className="mt-2 text-green-100/70 font-instrument text-sm">
                                    Mon — Fri: 09:00 — 17:00 (WAT)
                                </p>
                                <p className="mt-1 text-xs text-green-100/45">
                                    Weekend support available for partners.
                                </p>
                            </div>
                        </div>

                        {/* Right — Form + Map */}
                        <div className="flex flex-col gap-5">
                            {/* Form card */}
                            <div className="anim-fade-up anim-delay-2 rounded-2xl bg-white text-black shadow-xl border border-white/10 shrink-0">
                                <div className="p-6 sm:px-8">
                                    <h3 className="font-inter text-xl font-bold">
                                        Send us a message
                                    </h3>
                                    <p className="mt-1.5 text-sm text-gray-500 font-instrument">
                                        We typically respond within 24 hours. For urgent matters,
                                        include &apos;Urgent&apos; in the subject.
                                    </p>

                                    <form
                                        onSubmit={handleSubmit}
                                        className="mt-7 grid gap-5"
                                    >
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="name" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                    Full name
                                                </Label>
                                                <Input
                                                    id="name"
                                                    required
                                                    value={form.name}
                                                    onChange={(e) => update("name", e.target.value)}
                                                    placeholder="Your full name"
                                                    className="form-input rounded-xl border-gray-200 focus:border-green-400 bg-gray-50/60"
                                                />
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="email" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                    Email
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    required
                                                    value={form.email}
                                                    onChange={(e) => update("email", e.target.value)}
                                                    placeholder="you@company.com"
                                                    className="form-input rounded-xl border-gray-200 focus:border-green-400 bg-gray-50/60"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-1.5">
                                            <Label htmlFor="subject" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                Subject
                                            </Label>
                                            <Input
                                                id="subject"
                                                value={form.subject}
                                                onChange={(e) => update("subject", e.target.value)}
                                                placeholder="Brief subject"
                                                className="form-input rounded-xl border-gray-200 focus:border-green-400 bg-gray-50/60"
                                            />
                                        </div>

                                        <div className="grid gap-1.5">
                                            <Label htmlFor="message" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                Message
                                            </Label>
                                            <Textarea
                                                id="message"
                                                required
                                                value={form.message}
                                                onChange={(e) => update("message", e.target.value)}
                                                placeholder="Tell us about your request"
                                                className="form-input min-h-36 rounded-xl border-gray-200 focus:border-green-400 bg-gray-50/60 resize-none"
                                            />
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Checkbox
                                                id="consent"
                                                checked={form.consent}
                                                onCheckedChange={(v: any) => update("consent", !!v)}
                                                className="mt-0.5"
                                            />
                                            <Label htmlFor="consent" className="text-sm text-gray-600 leading-snug cursor-pointer">
                                                I agree to receive emails regarding my request.
                                            </Label>
                                        </div>

                                        {error && (
                                            <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">
                                                {error}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-end gap-3 pt-1">
                                            <Button
                                                variant="ghost"
                                                type="button"
                                                onClick={() =>
                                                    setForm({
                                                        name: "",
                                                        email: "",
                                                        subject: "",
                                                        message: "",
                                                        consent: true,
                                                    })
                                                }
                                                disabled={loading}
                                                className="text-gray-400 hover:text-gray-600 rounded-xl"
                                            >
                                                Reset
                                            </Button>
                                            <Button
                                                variant="buyAction"
                                                type="submit"
                                                disabled={loading}
                                                className="btn-submit rounded-xl px-6 font-semibold"
                                            >
                                                {loading && <span className="spinner" />}
                                                {loading ? "Sending…" : "Send message"}
                                            </Button>
                                        </div>
                                    </form>

                                    <p className="text-xs text-gray-400 mt-4">
                                        By contacting us you agree to our privacy policy and terms
                                        of service.
                                    </p>
                                </div>
                            </div>

                            {/* Mobile-only compact contact strip */}
                            <div className="lg:hidden anim-fade-up anim-delay-3">
                                <div className="rounded-xl bg-black/30 border border-white/[0.06] px-4 py-3 flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-green-300 shrink-0" />
                                    <a
                                        href="mailto:support@marketblack.ng"
                                        className="text-sm text-green-100/75 hover:text-green-300 transition-colors"
                                    >
                                        support@marketblack.ng
                                    </a>
                                </div>
                            </div>

                            {/* Desktop map */}
                            <div className="hidden lg:flex flex-grow anim-fade-up anim-delay-3">
                                <div className="rounded-2xl bg-black/30 border border-white/[0.06] overflow-hidden w-full min-h-[220px]">
                                    <iframe
                                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d253682.62284894156!2d3.2441795!3d6.5243793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b8b2ae68280c1%3A0xdc9e87a367c3d9cb!2sLagos%2C%20Nigeria!5e0!3m2!1sen!2sng!4v1234567890"
                                        width="100%"
                                        height="100%"
                                        style={{ border: 0, display: "block", minHeight: "220px" }}
                                        allowFullScreen
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        className="map-iframe grayscale opacity-75"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ── FAQ strip ────────────────────────────────────────────────────── */}
                    <section className="mt-10">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                {
                                    title: "Need help fast?",
                                    body: "Flag your subject as 'Urgent' and we'll prioritise your request.",
                                    delay: "anim-delay-1",
                                },
                                {
                                    title: "Partner with us",
                                    body: "We work with creators, agencies, and brands — reach out to explore partnerships.",
                                    delay: "anim-delay-2",
                                },
                                {
                                    title: "Developer API",
                                    body: "Interested in integrating? Check our docs or email devs@marketblack.ng.",
                                    delay: "anim-delay-3",
                                },
                            ].map(({ title, body, delay }) => (
                                <div
                                    key={title}
                                    className={`faq-card anim-fade-up ${delay} rounded-2xl bg-black/25 border border-white/[0.06] p-6 text-center`}
                                >
                                    <p className="font-inter font-semibold text-white">{title}</p>
                                    <p className="mt-2 text-sm text-green-100/65 font-instrument leading-relaxed">
                                        {body}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <div className="h-24" />
                </div>

                {/* ── Success dialog ────────────────────────────────────────────────── */}
                <Dialog open={sent} onOpenChange={setSent}>
                    <DialogContent className="px-6 py-8 max-h-[90vh] w-[90vw] max-w-md border border-white/10 bg-gradient-to-br from-white/95 to-white/90 backdrop-blur-sm">
                        <button
                            onClick={() => setSent(false)}
                            className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-black/6 transition-colors"
                            aria-label="Close"
                        >
                            <X className="w-4 h-4 text-gray-500" />
                        </button>

                        <div className="flex flex-col items-center text-center gap-5">
                            {/* Icon with CSS pulse */}
                            <div className="relative flex items-center justify-center">
                                <span
                                    aria-hidden
                                    className="pulse-ring absolute inset-0 rounded-full bg-green-400/25"
                                />
                                <div className="relative w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                                    <CheckCircle className="w-9 h-9 text-white" />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <h2 className="font-inter text-2xl font-bold text-gray-900">
                                    Message Sent!
                                </h2>
                                <p className="font-instrument text-gray-500 leading-relaxed text-sm">
                                    Your message has been sent successfully. We&apos;ll get back to
                                    you within 24 hours.
                                </p>
                            </div>

                            <Button
                                onClick={() => setSent(false)}
                                className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl transition-colors duration-200"
                            >
                                Close
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </main>
        </>
    );
}