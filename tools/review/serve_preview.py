"""Serve the packaged Dinaburga 1810 site on this computer only."""

import argparse
from functools import partial
from hashlib import sha256
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re
import socket
import sys
import webbrowser


PREVIEW_HOST = "127.0.0.1"
PREVIEW_PORT = 8765
PREVIEW_HEADER = "X-Dinaburga-Preview"


class PreviewServer(ThreadingHTTPServer):
    def server_bind(self):
        # Windows SO_REUSEADDR can bind a second listener to an occupied port.
        # An exclusive bind keeps the preview origin attached to one listener.
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.allow_reuse_address = False
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

    def handle_error(self, request, client_address):
        error = sys.exc_info()[1]
        if isinstance(error, (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)):
            # Navigation and seeking may close an idle HTTP connection.
            return
        super().handle_error(request, client_address)


def byte_range(value, size):
    match = re.fullmatch(r"bytes=(\d*)-(\d*)", value, re.IGNORECASE)
    if not match or size == 0:
        return None
    first, last = match.groups()
    try:
        if not first:
            length = int(last)
            if length <= 0:
                return None
            return max(0, size - length), size - 1
        start = int(first)
        end = min(int(last), size - 1) if last else size - 1
    except ValueError:
        return None
    return (start, end) if start <= end else None


class PreviewHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json",
        ".js": "text/javascript",
    }

    def version_string(self):
        return "DinaburgaPreview"

    def send_head(self):
        self.bytes_remaining = None
        port = self.server.server_port
        if self.headers.get("Host", "").lower() not in {f"{PREVIEW_HOST}:{port}", f"localhost:{port}"}:
            self.send_error(400, "Invalid preview host")
            return None

        root = Path(self.directory)
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(root) or any(
            part.startswith(".") or ":" in part for part in path.relative_to(root).parts
        ):
            self.send_error(404)
            return None

        range_header = self.headers.get("Range") if self.command == "GET" else None
        if not range_header or not path.is_file():
            return super().send_head()

        try:
            stream = path.open("rb")
        except OSError:
            self.send_error(404)
            return None

        try:
            stat = os.fstat(stream.fileno())
            modified = self.date_time_string(stat.st_mtime)
            if_range = self.headers.get("If-Range")
            if if_range is not None and if_range != modified:
                stream.close()
                return super().send_head()

            interval = byte_range(range_header, stat.st_size)
            if interval is None:
                stream.close()
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{stat.st_size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return None

            start, end = interval
            self.bytes_remaining = end - start + 1
            stream.seek(start)
            self.send_response(206)
            self.send_header("Content-Type", self.guess_type(str(path)))
            self.send_header("Content-Range", f"bytes {start}-{end}/{stat.st_size}")
            self.send_header("Content-Length", str(self.bytes_remaining))
            self.send_header("Last-Modified", modified)
            self.end_headers()
        except BaseException:
            stream.close()
            raise
        return stream

    def copyfile(self, source, outputfile):
        try:
            if self.bytes_remaining is None:
                super().copyfile(source, outputfile)
                return
            while self.bytes_remaining:
                chunk = source.read(min(64 * 1024, self.bytes_remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                self.bytes_remaining -= len(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            # Browsers can cancel an earlier request when they seek to a new offset.
            pass

    def end_headers(self):
        self.send_header(PREVIEW_HEADER, self.server.preview_id)
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def log_message(self, format, *args):
        pass


def preview_identity(root):
    identity = sha256(str(root).encode("utf-8"))
    for name in ("index.html", "sw.js", "manifest.webmanifest"):
        path = root / name
        if path.is_file():
            identity.update(path.read_bytes())
    return identity.hexdigest()


def is_same_preview(port, expected_id):
    if not port:
        return False
    connection = HTTPConnection(PREVIEW_HOST, port, timeout=1.5)
    try:
        connection.request("HEAD", "/")
        response = connection.getresponse()
        return response.status == 200 and response.getheader(PREVIEW_HEADER) == expected_id
    except (OSError, HTTPException):
        return False
    finally:
        connection.close()


def open_preview(url):
    try:
        opened = webbrowser.open(url)
    except (OSError, webbrowser.Error):
        opened = False
    if not opened:
        print("Open the printed URL in your browser.", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true", help="Print the URL only.")
    parser.add_argument("--port", type=int, default=PREVIEW_PORT, help="Local port (0 chooses a free port).")
    options = parser.parse_args()
    if not 0 <= options.port <= 65535:
        parser.error("--port must be between 0 and 65535")

    root = (Path(__file__).resolve().parent / "site").resolve()
    if not (root / "index.html").is_file():
        print("Missing site/index.html. Extract the entire review package.", file=sys.stderr)
        return 1

    identity = preview_identity(root)
    handler = partial(PreviewHandler, directory=str(root))
    try:
        server = PreviewServer((PREVIEW_HOST, options.port), handler)
    except OSError as error:
        if is_same_preview(options.port, identity):
            url = f"http://{PREVIEW_HOST}:{options.port}/"
            print(f"Dinaburga 1810 preview is already running at {url}", flush=True)
            if not options.no_browser:
                open_preview(url)
            return 0
        print(
            f"Could not start Dinaburga 1810 preview on port {options.port}. "
            f"Close the other local server and try again. ({error})",
            file=sys.stderr,
        )
        return 1

    with server:
        server.preview_id = identity
        url = f"http://{PREVIEW_HOST}:{server.server_port}/"
        print(f"Dinaburga 1810 preview at {url}", flush=True)
        print("Keep this window open. Close it or press Ctrl+C to stop.", flush=True)
        if not options.no_browser:
            open_preview(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
