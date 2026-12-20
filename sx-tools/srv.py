import http.server,os
R='/vercel/srv';os.makedirs(R,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=R,**k)
    def do_PUT(s):
        p=os.path.join(R,os.path.basename(s.path));n=int(s.headers['Content-Length'])
        open(p,'wb').write(s.rfile.read(n));s.send_response(200);s.end_headers()
    def end_headers(s):
        s.send_header('Content-Type','text/plain; charset=utf-8') if s.path.endswith('.txt') else None
        super().end_headers()
http.server.ThreadingHTTPServer(('0.0.0.0',8080),H).serve_forever()
