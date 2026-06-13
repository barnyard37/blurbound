# BLURBOUND game server - serves this folder with caching disabled,
# so code/art changes always show up on the next page reload.
import os
import socket
import sys
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

GAME_DIR = os.path.dirname(os.path.abspath(__file__))
PORT = 8321

class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *args):
        pass  # keep the console window quiet

def already_running():
    # If something is already serving on PORT, reuse it instead of
    # stacking another server (each shortcut click used to leave one behind).
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(0.3)
    try:
        return s.connect_ex(('127.0.0.1', PORT)) == 0
    finally:
        s.close()

if __name__ == '__main__':
    if already_running():
        print(f'BLURBOUND is already running at http://localhost:{PORT} - reusing it.')
        sys.exit(0)
    handler = partial(NoCacheHandler, directory=GAME_DIR)
    print(f'BLURBOUND serving {GAME_DIR} at http://localhost:{PORT}')
    print('Close this window to stop the game.')
    try:
        ThreadingHTTPServer(('', PORT), handler).serve_forever()
    except OSError:
        print(f'Port {PORT} is busy - the game is probably already open.')
