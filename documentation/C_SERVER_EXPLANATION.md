# src/main.c Detailed Explanation

This document explains the C backend architecture, why each part exists, and how it connects to the frontend pages.

## 1) Architecture summary

- Language: C (Windows WinSock).
- Purpose: static HTTP file server for `www/` assets.
- Entry URL: `http://localhost:8080`.
- Main responsibilities:
  - Accept browser TCP connections.
  - Parse the first HTTP line.
  - Map URL path to local file.
  - Return file bytes with proper MIME type.

## 2) Data flow for a real request

Example request:

```http
GET /results.html?election=abc HTTP/1.1
Host: localhost:8080
...
```

What code does:

1. `recv` reads request into `buffer`.
2. `sscanf(buffer, "%s %s", method, full_path)` extracts method and path.
3. Query string is removed by searching `?` and terminating the string.
4. Local file path becomes `www/results.html`.
5. File is opened with `fopen(..., "rb")`.
6. File is read completely into `malloc` memory.
7. Content-Type is chosen from extension.
8. `send_response` sends status/header/body.
9. Request memory is freed and client socket is closed.

## 3) HTTP details sent by `send_response`

Response header includes:

- HTTP version + status (`200 OK`, `404 Not Found`)
- `Content-Type`
- `Content-Length`
- `Connection: close`

Why this matters:

- Browser needs MIME type to decide parser (HTML/CSS/JS/image).
- Browser needs content length to know when body ends.
- Closing connection simplifies server logic for a learning project.

## 4) MIME table currently implemented

- `.html` -> `text/html`
- `.css` -> `text/css`
- `.js` -> `application/javascript`
- `.json` -> `application/json`
- `.png` -> `image/png`
- `.jpg` / `.jpeg` -> `image/jpeg`
- fallback -> `application/octet-stream`

## 5) Why this backend fits your project

Your frontend uses multiple HTML pages + JS modules + CSS. A static file server is enough for:

- Landing page
- Admin page
- Voter 3D page
- Results page

All app state is managed in browser storage/API logic in JS, so this C server can stay focused and fast.

## 6) Teaching checklist (for friends)

Use this order when teaching:

1. Explain sockets as "network file descriptors".
2. Explain `bind/listen/accept` lifecycle.
3. Explain how HTTP is plain text over TCP.
4. Explain URL path -> disk path mapping.
5. Explain headers and MIME types.
6. Explain memory safety (`malloc/free`).
7. Explain practical limits (single-thread, no auth, no keep-alive).

## 7) Future upgrades you can discuss in class

- Thread-per-connection or async I/O.
- Path traversal protection.
- Method checks (GET-only with explicit 405).
- Caching headers (`ETag`, `Cache-Control`).
- Gzip compression.
- Structured logging.

This keeps the guide practical for both beginners and advanced students.
