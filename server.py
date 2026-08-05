"""
A-Z Hospital AI Voice Agent  —  Full-Stack Single Server v3.0
Flask serves BOTH the React frontend (from /dist) and all APIs.

Run locally:
  pip install flask flask-cors gunicorn
  npm run build          (builds frontend to /dist)
  python server.py       (serves everything on :5000)

Railway:
  Build: npm ci && npm run build && pip install -r requirements.txt
  Start: gunicorn server:app --bind 0.0.0.0:$PORT --workers 2 --timeout 120
"""
import os, json, sqlite3, uuid, re, logging
from datetime import datetime
from flask import Flask, request, jsonify, Response, send_from_directory
from flask_cors import CORS

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')
log = logging.getLogger(__name__)

# ── Path setup ───────────────────────────────────────────────────
BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DIST_DIR  = os.path.join(BASE_DIR, 'dist')
PORT      = int(os.getenv('PORT', 5000))
DB_PATH   = os.getenv('DB_PATH', os.path.join(os.path.expanduser('~'), 'hospital.db'))

app = Flask(__name__, static_folder=None)
CORS(app)

# ─────────────────────────────────────────────────────────────────
#  DATABASE
# ─────────────────────────────────────────────────────────────────
def get_db():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute('PRAGMA journal_mode=WAL')
    return con

def init_db():
    with get_db() as con:
        con.executescript("""
            CREATE TABLE IF NOT EXISTS appointments (
                id               TEXT PRIMARY KEY,
                patient_name     TEXT NOT NULL DEFAULT '',
                patient_phone    TEXT NOT NULL DEFAULT '',
                patient_email    TEXT DEFAULT '',
                department       TEXT NOT NULL DEFAULT '',
                doctor_name      TEXT DEFAULT '',
                appointment_date TEXT NOT NULL DEFAULT '',
                appointment_time TEXT NOT NULL DEFAULT '',
                reason           TEXT DEFAULT '',
                status           TEXT NOT NULL DEFAULT 'scheduled',
                created_at       TEXT NOT NULL DEFAULT (datetime('now'))
            );
            CREATE TABLE IF NOT EXISTS call_history (
                id             TEXT PRIMARY KEY,
                session_id     TEXT UNIQUE NOT NULL,
                caller_name    TEXT DEFAULT 'Unknown',
                caller_phone   TEXT DEFAULT '',
                language       TEXT DEFAULT 'en',
                channel        TEXT DEFAULT 'web',
                started_at     TEXT NOT NULL DEFAULT (datetime('now')),
                ended_at       TEXT,
                total_messages INTEGER DEFAULT 0,
                summary        TEXT DEFAULT ''
            );
            CREATE TABLE IF NOT EXISTS messages (
                id         TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                role       TEXT NOT NULL,
                content    TEXT NOT NULL,
                language   TEXT DEFAULT 'en',
                timestamp  TEXT NOT NULL DEFAULT (datetime('now'))
            );
            CREATE INDEX IF NOT EXISTS idx_appt_phone  ON appointments(patient_phone);
            CREATE INDEX IF NOT EXISTS idx_appt_status ON appointments(status);
            CREATE INDEX IF NOT EXISTS idx_msg_session ON messages(session_id);
        """)
    log.info(f'DB ready: {DB_PATH}')

def db_one(sql, params=()):
    with get_db() as con:
        row = con.execute(sql, params).fetchone()
        return dict(row) if row else None

def db_all(sql, params=()):
    with get_db() as con:
        return [dict(r) for r in con.execute(sql, params).fetchall()]

def db_run(sql, params=()):
    with get_db() as con:
        con.execute(sql, params)

def ensure_session(sid, lang='en', channel='web'):
    if not db_one('SELECT id FROM call_history WHERE session_id=?', (sid,)):
        db_run('INSERT INTO call_history(id,session_id,language,channel) VALUES(?,?,?,?)',
               (str(uuid.uuid4()), sid, lang, channel))

