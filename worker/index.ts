import { Hono } from 'hono';
import type { Env } from './types';
import { publicRoutes } from './routes/public';
import { adminRoutes } from './routes/admin';

const app = new Hono<{ Bindings: Env }>();

app.get('/api/health', (c) => {
  return c.json({ ok: true, service: 'lorentzx-queue' });
});

app.route('/api/public', publicRoutes);
app.route('/api/admin', adminRoutes);

/**
 * GET /api/media/:key
 * ให้บริการไฟล์รูปภาพมาสคอตที่อัปโหลดไว้ใน Cloudflare R2 (binding: MEDIA)
 */
app.get('/api/media/:key', async (c) => {
  const key = c.req.param('key');
  if (!c.env.MEDIA) {
    return c.json({ error: 'R2 bucket is not configured' }, 404);
  }
  try {
    const object = await c.env.MEDIA.get(key);
    if (!object) {
      return c.json({ error: 'Media not found' }, 404);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=86400');
    if (!headers.get('content-type')) {
      headers.set('content-type', 'image/png');
    }

    return new Response(object.body, { headers });
  } catch (err) {
    console.error(JSON.stringify({ event: 'r2_read_error', key, error: String(err) }));
    return c.json({ error: 'Failed to read media' }, 500);
  }
});

export default app;
