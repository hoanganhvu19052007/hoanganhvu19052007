import os
import re
import sys
import time
import random
from datetime import datetime, timezone, timedelta

# ═══════════════════════════════════════════════════════════
# 🎮 GAMING/RGB REALTIME UPDATE SCRIPT (Python version)
# ═══════════════════════════════════════════════════════════

QUOTES = [
    ("Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", "Martin Fowler"),
    ("First, solve the problem. Then, write the code.", "John Johnson"),
    ("Experience is the name everyone gives to their mistakes.", "Oscar Wilde"),
    ("Code is like humor. When you have to explain it, it's bad.", "Cory House"),
    ("Simplicity is prerequisite for reliability.", "Edsger W. Dijkstra"),
    ("Make it work, make it right, make it fast.", "Kent Beck"),
    ("The best error message is the one that never shows up.", "Thomas Fuchs"),
    ("Architecture is about the important stuff. Whatever that is.", "Ralph Johnson"),
    ("Programs must be written for people to read, and only incidentally for machines to execute.", "Harold Abelson"),
    ("Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.", "Antoine de Saint-Exupéry"),
    ("The only way to do great work is to love what you do.", "Steve Jobs"),
    ("Talk is cheap. Show me the code.", "Linus Torvalds"),
    ("It's not a bug — it's an undocumented feature.", "Anonymous"),
    ("The best time to plant a tree was 20 years ago. The second best time is now.", "Chinese Proverb"),
    ("In the middle of difficulty lies opportunity.", "Albert Einstein"),
]

def get_vietnam_time():
    tz_vietnam = timezone(timedelta(hours=7))
    return datetime.now(tz_vietnam)

def get_greeting(hour: int) -> str:
    if 5 <= hour < 12:
        return "🌅 <b>Chào buổi sáng!</b> Chúc bạn một ngày mới tràn đầy năng lượng & sáng tạo!"
    elif 12 <= hour < 18:
        return "☀️ <b>Chào buổi chiều!</b> Chúc bạn làm việc hiệu quả & giải quyết bài toán mượt mà!"
    elif 18 <= hour < 23:
        return "🌆 <b>Chào buổi tối!</b> Chúc bạn có thời gian thư giãn tuyệt vời!"
    else:
        return "🌙 <b>Cú đêm coding!</b> Đừng quên giữ gìn sức khỏe và nghỉ ngơi hợp lý nhé!"

def get_season(month: int) -> dict:
    if 3 <= month <= 5:
        return {"name": "Xuân 🌸", "emoji": "🌸"}
    elif 6 <= month <= 8:
        return {"name": "Hè ☀️", "emoji": "☀️"}
    elif 9 <= month <= 11:
        return {"name": "Thu 🍂", "emoji": "🍂"}
    else:
        return {"name": "Đông ❄️", "emoji": "❄️"}

def get_day_name(weekday: int) -> str:
    days = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"]
    return days[weekday]

def url_encode_badge(text: str) -> str:
    """Encode text for shields.io badge labels"""
    import urllib.parse
    encoded = urllib.parse.quote(text, safe='')
    return encoded.replace("-", "--")

