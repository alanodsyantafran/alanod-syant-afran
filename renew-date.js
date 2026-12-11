// تجديد التاريخ: يحذف الحجوزات القديمة من booked.json ويترك حجوزات اليوم وما بعده.
// التشغيل:  node renew-date.js
// لإضافة ساعة محجوزة لليوم:  node renew-date.js add 20   (يحجز 8 م - 9 م)
// لفتح ساعة:                 node renew-date.js remove 20
const fs = require('fs');
const file = __dirname + '/booked.json';
const pad = n => String(n).padStart(2, '0');
const d = new Date();
const today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
let data = { booked: [] };
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
let list = (data.booked || []).filter(k => k.split('|')[0] >= today);
const [cmd, hour] = process.argv.slice(2);
if (cmd === 'add' && hour) { const k = today + '|' + Number(hour); if (!list.includes(k)) list.push(k); }
if (cmd === 'remove' && hour) { list = list.filter(k => k !== today + '|' + Number(hour)); }
fs.writeFileSync(file, JSON.stringify({ booked: list }, null, 1) + '\n');
console.log('اليوم:', today, '| المحجوز:', list.length ? list.join(', ') : 'لا يوجد');
