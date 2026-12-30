# Security Policy

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's private
vulnerability reporting on this repository (Security tab → Report a
vulnerability), or by email to the npm maintainer. Do not open a public
issue for an unpatched vulnerability.

## Gateway authentication

The HTTP gateway requires authentication on every route except
`GET /health` and `GET /.well-known/agent-card.json`. Configure one or
both of:

- `API_KEYS` — comma-separated API keys; clients send `X-API-Key: <key>`.
- `SESSION_SECRET` — secret used to verify `Authorization: Bearer <JWT>`
  tokens.

With neither configured the gateway fails closed: only `/health`
responds. The gateway binds `127.0.0.1` by default; set `HOST=0.0.0.0`
only when you intend to expose it, and only with authentication
configured. Note that an authenticated client can ask `/proxy/connect`
to start commands, so treat API keys and tokens as full-access
credentials.