def log_msg(sid, role, content, lang='en'):
    db_run('INSERT INTO messages(id,session_id,role,content,language) VALUES(?,?,?,?,?)',
           (str(uuid.uuid4()), sid, role, content, lang))
    db_run('UPDATE call_history SET total_messages=total_messages+1 WHERE session_id=?', (sid,))

def book_appointment(d):
    aid = str(uuid.uuid4())
    db_run(
        'INSERT INTO appointments(id,patient_name,patient_phone,patient_email,department,'
        'doctor_name,appointment_date,appointment_time,reason) VALUES(?,?,?,?,?,?,?,?,?)',
        (aid, d.get('patient_name',''), d.get('patient_phone',''), d.get('patient_email',''),
         d.get('department',''), d.get('doctor_name',''),
         d.get('appointment_date',''), d.get('appointment_time',''), d.get('reason',''))
    )
    return db_one('SELECT * FROM appointments WHERE id=?', (aid,))

def get_appts_by_phone(phone):
    return db_all(
        "SELECT * FROM appointments WHERE patient_phone=? AND status='scheduled' "
        "ORDER BY appointment_date, appointment_time", (phone,))

def cancel_appt(ref):
    rows = db_all("SELECT * FROM appointments WHERE UPPER(id) LIKE ? AND status='scheduled'",
                  (ref.upper()+'%',))
    if rows:
        db_run("UPDATE appointments SET status='cancelled' WHERE id=?", (rows[0]['id'],))
        rows[0]['status'] = 'cancelled'
        return rows[0]
    return None

def get_stats():
    return dict(
        total     = db_one('SELECT COUNT(*) n FROM appointments')['n'],
        scheduled = db_one("SELECT COUNT(*) n FROM appointments WHERE status='scheduled'")['n'],
        cancelled = db_one("SELECT COUNT(*) n FROM appointments WHERE status='cancelled'")['n'],
        sessions  = db_one('SELECT COUNT(*) n FROM call_history')['n'],
        messages  = db_one('SELECT COUNT(*) n FROM messages')['n'],
        en        = db_one("SELECT COUNT(*) n FROM call_history WHERE language='en'")['n'],
        hi        = db_one("SELECT COUNT(*) n FROM call_history WHERE language='hi'")['n'],
        kn        = db_one("SELECT COUNT(*) n FROM call_history WHERE language='kn'")['n'],
        depts     = db_all('SELECT department, COUNT(*) cnt FROM appointments '
                           'GROUP BY department ORDER BY cnt DESC'),
    )

