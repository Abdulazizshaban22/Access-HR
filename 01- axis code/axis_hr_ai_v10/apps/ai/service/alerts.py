import os, json, smtplib, ssl, requests
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
SLACK_WEBHOOK_URL = os.getenv("SLACK_WEBHOOK_URL")
SMTP_HOST = os.getenv("SMTP_HOST"); SMTP_PORT = int(os.getenv("SMTP_PORT") or "587")
SMTP_USER = os.getenv("SMTP_USER"); SMTP_PASS = os.getenv("SMTP_PASS")
EMAIL_FROM = os.getenv("EMAIL_FROM"); EMAIL_TO = os.getenv("EMAIL_TO")
def send_slack(text: str):
    if not SLACK_WEBHOOK_URL: return False
    try:
        r = requests.post(SLACK_WEBHOOK_URL, json={"text": text}, timeout=8)
        return r.ok
    except Exception: return False
def send_email(subject: str, body: str):
    if not (SMTP_HOST and SMTP_USER and SMTP_PASS and EMAIL_FROM and EMAIL_TO): return False
    msg = MIMEMultipart(); msg["From"]=EMAIL_FROM; msg["To"]=EMAIL_TO; msg["Subject"]=subject
    msg.attach(MIMEText(body, "plain", "utf-8"))
    try:
        context = ssl.create_default_context()
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls(context=context); server.login(SMTP_USER, SMTP_PASS); server.send_message(msg)
        return True
    except Exception: return False
