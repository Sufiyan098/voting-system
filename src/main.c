#define _CRT_SECURE_NO_WARNINGS
#define WIN32_LEAN_AND_MEAN
#include <winsock2.h>
#include <ws2tcpip.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#pragma comment(lib, "ws2_32.lib")

#define PORT 8080
#define BUFFER_SIZE 8192
#define WWW_DIR "www"

static int send_response(SOCKET client_fd, const char *status, const char *content_type, const char *body, int body_len) {
    char header[512];
    int hdr_len = snprintf(header, sizeof(header),
        "HTTP/1.1 %s\r\n"
        "Content-Type: %s\r\n"
        "Content-Length: %d\r\n"
        "Connection: close\r\n\r\n",
        status, content_type, body_len);
    send(client_fd, header, hdr_len, 0);
    if (body && body_len > 0) send(client_fd, body, body_len, 0);
    return 0;
}

static void handle_request(SOCKET client_fd) {
    char buffer[BUFFER_SIZE];
    int bytes = recv(client_fd, buffer, BUFFER_SIZE - 1, 0);
    if (bytes <= 0) return;
    buffer[bytes] = '\0';

    char method[16], full_path[512];
    if (sscanf(buffer, "%s %s", method, full_path) < 2) return;

    // 1. Truncate query parameters (everything after ?)
    char *query = strchr(full_path, '?');
    if (query) *query = '\0';

    // 2. Prepare local file path
    char file_path[512];
    char *p = full_path;
    if (*p == '/') p++; // Skip leading slash for local disk access

    if (*p == '\0') {
        snprintf(file_path, sizeof(file_path), "%s/index.html", WWW_DIR);
    } else {
        snprintf(file_path, sizeof(file_path), "%s/%s", WWW_DIR, p);
    }

    // 3. Open and send file
    FILE *f = fopen(file_path, "rb");
    if (!f) {
        printf("FAILED to open: %s\n", file_path);
        const char *nf = "404 File Not Found on Server";
        send_response(client_fd, "404 Not Found", "text/plain", nf, (int)strlen(nf));
        return;
    }

    fseek(f, 0, SEEK_END);
    int len = (int)ftell(f);
    fseek(f, 0, SEEK_SET);
    char *data = malloc(len);
    if (!data) { fclose(f); return; }
    fread(data, 1, len, f);
    fclose(f);

    const char *ct = "application/octet-stream";
    if (strstr(file_path, ".html")) ct = "text/html";
    else if (strstr(file_path, ".css")) ct = "text/css";
    else if (strstr(file_path, ".js")) ct = "application/javascript";
    else if (strstr(file_path, ".json")) ct = "application/json";
    else if (strstr(file_path, ".png")) ct = "image/png";
    else if (strstr(file_path, ".jpg") || strstr(file_path, ".jpeg")) ct = "image/jpeg";

    send_response(client_fd, "200 OK", ct, data, len);
    free(data);
}

int main() {
    WSADATA wsa;
    if (WSAStartup(MAKEWORD(2, 2), &wsa) != 0) return 1;

    SOCKET s = socket(AF_INET, SOCK_STREAM, 0);
    if (s == INVALID_SOCKET) return 1;
    
    int opt = 1;
    setsockopt(s, SOL_SOCKET, SO_REUSEADDR, (const char*)&opt, sizeof(opt));

    struct sockaddr_in addr = {0};
    addr.sin_family = AF_INET;
    addr.sin_port = htons(PORT);
    addr.sin_addr.s_addr = INADDR_ANY;

    if (bind(s, (struct sockaddr*)&addr, sizeof(addr)) == SOCKET_ERROR) {
        printf("Bind failed. Port %d might be in use.\n", PORT);
        return 1;
    }

    listen(s, 10);

    printf("--- ROBUST C VOTING SERVER ---\n");
    printf("Serving from: %s\n", WWW_DIR);
    printf("URL: http://localhost:%d\n", PORT);

    while (1) {
        SOCKET client = accept(s, NULL, NULL);
        if (client != INVALID_SOCKET) {
            handle_request(client);
            closesocket(client);
        }
    }

    closesocket(s);
    WSACleanup();
    return 0;
}