# ─────────────────────────────────────────────────────────────────
#  AI CONVERSATION ENGINE
# ─────────────────────────────────────────────────────────────────
STR = {
    'greeting': {
        'en': 'Welcome to City General Hospital! I can help you book appointments, check existing ones, or answer questions. How can I help you today?',
        'hi': 'सिटी जनरल अस्पताल में आपका स्वागत है! मैं अपॉइंटमेंट बुक करने और चेक करने में मदद करूंगा। आज कैसे मदद करूं?',
        'kn': 'ಸಿಟಿ ಜನರಲ್ ಆಸ್ಪತ್ರೆಗೆ ಸ್ವಾಗತ! ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.',
    },
    'ask_name': {
        'en': 'I can help book an appointment! What is your full name?',
        'hi': 'अपॉइंटमेंट बुक करने में मदद करूंगा! आपका पूरा नाम क्या है?',
        'kn': 'ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಬುಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ! ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ಏನು?',
    },
    'ask_phone': {
        'en': 'Nice to meet you, {name}! What is your phone number?',
        'hi': 'आपसे मिलकर खुशी हुई, {name}! आपका फोन नंबर क्या है?',
        'kn': '{name}, ನಿಮ್ಮ ಫೋನ್ ನಂಬರ್ ಏನು?',
    },
    'ask_dept': {
        'en': 'Which department do you need? Cardiology, Neurology, Orthopedics, Pediatrics, Oncology, Dermatology, Surgery, Internal Medicine, OB/GYN, ENT, or Psychiatry.',
        'hi': 'कौन से विभाग में जाना है? हृदय रोग, तंत्रिका विज्ञान, हड्डी रोग, बाल रोग, कैंसर, त्वचा रोग, शल्य चिकित्सा, ENT।',
        'kn': 'ಯಾವ ವಿಭಾಗ ಬೇಕು? ಹೃದ್ರೋಗ, ನರವಿಜ್ಞಾನ, ಮೂಳೆ ರೋಗ, ಮಕ್ಕಳ ತಜ್ಞ, ಚರ್ಮರೋಗ, ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ, ENT.',
    },
    'ask_date': {
        'en': 'What date would you like? You can say tomorrow, next Friday, or a date like 3 May.',
        'hi': 'कौन सी तारीख चाहते हैं? कल, अगले शुक्रवार, या 3 मई जैसी तारीख कहें।',
        'kn': 'ಯಾವ ದಿನಾಂಕ ಬೇಕು? ನಾಳೆ, ಮುಂದಿನ ಶುಕ್ರವಾರ, ಅಥವಾ 3 ಮೇ ಎಂದು ಹೇಳಿ.',
    },
    'ask_time': {
        'en': 'What time works for you? Available: 9:00, 9:30, 10:00, 10:30, 11:00, 14:00, 14:30, or 15:00.',
        'hi': 'कौन सा समय चाहते हैं? उपलब्ध: 9:00, 9:30, 10:00, 10:30, 11:00, 14:00, 14:30, 15:00।',
        'kn': 'ಯಾವ ಸಮಯ ಬೇಕು? ಲಭ್ಯ: 9:00, 9:30, 10:00, 10:30, 11:00, 14:00, 14:30, 15:00.',
    },
    'confirm': {
        'en': 'Please confirm: {name}, phone {phone}, {dept}, on {date} at {time}. Say YES to confirm or NO to cancel.',
        'hi': 'कृपया पुष्टि करें: {name}, फोन {phone}, {dept}, {date} को {time}। YES कहें पुष्टि के लिए।',
        'kn': 'ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ: {name}, ಫೋನ್ {phone}, {dept}, {date} ರಂದು {time}. YES ಹೇಳಿ.',
    },
    'booked': {
        'en': 'Appointment confirmed! Your reference is {ref}. {dept} on {date} at {time}. Please save this reference number.',
        'hi': 'अपॉइंटमेंट पुष्टि! आपका संदर्भ है {ref}। {dept}, {date} को {time}।',
        'kn': 'ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ದೃಢೀಕರಿಸಿದೆ! ರೆಫರೆನ್ಸ್: {ref}. {dept}, {date} ರಂದು {time}.',
    },
    'booking_cancelled': {
        'en': 'Booking cancelled. How else can I help you?',
        'hi': 'बुकिंग रद्द। और कैसे मदद करूं?',
        'kn': 'ಬುಕಿಂಗ್ ರದ್ದು. ಇನ್ನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    },
    'ask_check_phone': {
        'en': 'Please tell me your phone number and I will look up your appointments.',
        'hi': 'अपना फोन नंबर बताएं।',
        'kn': 'ನಿಮ್ಮ ಫೋನ್ ನಂಬರ್ ಹೇಳಿ.',
    },
    'ask_cancel_ref': {
        'en': 'Please provide your booking reference number.',
        'hi': 'बुकिंग संदर्भ नंबर बताएं।',
        'kn': 'ಬುಕಿಂಗ್ ರೆಫರೆನ್ಸ್ ನಂಬರ್ ನೀಡಿ.',
    },
    'cancel_ok': {
        'en': 'Appointment {ref} cancelled successfully. Anything else I can help with?',
        'hi': 'अपॉइंटमेंट {ref} सफलतापूर्वक रद्द। और मदद?',
        'kn': 'ಅಪಾಯಿಂಟ್ಮೆಂಟ್ {ref} ಯಶಸ್ವಿಯಾಗಿ ರದ್ದು.',
    },
    'cancel_fail': {
        'en': 'No active appointment found with reference {ref}. Please check your reference number.',
        'hi': 'संदर्भ {ref} की अपॉइंटमेंट नहीं मिली।',
        'kn': 'ರೆಫರೆನ್ಸ್ {ref} ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಕಂಡುಬಂದಿಲ್ಲ.',
    },
    'no_appts': {
        'en': 'No active appointments found for {phone}. Would you like to book one?',
        'hi': '{phone} के लिए कोई अपॉइंटमेंट नहीं मिली। बुक करना चाहते हैं?',
        'kn': '{phone} ಗೆ ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಕಂಡುಬಂದಿಲ್ಲ.',
    },
    'emergency': {
        'en': 'Medical emergency! Call 9 1 1 immediately or go to our Emergency Room on the ground floor. Do NOT drive yourself.',
        'hi': 'चिकित्सा आपातकाल! तुरंत 911 पर कॉल करें।',
        'kn': 'ವೈದ್ಯಕೀಯ ತುರ್ತು! ತಕ್ಷಣ 911 ಗೆ ಕರೆ ಮಾಡಿ.',
    },
    'hours': {
        'en': 'Outpatient: Monday to Friday, 8 AM to 6 PM. Emergency: open 24 hours, 7 days.',
        'hi': 'बाह्य रोगी: सोम–शुक्र, 8AM–6PM। आपातकाल: 24/7।',
        'kn': 'ಹೊರರೋಗಿ: ಸೋಮ–ಶುಕ್ರ 8AM–6PM. ತುರ್ತು: 24/7.',
    },
    'location': {
        'en': '123 Health Avenue, Medical District, near Central Metro. Free parking in Lots A, B and C.',
        'hi': '123 हेल्थ एवेन्यू, मेडिकल डिस्ट्रिक्ट। सेंट्रल मेट्रो के पास।',
        'kn': '123 ಹೆಲ್ತ್ ಅವೆನ್ಯೂ, ಮೆಡಿಕಲ್ ಡಿಸ್ಟ್ರಿಕ್ಟ್.',
    },
    'invalid_date': {
        'en': 'I did not catch the date. Please say tomorrow, 3 May, or next Monday.',
        'hi': 'तारीख समझ नहीं आई। कल, 3 मई, या अगले सोमवार कहें।',
        'kn': 'ದಿನಾಂಕ ಅರ್ಥವಾಗಲಿಲ್ಲ. ನಾಳೆ, 3 ಮೇ, ಅಥವಾ ಮುಂದಿನ ಸೋಮವಾರ ಹೇಳಿ.',
    },
    'invalid_time': {
        'en': 'I did not catch the time. Please say 10 AM, 2:30 PM, or morning.',
        'hi': 'समय समझ नहीं आया। 10 बजे, दोपहर 2:30, या सुबह कहें।',
        'kn': 'ಸಮಯ ಅರ್ಥವಾಗಲಿಲ್ಲ. 10 AM, 2:30 PM, ಅಥವಾ ಬೆಳಿಗ್ಗೆ ಹೇಳಿ.',
    },
    'default': {
        'en': 'I can help you book, check, or cancel appointments, answer hospital questions, or handle emergencies. What would you like?',
        'hi': 'मैं अपॉइंटमेंट बुक, चेक, रद्द करने और अस्पताल की जानकारी देने में मदद करूं।',
        'kn': 'ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಬುಕ್, ಪರಿಶೀಲಿಸಿ, ರದ್ದು ಮಾಡಲು ಅಥವಾ ಆಸ್ಪತ್ರೆ ಮಾಹಿತಿಗಾಗಿ ಸಹಾಯ.',
    },
}

def s(key, lang, **kw):
    text = STR.get(key, {}).get(lang) or STR.get(key, {}).get('en', key)
    for k, v in kw.items():
        text = text.replace('{' + k + '}', str(v))
    return text

# Natural language parsers
MONTHS_MAP = {
    'jan':1,'feb':2,'mar':3,'apr':4,'may':5,'jun':6,
    'jul':7,'aug':8,'sep':9,'oct':10,'nov':11,'dec':12,
    'january':1,'february':2,'march':3,'april':4,'june':6,'july':7,
    'august':8,'september':9,'october':10,'november':11,'december':12,
}

def parse_date(text):
    t = text.lower()
    now = datetime.today()
    if any(w in t for w in ['tomorrow','कल','ನಾಳೆ']):
        from datetime import timedelta
        return (now + timedelta(days=1)).strftime('%Y-%m-%d')
    if any(w in t for w in ['today','आज','ಇಂದು']):
        return now.strftime('%Y-%m-%d')
    days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
    for di, dn in enumerate(days):
        if dn in t:
            diff = (di - now.weekday() - 1) % 7 + 1
            from datetime import timedelta
            return (now + timedelta(days=diff)).strftime('%Y-%m-%d')
    iso = re.search(r'\d{4}[-/]\d{1,2}[-/]\d{1,2}', text)
    if iso:
        return iso.group().replace('/', '-')
    for mn, mv in MONTHS_MAP.items():
        pat = rf'(\d{{1,2}})\s*(?:st|nd|rd|th)?\s+{mn}|{mn}\s+(\d{{1,2}})(?:st|nd|rd|th)?'
        m = re.search(pat, t)
        if m:
            day = int(m.group(1) or m.group(2))
            yr = now.year
            try:
                from datetime import date as dt_date
                d = datetime(yr, mv, day)
                if d.date() < now.date():
                    d = datetime(yr + 1, mv, day)
                return d.strftime('%Y-%m-%d')
            except ValueError:
                pass
    return None

def parse_time(text):
    t = text.lower()
    hm = re.search(r'\b(\d{1,2}):(\d{2})\b', text)
    if hm:
        return f"{hm.group(1).zfill(2)}:{hm.group(2)}"
    ampm = re.search(r'\b(\d{1,2})\s*(am|pm)\b', t)
    if ampm:
        h = int(ampm.group(1))
        if ampm.group(2) == 'pm' and h < 12: h += 12
        if ampm.group(2) == 'am' and h == 12: h = 0
        return f"{h:02d}:00"
    words = {'morning':'09:00','afternoon':'14:00','evening':'16:00',
             'night':'18:00','सुबह':'09:00','दोपहर':'14:00','शाम':'16:00',
             'ಬೆಳಿಗ್ಗೆ':'09:00','ಮಧ್ಯಾಹ್ನ':'14:00'}
    for w, v in words.items():
        if w in t: return v
    return None

def parse_phone(text):
    c = re.sub(r'[^\d+]', '', text)
    return c if len(c) >= 7 else None

DEPTS = ['Cardiology','Neurology','Orthopedics','Pediatrics','Oncology',
         'Dermatology','Surgery','Internal Medicine','OB/GYN','ENT','Psychiatry']

def detect_dept(text):
    tl = text.lower()
    return next((d for d in DEPTS if d.lower() in tl), text.strip().title())

def is_yes(text):
    return bool(re.search(r'\b(yes|ok|confirm|sure|yeah|yep|correct|हाँ|हां|ठीक|ಹೌದು|ಸರಿ)\b', text, re.I))

def is_no(text):
    return bool(re.search(r"\b(no|nope|cancel|don't|dont|नहीं|ಬೇಡ)\b", text, re.I))

# In-memory conversation context
_CTX = {}

def get_ctx(sid):
    if sid not in _CTX:
        _CTX[sid] = {'stage': None, 'data': {}, 'lang': 'en'}
    return _CTX[sid]

def run_conversation(text, sid):
    ctx   = get_ctx(sid)
    lang  = ctx['lang']
    ml    = text.lower().strip()
    stage = ctx.get('stage')

    # ── Active stage machine ──────────────────────────────────────
    if stage == 'name':
        ctx['data']['patient_name'] = text.strip()
        ctx['stage'] = 'phone'
        return s('ask_phone', lang, name=text.strip()), None

    if stage == 'phone':
        ph = parse_phone(text) or text.strip()
        if len(re.sub(r'\D', '', ph)) < 7:
            return s('ask_phone', lang, name=ctx['data'].get('patient_name','')), None
        ctx['data']['patient_phone'] = ph
        ctx['stage'] = 'dept'
        return s('ask_dept', lang), None

    if stage == 'dept':
        ctx['data']['department'] = detect_dept(text)
        ctx['stage'] = 'date'
        return s('ask_date', lang), None

    if stage == 'date':
        dt = parse_date(text)
        if not dt:
            return s('invalid_date', lang), None
        ctx['data']['appointment_date'] = dt
        ctx['stage'] = 'time'
        return s('ask_time', lang), None

    if stage == 'time':
        tm = parse_time(text)
        if not tm:
            return s('invalid_time', lang), None
        ctx['data']['appointment_time'] = tm
        ctx['stage'] = 'confirm'
        d = ctx['data']
        return s('confirm', lang,
                 name=d.get('patient_name',''), phone=d.get('patient_phone',''),
                 dept=d.get('department',''), date=d.get('appointment_date',''),
                 time=tm), None

    if stage == 'confirm':
        if is_yes(text):
            appt = book_appointment(ctx['data'])
            ctx['stage'] = None; ctx['data'] = {}
            ref = appt['id'][:8].upper()
            return s('booked', lang, ref=ref, dept=appt['department'],
                     date=appt['appointment_date'], time=appt['appointment_time']), appt
        if is_no(text):
            ctx['stage'] = None; ctx['data'] = {}
            return s('booking_cancelled', lang), None
        return s('confirm', lang,
                 name=ctx['data'].get('patient_name',''), phone=ctx['data'].get('patient_phone',''),
                 dept=ctx['data'].get('department',''), date=ctx['data'].get('appointment_date',''),
                 time=ctx['data'].get('appointment_time','')), None

    if stage == 'check_phone':
        ph = parse_phone(text) or text.strip()
        ctx['stage'] = None
        appts = get_appts_by_phone(ph)
        if not appts:
            return s('no_appts', lang, phone=ph), None
        lines = [f"Ref {a['id'][:8].upper()} — {a['department']} on {a['appointment_date']} at {a['appointment_time']}"
                 for a in appts[:3]]
        hdr = {'en': f"Found {len(appts)} appointment(s):",
               'hi': f"{len(appts)} अपॉइंटमेंट मिली:",
               'kn': f"{len(appts)} ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಕಂಡುಬಂದಿದೆ:"}.get(lang, '')
        return hdr + '\n' + '\n'.join(lines), None

    if stage == 'cancel_ref':
        ref = text.strip().upper()
        ctx['stage'] = None
        result = cancel_appt(ref)
        if result:
            return s('cancel_ok', lang, ref=result['id'][:8].upper()), None
        return s('cancel_fail', lang, ref=ref), None

    # ── Intent detection ──────────────────────────────────────────
    EMG = ['emergency','chest pain','heart attack','cant breathe','bleeding',
           'unconscious','dying','आपातकाल','ತುರ್ತು']
    if any(w in ml for w in EMG):
        return s('emergency', lang), None

    BOOK = ['book','schedule','new appointment','reserve','बुक','अपॉइंटमेंट','ಬುಕ್','ಅಪಾಯಿಂಟ್']
    if any(w in ml for w in BOOK):
        ctx['stage'] = 'name'; ctx['data'] = {}
        return s('ask_name', lang), None

    CHECK = ['check','my appointment','existing','upcoming','मेरी','ನನ್ನ']
    if any(w in ml for w in CHECK):
        ctx['stage'] = 'check_phone'
        return s('ask_check_phone', lang), None

    CANCEL = ['cancel','cancellation','रद्द','ರದ್ದು']
    if any(w in ml for w in CANCEL):
        ctx['stage'] = 'cancel_ref'
        return s('ask_cancel_ref', lang), None

    HOURS = ['hours','timing','open','close','when','समय','ಸಮಯ']
    if any(w in ml for w in HOURS):
        return s('hours', lang), None

    LOC = ['location','address','where','directions','पता','ವಿಳಾಸ']
    if any(w in ml for w in LOC):
        return s('location', lang), None

    if not text.strip():
        return s('greeting', lang), None

    return s('default', lang), None

# ─────────────────────────────────────────────────────────────────
#  SERVE FRONTEND (React build from /dist)
# ─────────────────────────────────────────────────────────────────
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    # API routes handled separately — this catches only frontend routes
    if path.startswith('api/') or path.startswith('twilio/') or path == 'health':
        return jsonify(error='not found'), 404

    dist = DIST_DIR
    if path and os.path.exists(os.path.join(dist, path)):
        return send_from_directory(dist, path)
    # For all React routes (SPA), return index.html
    index = os.path.join(dist, 'index.html')
    if os.path.exists(index):
        return send_from_directory(dist, 'index.html')
    # Frontend not built yet
    return jsonify(
        status='backend running',
        message='Frontend not built. Run: npm run build',
        version='3.0',
        endpoints=['/health', '/api/chat', '/api/appointments', '/api/stats']
    ), 200

# ─────────────────────────────────────────────────────────────────
#  API ROUTES
# ─────────────────────────────────────────────────────────────────
@app.route('/health')
def health():
    frontend_built = os.path.exists(os.path.join(DIST_DIR, 'index.html'))
    return jsonify(status='ok', version='3.0', frontend=frontend_built)

@app.route('/api/chat', methods=['POST'])
def chat():
    body = request.get_json(silent=True) or {}
    msg  = (body.get('message') or '').strip()
    lang = body.get('language', 'en')
    sid  = body.get('session_id') or str(uuid.uuid4())

    ensure_session(sid, lang)
    ctx = get_ctx(sid)
    ctx['lang'] = lang
    log_msg(sid, 'user', msg, lang)

    reply, appt = run_conversation(msg, sid)
    log_msg(sid, 'bot', reply, lang)

    return jsonify(reply=reply, action='booked' if appt else 'none',
                   session_id=sid, appointment=appt)

@app.route('/api/appointments', methods=['GET'])
def list_appointments():
    limit  = int(request.args.get('limit', 50))
    status = request.args.get('status')
    sql    = 'SELECT * FROM appointments'
    params = []
    if status:
        sql += ' WHERE status=?'; params.append(status)
    sql += ' ORDER BY appointment_date DESC LIMIT ?'; params.append(limit)
    return jsonify(db_all(sql, params))

@app.route('/api/stats')
def stats():
    return jsonify(get_stats())

@app.route('/api/patient-summary')
def patient_summary():
    phone = request.args.get('phone', '')
    appts = db_all('SELECT * FROM appointments WHERE patient_phone=? ORDER BY appointment_date DESC', (phone,))
    if not appts:
        return jsonify(found=False, summary='No history found.', history=None)
    depts = list(dict.fromkeys(a['department'] for a in appts))
    total = len(appts)
    sched = sum(1 for a in appts if a['status'] == 'scheduled')
    canc  = sum(1 for a in appts if a['status'] == 'cancelled')
    lines = [
        f"PATIENT BRIEFING — {appts[0]['patient_name']}",
        f"{'─'*38}",
        f"Phone       : {phone}",
        f"Total visits: {total}  (Active: {sched} | Cancelled: {canc})",
        f"Departments : {', '.join(depts)}",
        '', f"Most recent : {appts[0]['appointment_date']} — {appts[0]['department']} ({appts[0]['status']})",
        '', 'VISIT HISTORY (last 5):',
    ] + [f"  • {a['appointment_date']} — {a['department']} [{a['status']}]" for a in appts[:5]]
    return jsonify(found=True, name=appts[0]['patient_name'],
                   summary='\n'.join(lines),
                   history=dict(phone=phone, total=total, scheduled=sched,
                                cancelled=canc, departments=depts))

@app.route('/api/call-history')
def call_history():
    limit = int(request.args.get('limit', 100))
    rows  = db_all(
        'SELECT ch.*, COUNT(m.id) msg_count FROM call_history ch '
        'LEFT JOIN messages m ON ch.session_id=m.session_id '
        'GROUP BY ch.session_id ORDER BY ch.started_at DESC LIMIT ?', (limit,))
    return jsonify(rows)

# ─────────────────────────────────────────────────────────────────
#  TWILIO WEBHOOKS
# ─────────────────────────────────────────────────────────────────
def xml_response(content):
    return Response(content, mimetype='text/xml; charset=utf-8')

def build_gather(say_text, action='/twilio/process', lang_code='en-IN'):
    clean = re.sub(r'[<>&"\']', ' ', say_text)[:500]
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" action="{action}" method="POST"
          speechTimeout="auto" timeout="5" language="{lang_code}">
    <Say voice="Polly.Aditi">{clean}</Say>
  </Gather>
  <Say voice="Polly.Aditi">I did not hear you. Goodbye.</Say>
</Response>"""

TWILIO_LANGS = {'en': 'en-IN', 'hi': 'hi-IN', 'kn': 'kn-IN'}

@app.route('/twilio/voice', methods=['GET', 'POST'])
def twilio_voice():
    greet = STR['greeting']['en']
    return xml_response(build_gather(greet))

@app.route('/twilio/process', methods=['POST'])
def twilio_process():
    speech   = request.form.get('SpeechResult', '') or ''
    caller   = request.form.get('From', '')
    call_sid = request.form.get('CallSid') or str(uuid.uuid4())

    ensure_session(call_sid, 'en', 'twilio')
    ctx = get_ctx(call_sid)
    ctx['lang'] = 'en'
    if caller:
        db_run('UPDATE call_history SET caller_phone=? WHERE session_id=?', (caller, call_sid))
    if speech:
        log_msg(call_sid, 'user', speech, 'en')

    reply, appt = run_conversation(speech or '', call_sid)
    log_msg(call_sid, 'bot', reply, 'en')

    suffix = ' Is there anything else I can help with?' if appt else ''
    return xml_response(build_gather(reply + suffix))

@app.route('/twilio/sms', methods=['POST'])
def twilio_sms():
    body    = request.form.get('Body', '').strip()
    caller  = request.form.get('From', '')
    sms_sid = request.form.get('SmsSid') or str(uuid.uuid4())

    ensure_session(sms_sid, 'en', 'sms')
    ctx = get_ctx(sms_sid); ctx['lang'] = 'en'
    if caller:
        db_run('UPDATE call_history SET caller_phone=? WHERE session_id=?', (caller, sms_sid))
    log_msg(sms_sid, 'user', body, 'en')
    reply, _ = run_conversation(body, sms_sid)
    log_msg(sms_sid, 'bot', reply, 'en')

    clean = re.sub(r'[^\w\s.,!?\-]', '', reply)[:160]
    return xml_response(f'<?xml version="1.0"?><Response><Message>{clean}</Message></Response>')

# ─────────────────────────────────────────────────────────────────
#  STARTUP
# ─────────────────────────────────────────────────────────────────
init_db()
log.info(f'A-Z Hospital AI v3.0 — port {PORT}')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=PORT, debug=False)
