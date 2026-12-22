const fs = require('fs');
const path = require('path');

// ═══════════════════════════════════════════════════════════
// 🎮 GAMING/RGB REALTIME UPDATE SCRIPT
// ═══════════════════════════════════════════════════════════

const QUOTES = [
  { text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Experience is the name everyone gives to their mistakes.", author: "Oscar Wilde" },
  { text: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House" },
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger W. Dijkstra" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "The best error message is the one that never shows up.", author: "Thomas Fuchs" },
  { text: "Architecture is about the important stuff. Whatever that is.", author: "Ralph Johnson" },
  { text: "Programs must be written for people to read, and only incidentally for machines to execute.", author: "Harold Abelson" },
  { text: "Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.", author: "Antoine de Saint-Exupéry" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
  { text: "It's not a bug — it's an undocumented feature.", author: "Anonymous" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
];

function getVietnamDate() {
  const now = new Date();
  const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
  return new Date(utcTime + (7 * 3600000));
}

function getGreeting(hour) {
  if (hour >= 5 && hour < 12) {
    return "🌅 <b>Chào buổi sáng!</b> Chúc bạn một ngày mới tràn đầy năng lượng & sáng tạo!";
  } else if (hour >= 12 && hour < 18) {
    return "☀️ <b>Chào buổi chiều!</b> Chúc bạn làm việc hiệu quả & giải quyết bài toán mượt mà!";
  } else if (hour >= 18 && hour < 23) {
    return "🌆 <b>Chào buổi tối!</b> Chúc bạn có thời gian thư giãn tuyệt vời!";
  } else {
    return "🌙 <b>Cú đêm coding!</b> Đừng quên giữ gìn sức khỏe và nghỉ ngơi hợp lý nhé!";
  }
}

function getSeason(month) {
  if (month >= 3 && month <= 5) return { name: "Xuân 🌸", emoji: "🌸" };
  if (month >= 6 && month <= 8) return { name: "Hè ☀️", emoji: "☀️" };
  if (month >= 9 && month <= 11) return { name: "Thu 🍂", emoji: "🍂" };
  return { name: "Đông ❄️", emoji: "❄️" };
}

function getDayName(dayIndex) {
  const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  return days[dayIndex];
}

function padZero(num) {
  return String(num).padStart(2, '0');
}

function generateClockSvg(vnTime) {
  const hours = vnTime.getHours();
  const minutes = vnTime.getMinutes();
  const seconds = vnTime.getSeconds();
  const totalSec = hours * 3600 + minutes * 60 + seconds;

  const lineH = 36;
  const delayS2 = -(totalSec % 10);
  const delayS1 = -(totalSec % 60);
  const delayM2 = -(totalSec % 600);
  const delayM1 = -(totalSec % 3600);
  const delayHH = -(totalSec % 86400);

  const renderStrip = (items, x) =>
    items
      .map(
        (val, i) =>
          `      <text x="${x}" y="${i * lineH + 26}" text-anchor="middle" class="digit">${val}</text>`
      )
      .join('\n');

  const hours24 = Array.from({ length: 24 }, (_, i) => padZero(i));
  const digits6 = ['0', '1', '2', '3', '4', '5'];
  const digits10 = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="64" viewBox="0 0 320 64" role="img" aria-label="Vietnam Live Clock GMT+7">
  <defs>
    <linearGradient id="rgbBorder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FF0080" />
      <stop offset="33%" stop-color="#7928CA" />
      <stop offset="66%" stop-color="#00D4FF" />
      <stop offset="100%" stop-color="#00FF88" />
    </linearGradient>
    <clipPath id="digitClip">
      <rect x="0" y="0" width="320" height="${lineH}" />
    </clipPath>
  </defs>
  <style>
    .bg { fill: #0D1117; stroke: url(#rgbBorder); stroke-width: 2; }
    .label { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 700; fill: #94A3B8; letter-spacing: 1px; }
    .tz { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 700; fill: #00FF88; }
    .digit { font-family: 'Consolas', 'Courier New', monospace; font-size: 26px; font-weight: 700; fill: #00D4FF; }
    .colon { font-family: 'Consolas', 'Courier New', monospace; font-size: 26px; font-weight: 700; fill: #FF0080; animation: blink 1s steps(2, start) infinite; }
    .dot { fill: #00FF88; animation: pulse 1s ease-in-out infinite alternate; }
    .hh { animation: roll24 86400s steps(24, end) infinite; animation-delay: ${delayHH}s; }
    .m1 { animation: roll6 3600s steps(6, end) infinite; animation-delay: ${delayM1}s; }
    .m2 { animation: roll10 600s steps(10, end) infinite; animation-delay: ${delayM2}s; }
    .s1 { animation: roll6 60s steps(6, end) infinite; animation-delay: ${delayS1}s; }
    .s2 { animation: roll10 10s steps(10, end) infinite; animation-delay: ${delayS2}s; }
    @keyframes roll10 { from { transform: translateY(0px); } to { transform: translateY(-${10 * lineH}px); } }
    @keyframes roll6  { from { transform: translateY(0px); } to { transform: translateY(-${6 * lineH}px); } }
    @keyframes roll24 { from { transform: translateY(0px); } to { transform: translateY(-${24 * lineH}px); } }
    @keyframes blink  { 0% { opacity: 1; } 100% { opacity: 0.25; } }
    @keyframes pulse  { from { opacity: 0.4; } to { opacity: 1; } }
  </style>

  <rect x="1" y="1" width="318" height="62" rx="10" class="bg" />
  <circle cx="20" cy="18" r="4" class="dot" />
  <text x="30" y="22" class="label">GIỜ VIỆT NAM • LIVE</text>
  <text x="258" y="22" class="tz">GMT+7</text>

  <g transform="translate(0, 24)" clip-path="url(#digitClip)">
    <g class="hh">
${renderStrip(hours24, 96)}
    </g>
    <text x="124" y="25" text-anchor="middle" class="colon">:</text>
    <g class="m1">
${renderStrip(digits6, 144)}
    </g>
    <g class="m2">
${renderStrip(digits10, 162)}
    </g>
    <text x="182" y="25" text-anchor="middle" class="colon">:</text>
    <g class="s1">
${renderStrip(digits6, 202)}
    </g>
    <g class="s2">
${renderStrip(digits10, 220)}
    </g>
  </g>
</svg>
`;
}

function generateRealtimeContent(vnTime) {
  const hours = vnTime.getHours();
  const month = vnTime.getMonth() + 1;
  const greeting = getGreeting(hours);
  const season = getSeason(month);
  const dayStr = getDayName(vnTime.getDay());

  const timeStr = `${padZero(hours)}:${padZero(vnTime.getMinutes())}:${padZero(vnTime.getSeconds())}`;
  const dateStr = `${padZero(vnTime.getDate())}/${padZero(month)}/${vnTime.getFullYear()}`;

  const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

  // URL encode for shields.io badges
  const dateBadge = encodeURIComponent(`${dayStr}, ${dateStr}`).replace(/-/g, '--');
  const seasonBadge = encodeURIComponent(season.name).replace(/-/g, '--');

  return `<!-- REALTIME_START -->
<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="./assets/clock.svg" alt="Vietnam Live Clock (GMT+7)" />
        <br/><br/>
        <img src="https://img.shields.io/badge/🟢_TRẠNG_THÁI-ĐANG_HOẠT_ĐỘNG-00FF88?style=flat-square&labelColor=0D1117" alt="Live Status" />
        &nbsp;
        <img src="https://img.shields.io/badge/📅_NGÀY-${dateBadge}-7928CA?style=flat-square&labelColor=0D1117" alt="Date" />
        &nbsp;
        <img src="https://img.shields.io/badge/🌡️_MÙA-${seasonBadge}-FF6B35?style=flat-square&labelColor=0D1117" alt="Season" />
        <br/><br/>
        <p><i>${greeting}</i></p>
        <p>💡 "${randomQuote.text}" — <b>${randomQuote.author}</b></p>
        <sub style="color: #94A3B8;">⚡ Tự động đồng bộ mỗi giờ qua GitHub Actions • Đồng bộ lần cuối: <b>${dateStr} ${timeStr} (GMT+7)</b></sub>
      </td>
    </tr>
  </table>
</div>
<!-- REALTIME_END -->`;
}

function updateReadme() {
  const rootDir = path.join(__dirname, '..');
  const readmePath = path.join(rootDir, 'README.md');
  const assetsDir = path.join(rootDir, 'assets');
  const clockSvgPath = path.join(assetsDir, 'clock.svg');

  const vnTime = getVietnamDate();

  fs.mkdirSync(assetsDir, { recursive: true });
  fs.writeFileSync(clockSvgPath, generateClockSvg(vnTime), 'utf8');

  let content = fs.readFileSync(readmePath, 'utf8');

  const newRealtimeBlock = generateRealtimeContent(vnTime);
  const pattern = /<!-- REALTIME_START -->[\s\S]*?<!-- REALTIME_END -->/;

  if (pattern.test(content)) {
    content = content.replace(pattern, newRealtimeBlock);
  } else {
    if (content.includes('</div>\n\n---')) {
      content = content.replace('</div>\n\n---', `</div>\n\n${newRealtimeBlock}\n\n---`);
    } else {
      content = `${newRealtimeBlock}\n\n${content}`;
    }
  }

  fs.writeFileSync(readmePath, content, 'utf8');

  console.log(`🎮 ✅ Successfully updated README.md & assets/clock.svg with Gaming/RGB live ticking clock!`);
  console.log(`⏰ Vietnam Time: ${padZero(vnTime.getHours())}:${padZero(vnTime.getMinutes())}:${padZero(vnTime.getSeconds())} (GMT+7)`);
  console.log(`📅 Date: ${getDayName(vnTime.getDay())}, ${padZero(vnTime.getDate())}/${padZero(vnTime.getMonth() + 1)}/${vnTime.getFullYear()}`);
}

if (process.argv.includes('--watch')) {
  console.log('⏱️ Đang chạy chế độ đếm giây liên tục (nhấn Ctrl+C để dừng)...');
  updateReadme();
  setInterval(updateReadme, 1000);
} else {
  updateReadme();
}
