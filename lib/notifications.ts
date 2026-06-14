// lib/notifications.ts

import prismadb from "./prismadb";

export interface WelcomePayload {
    userId: string;
    email: string;
    name?: string;
}

interface WebpushrPayload {
    title: string;
    message: string;
    target_url: string;
    sid?: string;
}

// Webpushr

/**
 * Send push notification to a specific subscriber by their Webpushr sid.
 */
export async function sendWebpushrToUser(sid: string, payload: WebpushrPayload): Promise<boolean> {
    const apiKey = process.env.WEBPUSHR_API_KEY;
    const authToken = process.env.WEBPUSHR_AUTH_TOKEN;

    if (!apiKey || !authToken) {
        console.warn('[Webpushr] Missing API keys — skipping user push');
        return false;
    }

    try {
        const res = await fetch('https://api.webpushr.com/v1/notification/send/sid', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                webpushrKey: apiKey,
                webpushrAuthToken: authToken,
            },
            body: JSON.stringify({
                title: payload.title,
                message: payload.message,
                target_url: payload.target_url,
                sid,
            }),
        });

        if (!res.ok) {
            const text = await res.text();
            console.error('[Webpushr] User push failed:', res.status, text);
            return false;
        }

        console.log('[Webpushr] User push sent to sid:', sid);
        return true;
    } catch (err) {
        console.error('[Webpushr] User push error:', err);
        return false;
    }
}

/**
 * Broadcast to all subscribers — use only for system-wide announcements.
 * NOT used for welcome notifications (those should be targeted).
 */
export async function broadcastWebpushr(payload: Omit<WebpushrPayload, 'sid'> & { segment?: string }): Promise<boolean> {
    const apiKey = process.env.WEBPUSHR_API_KEY;
    const authToken = process.env.WEBPUSHR_AUTH_TOKEN;

    if (!apiKey || !authToken) {
        console.warn('[Webpushr] Missing API keys — skipping broadcast');
        return false;
    }

    const endpoint = payload.segment
        ? 'https://api.webpushr.com/v1/notification/send/segment'
        : 'https://api.webpushr.com/v1/notification/send/all';

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                webpushrKey: apiKey,
                webpushrAuthToken: authToken,
            },
            body: JSON.stringify({
                title: payload.title,
                message: payload.message,
                target_url: payload.target_url,
                ...(payload.segment && { segment: payload.segment }),
            }),
        });

        if (!res.ok) {
            const text = await res.text();
            console.error('[Webpushr] Broadcast failed:', res.status, text);
            return false;
        }

        console.log('[Webpushr] Broadcast sent');
        return true;
    } catch (err) {
        console.error('[Webpushr] Broadcast error:', err);
        return false;
    }
}

// ZeptoMail 

export async function sendWelcomeEmail({ email, name, userId }: WelcomePayload): Promise<boolean> {
    const required = ['ZEPTO_API_URL', 'ZEPTO_API_KEY', 'ZEPTO_WELCOME_TEMPLATE', 'ZEPTO_FROM_ADDRESS'];
    const missing = required.filter(k => !process.env[k]);

    if (missing.length) {
        console.warn('[ZeptoMail] Missing env vars:', missing.join(', '));
        return false;
    }

    const payload = {
        template_key: process.env.ZEPTO_WELCOME_TEMPLATE,
        from: {
            address: process.env.ZEPTO_FROM_ADDRESS,
            name: process.env.ZEPTO_FROM_NAME ?? 'MarketBlack',
        },
        to: [{
            email_address: {
                address: email,
                name: name ?? email.split('@')[0],
            },
        }],
        merge_info: {
            first_name: name ?? email.split('@')[0],
            dashboard_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
            user_id: userId,
        },
    };

    console.log('[ZeptoMail] Sending to:', email);
    console.log('[ZeptoMail] Using template:', process.env.ZEPTO_WELCOME_TEMPLATE);
    console.log('[ZeptoMail] From:', process.env.ZEPTO_FROM_ADDRESS);
    console.log('[ZeptoMail] API URL:', process.env.ZEPTO_API_URL);

    try {
        const res = await fetch(process.env.ZEPTO_API_URL!, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Zoho-enczapikey ${process.env.ZEPTO_API_KEY}`,
            },
            body: JSON.stringify(payload),
        });

        const responseText = await res.text();
        console.log('[ZeptoMail] Response status:', res.status);
        console.log('[ZeptoMail] Response body:', responseText);

        if (!res.ok) {
            console.error('[ZeptoMail] Failed:', res.status, responseText);
            return false;
        }

        console.log('[ZeptoMail] Welcome email sent successfully to:', email);
        return true;
    } catch (err) {
        console.error('[ZeptoMail] Network error:', err);
        return false;
    }
}

// Unified trigger

/**
 * Fire all new-user notifications.
 * Webpushr: targeted to user by sid (falls back to nothing if no sid stored yet).
 * ZeptoMail: targeted welcome email to the specific user.
 * Never throws — auth flow is always protected.
 */
export async function notifyNewUser(payload: WelcomePayload): Promise<void> {
    try {
        const user = await prismadb.user.findUnique({
            where: { id: payload.userId },
            select: { webpushrSid: true },
        });

        await Promise.allSettled([
            sendWelcomeEmail(payload),

            user?.webpushrSid
                ? sendWebpushrToUser(user.webpushrSid, {
                    title: '👋 Welcome to MarketBlack',
                    message: 'Your account is ready. Start exploring.',
                    target_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
                })
                : Promise.resolve(),
        ]);
    } catch (err) {
        console.error('[Notifications] notifyNewUser error:', err);
    }
}