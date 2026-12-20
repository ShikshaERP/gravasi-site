#!/usr/bin/env python3
"""Demo booking form for gravasi.com (replaces Netlify Forms).

Caddy sends POST /demo here (127.0.0.1:46040). Each booking is appended to
$STATE_DIRECTORY/demo.jsonl and, when /etc/gravasi-forms/smtp.env is set,
emailed to MAIL_TO (systemd EnvironmentFile) through the GoDaddy mailbox (SPF only allows GoDaddy).
Standard library only. Self-check: python3 forms.py --check
"""
import json, os, smtplib, ssl, sys, time
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

FIELDS = {  # name: (max length, required)
    'slot': (120, True), 'slot_visitor': (160, False), 'slot_text': (160, False),
    'name': (80, True), 'role': (40, True), 'school': (120, True), 'city': (80, True),
    'students': (40, True), 'email': (120, True), 'country': (60, False),
    'phone': (24, True), 'note': (500, False),
}
MAX_BODY = 8192
PER_HOUR = 5  # ponytail: in-memory per-IP limit, resets on restart; fine for one small form
hits = {}


def clean(body: str):
    """Return (booking, error). Honeypot filled → (None, None): accept quietly, store nothing."""
    q = {k: v[0].strip() for k, v in parse_qs(body, keep_blank_values=True).items()}
    if q.get('website'):
        return None, None
    if not q.get('slot') and q.get('slot_text'):
        q['slot'] = q['slot_text']  # no-JS form
    out = {}
    for k, (n, req) in FIELDS.items():
        v = ' '.join(q.get(k, '').split()) if k != 'note' else q.get(k, '')
        if len(v) > n:
            return None, f'{k} too long'
        if req and not v:
            return None, f'{k} missing'
        if v:
            out[k] = v
    if '@' not in out['email'] or '.' not in out['email'].split('@')[-1]:
        return None, 'email'
    if not 6 <= sum(c.isdigit() for c in out['phone']) <= 15:
        return None, 'phone'
    return out, None


def limited(ip: str) -> bool:
    now = time.time()
    hits[ip] = [t for t in hits.get(ip, []) if now - t < 3600] + [now]
    return len(hits[ip]) > PER_HOUR


def smtp_conf():
    # systemd reads /etc/gravasi-forms/smtp.env (root-only) into the environment
    return os.environ if os.environ.get('SMTP_PASS') else None


def mail(b: dict):
    c = smtp_conf()
    if not c:
        return 'not set'
    m = EmailMessage()
    m['From'] = f"Gravasi website <{c['SMTP_USER']}>"
    m['To'] = c.get('MAIL_TO', c['SMTP_USER'])
    m['Reply-To'] = b['email']
    m['Subject'] = f"Demo request: {b['school']}, {b['city']}"
    m.set_content('\n'.join(f'{k}: {v}' for k, v in b.items()))
    with smtplib.SMTP_SSL(c.get('SMTP_HOST', 'smtpout.secureserver.net'), int(c.get('SMTP_PORT', 465)),
                          context=ssl.create_default_context(), timeout=20) as s:
        s.login(c['SMTP_USER'], c['SMTP_PASS'])
        s.send_message(m)
    return 'sent'


class H(BaseHTTPRequestHandler):
    def reply(self, code, text):
        self.send_response(code)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.end_headers()
        self.wfile.write(text.encode())

    def do_POST(self):
        if self.path.split('?')[0].rstrip('/') != '/demo':
            return self.reply(404, 'not found')
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > MAX_BODY:
            return self.reply(413, 'too large')
        ip = (self.headers.get('X-Forwarded-For') or self.client_address[0]).split(',')[0].strip()
        if limited(ip):
            return self.reply(429, 'too many')
        b, err = clean(self.rfile.read(n).decode('utf-8', 'replace'))
        if err:
            return self.reply(400, err)
        if b is None:
            return self.reply(200, 'ok')
        b = {'at': time.strftime('%Y-%m-%d %H:%M:%S %Z'), **b}
        with open(os.path.join(os.environ.get('STATE_DIRECTORY', '.'), 'demo.jsonl'), 'a') as f:
            f.write(json.dumps(b, ensure_ascii=False) + '\n')
        try:
            status = mail(b)
        except Exception as e:  # booking is already saved; the owner can still read it
            status = f'failed: {type(e).__name__}'
        print(f"booking saved, email {status}", flush=True)
        self.reply(200, 'ok')

    def log_message(self, *a):  # no IPs or form data in the journal
        pass


def check():
    good = 'slot=Mon&name=A&role=Principal&school=S&city=Pune&students=Under+500&email=a%40b.in&phone=%2B91+9876543210'
    assert clean(good)[1] is None and clean(good)[0]['school'] == 'S'
    assert clean(good + '&website=x') == (None, None)
    assert clean(good.replace('a%40b.in', 'nope'))[1] == 'email'
    assert clean(good.replace('9876543210', '12'))[1] == 'phone'
    assert clean(good.replace('name=A', 'name=' + 'x' * 81))[1] == 'name too long'
    assert clean('slot_text=Mon+11am&' + good.replace('slot=Mon&', ''))[0]['slot'] == 'Mon 11am'
    print('ok')


if __name__ == '__main__':
    if '--check' in sys.argv:
        check()
    else:
        ThreadingHTTPServer(('127.0.0.1', 46040), H).serve_forever()
