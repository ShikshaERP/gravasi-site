// Demo booking: next 8 working days (Mon-Sat), times held in India time and shown in the visitor's own time.
// The form posts to /demo (server/forms.py on our server); the owner confirms each request by email.
(() => {
const SLOTS = [11, 13, 15, 17, 19, 21]; // hours, India time; a visitor sees only those between 7 am and 8:59 pm on their own clock
const CC = 'AC247 AD376 AE971 AF93 AG1 AI1 AL355 AM374 AO244 AR54 AS1 AT43 AU61 AW297 AX358 AZ994 BA387 BB1 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BL590 BM1 BN673 BO591 BQ599 BR55 BS1 BT975 BW267 BY375 BZ501 CA1 CC61 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CX61 CY357 CZ420 DE49 DJ253 DK45 DM1 DO1 DZ213 EC593 EE372 EG20 EH212 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GD1 GE995 GF594 GG44 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GU1 GW245 GY592 HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IM44 IN91 IO246 IQ964 IR98 IS354 IT39 JE44 JM1 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1 KP850 KR82 KW965 KY1 KZ7 LA856 LB961 LC1 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MF590 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1 MQ596 MR222 MS1 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 NA264 NC687 NE227 NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PR1 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SJ47 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1 SY963 SZ268 TA290 TC1 TD235 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90 TT1 TV688 TW886 TZ255 UA380 UG256 US1 UY598 UZ998 VA39 VC1 VE58 VG1 VI1 VN84 VU678 WF681 WS685 XK383 YE967 YT262 ZA27 ZM260 ZW263';
const form = document.querySelector('.demo-form'), $ = s => document.querySelector(s), err = $('#err');
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
const IST = 330 * 60000, DAY = 864e5;
const show = (d, o, tz = zone) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...o }).format(d);
const dayText = (d, tz) => show(d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }, tz);
const timeText = (d, tz) => show(d, { hour: 'numeric', minute: '2-digit', hour12: true }, tz);

// Every slot from tomorrow (India), no Sundays; grouped by the visitor's own calendar day.
const days = new Map(), start = Math.floor((Date.now() + IST) / DAY) * DAY - IST;
for (let i = 1, n = 0; n < 8; i++) {
  const base = start + i * DAY;
  if (new Date(base + IST).getUTCDay() === 0) continue;
  n++;
  for (const h of SLOTS) { const d = new Date(base + h * 36e5), k = dayText(d), own = +show(d, { hour: 'numeric', hourCycle: 'h23' }); if (own >= 7 && own < 21) days.set(k, [...(days.get(k) || []), d]); }
}
let slot = null;
const radio = (box, name, value, text, on) => {
  const l = document.createElement('label'); l.className = 'chip';
  const i = Object.assign(document.createElement('input'), { type: 'radio', name, value });
  const s = document.createElement('span'); s.textContent = text;
  i.addEventListener('change', on); l.append(i, s); box.append(l); return i;
};
const times = k => { slot = null; $('#times').replaceChildren(); days.get(k).forEach(d => radio($('#times'), 'pick-time', d.toISOString(), timeText(d), () => { slot = d; err.hidden = true; })); };
[...days.keys()].forEach((k, i) => { const r = radio($('#days'), 'pick-day', k, k.replace(/ \d{4}$/, ''), () => times(k)); if (!i) { r.checked = true; times(k); } });
$('#zone').textContent = zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta' ? '(India time)' : `(your time, ${zone.replace(/_/g, ' ')})`;

// Country flag + dial code
const names = new Intl.DisplayNames(['en'], { type: 'region' }), sel = $('#country');
const flag = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt()));
sel.replaceChildren(...CC.split(' ').map(x => [x, x.slice(0, 2), x.slice(2), names.of(x.slice(0, 2))]).sort((a, b) => a[3].localeCompare(b[3]))
  .map(([v, c, d, n]) => new Option(`${flag(c)} ${n} +${d}`, v)));
const dial = () => { $('#dial').textContent = `${flag(sel.value.slice(0, 2))} +${sel.value.slice(2)}`; };
sel.value = 'IN91'; dial(); sel.addEventListener('change', dial);

const fail = (msg, el) => { err.textContent = msg; err.hidden = false; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } };
form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); err.hidden = true; });
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!slot) return fail('Pick a time for the demo.', $('#times input'));
  for (const el of form.querySelectorAll('[required]')) {
    if (!el.value.trim()) return fail(`Fill in: ${el.id === 'phone' ? 'Mobile number' : el.closest('label').firstChild.textContent}.`, el);
    if (el.type === 'email' && !el.checkValidity()) return fail('Check the email address.', el);
  }
  const phone = $('#phone'), digits = phone.value.replace(/\D/g, '').replace(/^0+/, ''), code = sel.value.slice(2);
  if (sel.value === 'IN91' ? !/^[6-9]\d{9}$/.test(digits) : digits.length < 6 || digits.length + code.length > 15) return fail('Check the mobile number.', phone);
  form.slot.value = `${dayText(slot, 'Asia/Kolkata')}, ${timeText(slot, 'Asia/Kolkata')} India time`;
  form.slot_visitor.value = `${dayText(slot)}, ${timeText(slot)} (${zone})`;
  const body = new URLSearchParams(new FormData(form));
  body.delete('pick-day'); body.delete('pick-time'); body.set('country', names.of(sel.value.slice(0, 2))); body.set('phone', `+${code} ${digits}`);
  const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending';
  try {
    const r = await fetch('/demo', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    if (!r.ok) throw new Error(r.status);
    $('#done-text').textContent = `You asked for ${dayText(slot)}, ${timeText(slot)}. We will confirm it and send the video link to ${form.email.value.trim()}.`;
    form.hidden = true; $('#done').hidden = false; $('#done').focus();
  } catch {
    btn.disabled = false; btn.textContent = 'Book my demo';
    fail('This did not send. Try again, or email rajan.bohra@gravasi.com.');
  }
});
})();