def generate_clock_svg(now: datetime) -> str:
    total_sec = now.hour * 3600 + now.minute * 60 + now.second
    line_h = 36

    delay_s2 = -(total_sec % 10)
    delay_s1 = -(total_sec % 60)
    delay_m2 = -(total_sec % 600)
    delay_m1 = -(total_sec % 3600)
    delay_hh = -(total_sec % 86400)

    def render_strip(items, x):
        return "\n".join(
            f'      <text x="{x}" y="{i * line_h + 26}" text-anchor="middle" class="digit">{val}</text>'
            for i, val in enumerate(items)
        )

    hours_24 = [f"{i:02d}" for i in range(24)]
    digits_6 = [str(i) for i in range(6)]
    digits_10 = [str(i) for i in range(10)]

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="320" height="64" viewBox="0 0 320 64" role="img" aria-label="Vietnam Live Clock GMT+7">
  <defs>
    <linearGradient id="rgbBorder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FF0080" />
      <stop offset="33%" stop-color="#7928CA" />
      <stop offset="66%" stop-color="#00D4FF" />
      <stop offset="100%" stop-color="#00FF88" />
    </linearGradient>
    <clipPath id="digitClip">
      <rect x="0" y="0" width="320" height="{line_h}" />
    </clipPath>
  </defs>
  <style>
    .bg {{ fill: #0D1117; stroke: url(#rgbBorder); stroke-width: 2; }}
    .label {{ font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 700; fill: #94A3B8; letter-spacing: 1px; }}
    .tz {{ font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 700; fill: #00FF88; }}
    .digit {{ font-family: 'Consolas', 'Courier New', monospace; font-size: 26px; font-weight: 700; fill: #00D4FF; }}
    .colon {{ font-family: 'Consolas', 'Courier New', monospace; font-size: 26px; font-weight: 700; fill: #FF0080; animation: blink 1s steps(2, start) infinite; }}
    .dot {{ fill: #00FF88; animation: pulse 1s ease-in-out infinite alternate; }}
    .hh {{ animation: roll24 86400s steps(24, end) infinite; animation-delay: {delay_hh}s; }}
    .m1 {{ animation: roll6 3600s steps(6, end) infinite; animation-delay: {delay_m1}s; }}
    .m2 {{ animation: roll10 600s steps(10, end) infinite; animation-delay: {delay_m2}s; }}
    .s1 {{ animation: roll6 60s steps(6, end) infinite; animation-delay: {delay_s1}s; }}
    .s2 {{ animation: roll10 10s steps(10, end) infinite; animation-delay: {delay_s2}s; }}
    @keyframes roll10 {{ from {{ transform: translateY(0px); }} to {{ transform: translateY(-{10 * line_h}px); }} }}
    @keyframes roll6  {{ from {{ transform: translateY(0px); }} to {{ transform: translateY(-{6 * line_h}px); }} }}
    @keyframes roll24 {{ from {{ transform: translateY(0px); }} to {{ transform: translateY(-{24 * line_h}px); }} }}
    @keyframes blink  {{ 0% {{ opacity: 1; }} 100% {{ opacity: 0.25; }} }}
    @keyframes pulse  {{ from {{ opacity: 0.4; }} to {{ opacity: 1; }} }}
  </style>

  <rect x="1" y="1" width="318" height="62" rx="10" class="bg" />
  <circle cx="20" cy="18" r="4" class="dot" />
  <text x="30" y="22" class="label">GIỜ VIỆT NAM • LIVE</text>
  <text x="258" y="22" class="tz">GMT+7</text>

  <g transform="translate(0, 24)" clip-path="url(#digitClip)">
    <g class="hh">
{render_strip(hours_24, 96)}
    </g>
    <text x="124" y="25" text-anchor="middle" class="colon">:</text>
    <g class="m1">
{render_strip(digits_6, 144)}
    </g>
    <g class="m2">
{render_strip(digits_10, 162)}
    </g>
    <text x="182" y="25" text-anchor="middle" class="colon">:</text>
    <g class="s1">
{render_strip(digits_6, 202)}
    </g>
    <g class="s2">
{render_strip(digits_10, 220)}
    </g>
  </g>
</svg>
"""

def generate_realtime_content(now: datetime) -> str:
    greeting = get_greeting(now.hour)
    season = get_season(now.month)
    day_str = get_day_name(now.weekday())
    time_str = now.strftime("%H:%M:%S")
    date_str = now.strftime("%d/%m/%Y")

    quote_text, quote_author = random.choice(QUOTES)

    # URL encoded badges
    date_badge = url_encode_badge(f"{day_str}, {date_str}")
    season_badge = url_encode_badge(season["name"])

    content = f"""<!-- REALTIME_START -->
<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="./assets/clock.svg" alt="Vietnam Live Clock (GMT+7)" />
        <br/><br/>
        <img src="https://img.shields.io/badge/🟢_TRẠNG_THÁI-ĐANG_HOẠT_ĐỘNG-00FF88?style=flat-square&labelColor=0D1117" alt="Live Status" />
        &nbsp;
        <img src="https://img.shields.io/badge/📅_NGÀY-{date_badge}-7928CA?style=flat-square&labelColor=0D1117" alt="Date" />
        &nbsp;
        <img src="https://img.shields.io/badge/🌡️_MÙA-{season_badge}-FF6B35?style=flat-square&labelColor=0D1117" alt="Season" />
        <br/><br/>
        <p><i>{greeting}</i></p>
        <p>💡 "{quote_text}" — <b>{quote_author}</b></p>
        <sub style="color: #94A3B8;">⚡ Tự động đồng bộ mỗi giờ qua GitHub Actions • Đồng bộ lần cuối: <b>{date_str} {time_str} (GMT+7)</b></sub>
      </td>
    </tr>
  </table>
</div>
<!-- REALTIME_END -->"""
    return content

def update_readme():
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    readme_path = os.path.join(root_dir, "README.md")
    assets_dir = os.path.join(root_dir, "assets")
    clock_svg_path = os.path.join(assets_dir, "clock.svg")

    now = get_vietnam_time()

    os.makedirs(assets_dir, exist_ok=True)
    with open(clock_svg_path, "w", encoding="utf-8") as f:
        f.write(generate_clock_svg(now))

    with open(readme_path, "r", encoding="utf-8") as f:
        content = f.read()

    new_realtime_block = generate_realtime_content(now)
    pattern = r"<!-- REALTIME_START -->.*?<!-- REALTIME_END -->"

    if re.search(pattern, content, flags=re.DOTALL):
        updated_content = re.sub(pattern, new_realtime_block, content, flags=re.DOTALL)
    else:
        if "</div>\n\n---" in content:
            updated_content = content.replace("</div>\n\n---", f"</div>\n\n{new_realtime_block}\n\n---", 1)
        else:
            updated_content = new_realtime_block + "\n\n" + content

    with open(readme_path, "w", encoding="utf-8") as f:
        f.write(updated_content)

    print("🎮 ✅ Successfully updated README.md & assets/clock.svg with Gaming/RGB live ticking clock!")
    print(f"⏰ Vietnam Time: {now.strftime('%H:%M:%S')} (GMT+7)")
    print(f"📅 Date: {get_day_name(now.weekday())}, {now.strftime('%d/%m/%Y')}")

if __name__ == "__main__":
    if "--watch" in sys.argv:
        print("⏱️ Đang chạy chế độ đếm giây liên tục (nhấn Ctrl+C để dừng)...")
        try:
            while True:
                update_readme()
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n🛑 Đã dừng.")
    else:
        update_readme()
