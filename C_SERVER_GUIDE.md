# C Server Guide (Beginner + Line by Line)

This file teaches `src/main.c` in a beginner-friendly way.
The goal is: if someone has never built a server before, they can still understand this project.

---

## What this server does

- Opens a TCP socket on port `8080`.
- Waits for browser requests like `GET /index.html`.
- Maps URL paths to local files in `www/`.
- Reads files from disk.
- Sends valid HTTP responses with status, content-type, and content-length.
- Returns 404 text if a file does not exist.

---

## Full line-by-line breakdown of `src/main.c`

| Line | Code | Explanation |
|---|---|---|
| 1 | `#define _CRT_SECURE_NO_WARNINGS` | Suppresses MSVC secure CRT warnings for classic C functions. |
| 2 | `#define WIN32_LEAN_AND_MEAN` | Makes Windows headers smaller/faster to compile. |
| 3 | `#include <winsock2.h>` | Core WinSock API for sockets. |
| 4 | `#include <ws2tcpip.h>` | Extra TCP/IP helpers for networking. |
| 5 | `#include <stdio.h>` | Standard input/output (`printf`, etc). |
| 6 | `#include <stdlib.h>` | Memory and utility functions (`malloc`, `free`). |
| 7 | `#include <string.h>` | String functions (`strstr`, `strlen`, `strchr`). |
| 8 | *(blank)* | Visual spacing for readability. |
| 9 | `#pragma comment(lib, "ws2_32.lib")` | Tells linker to include WinSock library automatically. |
| 10 | *(blank)* | Visual spacing. |
| 11 | `#define PORT 8080` | HTTP port used by this server. |
| 12 | `#define BUFFER_SIZE 8192` | Max request read size in bytes. |
| 13 | `#define WWW_DIR "www"` | Root folder for static files. |

