export async function onRequestPost(context) {
    const body = await context.request.text();
    console.log('Gupshup webhook:', body);
    return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
    });
}

export async function onRequestGet() {
    return new Response('Webhook active', { status: 200 });
}
