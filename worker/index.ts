// Only /api/* reaches the Worker; Cloudflare serves the Angular app as static files.
export default {
  fetch() {
    return Response.json({ error: 'Not found' }, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
