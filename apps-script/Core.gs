/** Pure validation, ticket and PNG helpers. No personal data in source. */
var HEADERS = ['Guest ID','Group ID','Guest Name','Contact Name','Contact Email','Approval Status','Release Status','Table','Seat','Email Status','Email Sent At','Check-in Status','Check-in Time','Notes'];
function fail_(message) { throw new Error(message); }
function text_(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 200); }
function safeCell_(v) { var s = String(v); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; }
function html_(s) { return String(s).replace(/[&<>"']/g, function(c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function normalizeRegistration_(p) {
  if (!p || p.website) fail_('Unable to accept this registration.');
  var name = text_(p.contactName,120), email = text_(p.email,254).toLowerCase();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail_('Please enter a contact name and valid email.');
  if (p.consent !== true) fail_('Please accept the event registration notice.');
  if (!Array.isArray(p.guests) || !p.guests.length || p.guests.length > 10) fail_('Register between 1 and 10 guests at a time.');
  var guests = p.guests.map(function(g) { var n = text_(g,120); if (!n) fail_('Enter a name for every guest.'); return n; });
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(p.requestId || '')) fail_('Please refresh and try again.');
  return {contactName:name,email:email,guests:guests,requestId:p.requestId};
}
function eligible_(r) { return r[5] === 'Approved' && r[6] === 'Submitted' && (r[9] === 'Not sent' || r[9] === ''); }
function validGuestId_(s) { return /^FCR-[a-f0-9]{32}$/.test(s); }
function equal_(a,b) { if (typeof a !== 'string' || typeof b !== 'string') return false; var x=a.length ^ b.length; for(var i=0;i<Math.max(a.length,b.length);i++) x |= (a.charCodeAt(i)||0) ^ (b.charCodeAt(i)||0); return x === 0; }
function ticket_(id,secret) { return 'FCR27:' + id + ':' + Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(id,secret)).replace(/=+$/,''); }
function verifyTicket_(value,secret) { var parts=String(value).split(':'); if(parts.length!==3 || parts[0]!=='FCR27' || !validGuestId_(parts[1]) || !equal_(value,ticket_(parts[1],secret))) fail_('Invalid entry QR code.'); return parts[1]; }
/** Minimal true PNG encoder: RGB, zlib stored blocks, CRC32 and Adler32. */
function qrPngBytes_(payload) {
  var qr=qrcode(0,'M'); qr.addData(payload); qr.make();
  var scale=5, quiet=4, count=qr.getModuleCount(), size=(count+quiet*2)*scale, raw=[];
  for(var y=0;y<size;y++) { raw.push(0); for(var x=0;x<size;x++) { var mx=Math.floor(x/scale)-quiet,my=Math.floor(y/scale)-quiet; var v=mx>=0&&my>=0&&mx<count&&my<count&&qr.isDark(my,mx)?0:255; raw.push(v,v,v); } }
  function u32(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];}
  function crc(a){var c=0xffffffff; for(var i=0;i<a.length;i++){c^=a[i];for(var j=0;j<8;j++) c=(c>>>1)^((c&1)?0xedb88320:0);} return (c^0xffffffff)>>>0;}
  function chunk(type,data){var t=type.split('').map(function(c){return c.charCodeAt(0);});var body=t.concat(data);return u32(data.length).concat(body,u32(crc(body)));}
  var z=[0x78,0x01], a=1,b=0;
  for(var offset=0;offset<raw.length;offset+=65535){var block=raw.slice(offset,offset+65535),n=block.length;z.push(offset+n>=raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255);z=z.concat(block);}
  for(var k=0;k<raw.length;k++){a=(a+raw[k])%65521;b=(b+a)%65521;}z=z.concat(u32((b<<16)|a));
  return [137,80,78,71,13,10,26,10].concat(chunk('IHDR',u32(size).concat(u32(size),[8,2,0,0,0])),chunk('IDAT',z),chunk('IEND',[]));
}