| 14 | *(blank)* | Visual spacing. |
| 15 | `static int send_response(...)` | Start of helper that sends HTTP response. |
| 16 | `char header[512];` | Stack buffer for HTTP header text. |
| 17 | `int hdr_len = snprintf(...` | Builds header string and stores final length. |
| 18 | `"HTTP/1.1 %s\r\n"` | Status line (example: `HTTP/1.1 200 OK`). |
| 19 | `"Content-Type: %s\r\n"` | MIME type for browser parser. |
| 20 | `"Content-Length: %d\r\n"` | Byte count of body payload. |
| 21 | `"Connection: close\r\n\r\n"` | Tells browser socket will close after response. |
| 22 | `status, content_type, body_len);` | Runtime values inserted into header template. |
| 23 | `send(client_fd, header, hdr_len, 0);` | Sends header bytes. |
| 24 | `if (body && body_len > 0) ...` | Sends body only if valid pointer + length. |
| 25 | `return 0;` | Function success return (unused by caller). |
| 26 | `}` | End `send_response`. |
| 27 | *(blank)* | Visual spacing. |
| 28 | `static void handle_request(SOCKET client_fd) {` | Start request handler for one client socket. |
| 29 | `char buffer[BUFFER_SIZE];` | Request buffer. |
| 30 | `int bytes = recv(...);` | Reads raw HTTP request bytes. |
| 31 | `if (bytes <= 0) return;` | Exit if client closed/error/no data. |
| 32 | `buffer[bytes] = '\0';` | Null-terminate so C string parsing works. |
| 33 | *(blank)* | Visual spacing. |
| 34 | `char method[16], full_path[512];` | Buffers for parsed method/path. |
| 35 | `if (sscanf(...) < 2) return;` | Parses first request line (`GET /path`). |
| 36 | *(blank)* | Visual spacing. |
| 37 | `// 1. Truncate query parameters...` | Comment: sanitize URL. |
| 38 | `char *query = strchr(full_path, '?');` | Finds start of query string. |
| 39 | `if (query) *query = '\0';` | Cuts URL at `?` to keep filesystem path clean. |
| 40 | *(blank)* | Visual spacing. |
| 41 | `// 2. Prepare local file path` | Comment: begin disk path mapping. |
| 42 | `char file_path[512];` | Local path buffer. |
| 43 | `char *p = full_path;` | Pointer alias for path logic. |
| 44 | `if (*p == '/') p++;` | Removes leading slash so local path is safe. |
| 45 | *(blank)* | Visual spacing. |
| 46 | `if (*p == '\0') {` | If request was `/` root path... |
| 47 | `snprintf(..., "%s/index.html", WWW_DIR);` | Default to `www/index.html`. |
| 48 | `} else {` | Otherwise specific path requested. |
| 49 | `snprintf(..., "%s/%s", WWW_DIR, p);` | Build file path `www/<requested>`. |
| 50 | `}` | End root/non-root path branch. |
| 51 | *(blank)* | Visual spacing. |
| 52 | `// 3. Open and send file` | Comment: disk read phase. |
| 53 | `FILE *f = fopen(file_path, "rb");` | Opens file in binary mode. |
| 54 | `if (!f) {` | File missing/unreadable branch. |
| 55 | `printf("FAILED to open: %s\n", file_path);` | Logs missing path. |
| 56 | `const char *nf = "404 File Not Found on Server";` | Plain error body text. |
| 57 | `send_response(... "404 Not Found" ...)` | Sends 404 response to browser. |
| 58 | `return;` | Stop request handling after 404. |
| 59 | `}` | End missing-file branch. |
| 60 | *(blank)* | Visual spacing. |
| 61 | `fseek(f, 0, SEEK_END);` | Move cursor to end of file. |
| 62 | `int len = (int)ftell(f);` | Get total file length in bytes. |
| 63 | `fseek(f, 0, SEEK_SET);` | Return cursor to beginning. |
| 64 | `char *data = malloc(len);` | Allocate RAM for full file. |
| 65 | `if (!data) { fclose(f); return; }` | Safety if allocation fails. |
| 66 | `fread(data, 1, len, f);` | Copy file bytes into RAM buffer. |
| 67 | `fclose(f);` | Close file handle after reading. |
| 68 | *(blank)* | Visual spacing. |
| 69 | `const char *ct = "application/octet-stream";` | Default binary content-type. |
| 70 | `if (strstr(file_path, ".html")) ...` | HTML MIME mapping. |
| 71 | `else if (strstr(file_path, ".css")) ...` | CSS MIME mapping. |
| 72 | `else if (strstr(file_path, ".js")) ...` | JS MIME mapping. |
| 73 | `else if (strstr(file_path, ".json")) ...` | JSON MIME mapping. |
| 74 | `else if (strstr(file_path, ".png")) ...` | PNG MIME mapping. |
| 75 | `else if (strstr(file_path, ".jpg") ...` | JPG/JPEG MIME mapping. |
| 76 | *(blank)* | Visual spacing. |
| 77 | `send_response(client_fd, "200 OK", ct, data, len);` | Sends successful file response. |
| 78 | `free(data);` | Frees allocated file buffer to avoid leaks. |
| 79 | `}` | End `handle_request`. |
| 80 | *(blank)* | Visual spacing. |
| 81 | `int main() {` | Entry point of server program. |
| 82 | `WSADATA wsa;` | WinSock metadata struct. |
| 83 | `if (WSAStartup(...) != 0) return 1;` | Initializes WinSock v2.2. |
| 84 | *(blank)* | Visual spacing. |
| 85 | `SOCKET s = socket(AF_INET, SOCK_STREAM, 0);` | Creates IPv4 TCP socket. |
| 86 | `if (s == INVALID_SOCKET) return 1;` | Exit if socket creation failed. |
| 87 | *(blank)* | Visual spacing. |
| 88 | `int opt = 1;` | Option value for socket config. |
| 89 | `setsockopt(... SO_REUSEADDR ...)` | Allows quick port reuse after restart. |
| 90 | *(blank)* | Visual spacing. |
| 91 | `struct sockaddr_in addr = {0};` | Zero-initialized server address struct. |
| 92 | `addr.sin_family = AF_INET;` | IPv4 family. |
| 93 | `addr.sin_port = htons(PORT);` | Port in network byte order. |
| 94 | `addr.sin_addr.s_addr = INADDR_ANY;` | Accept connections from local interfaces. |
| 95 | *(blank)* | Visual spacing. |
| 96 | `if (bind(...) == SOCKET_ERROR) {` | Bind socket to address/port. |
| 97 | `printf("Bind failed..."` | Helpful message if port already used. |
| 98 | `return 1;` | Exit on bind failure. |
| 99 | `}` | End bind error block. |
| 100 | *(blank)* | Visual spacing. |
| 101 | `listen(s, 10);` | Start listening queue with backlog 10. |
| 102 | *(blank)* | Visual spacing. |
| 103 | `printf("--- ROBUST C VOTING SERVER ---\n");` | Startup banner. |
| 104 | `printf("Serving from: %s\n", WWW_DIR);` | Shows static directory. |
| 105 | `printf("URL: http://localhost:%d\n", PORT);` | Shows launch URL. |
| 106 | *(blank)* | Visual spacing. |
| 107 | `while (1) {` | Infinite accept/serve loop. |
| 108 | `SOCKET client = accept(s, NULL, NULL);` | Waits for one incoming client. |
| 109 | `if (client != INVALID_SOCKET) {` | Process valid client socket only. |
| 110 | `handle_request(client);` | Reads request, sends response. |
| 111 | `closesocket(client);` | Close per-client connection after response. |
| 112 | `}` | End valid-client branch. |
| 113 | `}` | End server loop. |
| 114 | *(blank)* | Visual spacing. |
| 115 | `closesocket(s);` | Cleanup server socket (unreachable in current infinite loop). |
| 116 | `WSACleanup();` | Cleanup WinSock (also unreachable unless loop exits). |
| 117 | `return 0;` | Normal process exit code. |
| 118 | `}` | End `main`. |

---

## Request/Response flow in plain English

1. Browser asks: `GET /voter.html`.
2. Server receives request text in `recv`.
3. Server extracts `/voter.html` using `sscanf`.
4. Server builds path `www/voter.html`.
5. Server loads file bytes into memory.
6. Server picks content type `text/html`.
7. Server sends HTTP header + body.
8. Browser renders the page.

---

## Important limitations (teaching points)

- Single-threaded: one connection handled at a time.
- Security: no explicit path traversal check (example: `..`).
- No keep-alive: every response closes socket.
- No HTTP methods beyond simple parsing (GET expected).

These are normal for a learning server and great discussion points while teaching.
