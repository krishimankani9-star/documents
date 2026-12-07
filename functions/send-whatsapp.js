export async function onRequestPost(context) {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    const GUPSHUP_API_KEY = context.env.GUPSHUP_API_KEY;
    const GUPSHUP_APP_NAME = context.env.GUPSHUP_APP_NAME;
    const GUPSHUP_SOURCE_NUMBER = context.env.GUPSHUP_SOURCE_NUMBER;

    if (!GUPSHUP_API_KEY || !GUPSHUP_APP_NAME || !GUPSHUP_SOURCE_NUMBER) {
        return new Response(JSON.stringify({ error: 'Gupshup credentials not configured' }), { status: 500, headers });
    }

    let body;
    try {
        body = await context.request.json();
    } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers });
    }

    const { phone, message, type } = body;

    if (!phone || !message) {
        return new Response(JSON.stringify({ error: 'phone and message are required' }), { status: 400, headers });
    }

    const cleanPhone = phone.replace(/\D/g, '');
    const destination = cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone;

    try {
        const params = new URLSearchParams();
        params.append('channel', 'whatsapp');
        params.append('source', GUPSHUP_SOURCE_NUMBER);
        params.append('destination', destination);
        params.append('message', JSON.stringify({ type: 'text', text: message }));
        params.append('src.name', GUPSHUP_APP_NAME);

        const response = await fetch('https://api.gupshup.io/wa/api/v1/msg', {
            method: 'POST',
            headers: {
                'apikey': GUPSHUP_API_KEY,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params.toString()
        });

        const result = await response.json();

        if (response.ok && result.status === 'submitted') {
            return new Response(JSON.stringify({ success: true, messageId: result.messageId, type: type || 'general' }), { status: 200, headers });
        }

        return new Response(JSON.stringify({ success: false, error: result.message || 'Failed to send', details: result }), { status: 400, headers });
    } catch (err) {
        return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers });
    }
}

export async function onRequestOptions() {
    return new Response(null, {
        status: 200,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS'
        }
    });
}
