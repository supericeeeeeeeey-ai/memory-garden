from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import time
import webbrowser

PORT = 4173
ROOT = Path(__file__).resolve().parent


def open_browser() -> None:
    time.sleep(0.8)
    webbrowser.open(f"http://127.0.0.1:{PORT}")


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    print(f"拾光花园正在打开：http://127.0.0.1:{PORT}")
    print("按 Ctrl+C 可以关掉花园。")
    threading.Thread(target=open_browser, daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n花园已合上。")
    finally:
        server.server_close()
