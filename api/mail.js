export default async function handler(req, res) {
  const path = req.query.path || '';
  if (!path.startsWith('/')) {
    return res.status(400).json({ message: 'Invalid API path' });
  }

  const targetUrl = 'https://api.mail.tm' + path;
  const headers = {
    Accept: 'application/json',
  };

  if (req.headers['content-type']) {
    headers['Content-Type'] = req.headers['content-type'];
  }
  if (req.headers.authorization) {
    headers['Authorization'] = req.headers.authorization;
  }

  try {
    const fetchOptions = {
      method: req.method,
      headers,
    };

    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
      fetchOptions.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const upstream = await fetch(targetUrl, fetchOptions);
    const text = await upstream.text();

    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    return res.send(text);
  } catch (err) {
    return res.status(502).json({
      message: 'Proxy could not reach Mail.tm',
      detail: err.message,
    });
  }
}