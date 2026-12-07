import dns.resolver, smtplib, random, string

def mx_host(domain):
    try:
        recs = sorted(dns.resolver.resolve(domain, "MX"), key=lambda r: r.preference)
        return str(recs[0].exchange).rstrip(".")
    except Exception:
        return None

def rcpt_code(email, mx):
    try:
        s = smtplib.SMTP(mx, 25, timeout=10)
        s.helo("example.com"); s.mail("check@example.com")
        code, _ = s.rcpt(email); s.quit()
        return code
    except Exception:
        return None  # port 25 blocked or server refused

def find_email(domain, first, last):
    mx = mx_host(domain)
    if not mx:
        return {"status": "no_mx", "email": ""}
    junk = "".join(random.choices(string.ascii_lowercase, k=14)) + "@" + domain
    if rcpt_code(junk, mx) == 250:
        return {"status": "catch_all", "email": ""}      # cannot verify individual addresses
    first, last = first.lower(), last.lower()
    for local in [first, f"{first}.{last}", f"{first[0]}{last}", f"{first}{last[0]}", f"{first}_{last}"]:
        e = f"{local}@{domain}"
        c = rcpt_code(e, mx)
        if c == 250:
            return {"status": "verified", "email": e}
        if c is None:
            return {"status": "smtp_blocked", "email": ""}
    return {"status": "not_found", "email": ""}