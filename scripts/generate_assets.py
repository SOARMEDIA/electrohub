import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS_DIR = os.path.join(ROOT, "assets", "icons")
SCREENSHOTS_DIR = os.path.join(ROOT, "assets", "screenshots")
PRODUCTS_DIR = os.path.join(ROOT, "assets", "products")

os.makedirs(ICONS_DIR, exist_ok=True)
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)
os.makedirs(PRODUCTS_DIR, exist_ok=True)


def write_png(path, width, height, rgba_rows):
    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = b"".join(b"\x00" + bytes(row) for row in rgba_rows)
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw, 9)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", ihdr))
        f.write(chunk(b"IDAT", idat))
        f.write(chunk(b"IEND", b""))


def point_in_poly(x, y, poly):
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > y) != (yj > y)) and (
            x < (xj - xi) * (y - yi) / ((yj - yi) if yj != yi else 1e-9) + xi
        ):
            inside = not inside
        j = i
    return inside


def generate_icon(size):
    # Orange #FF6B00 background with rounded corner subtle gradient & crisp white lightning bolt
    bolt = [
        (0.54, 0.16),
        (0.24, 0.56),
        (0.49, 0.56),
        (0.45, 0.84),
        (0.76, 0.44),
        (0.51, 0.44),
    ]
    poly = [(px * size, py * size) for px, py in bolt]
    rows = []
    for y in range(size):
        row = bytearray()
        t = y / max(size - 1, 1)
        bg_r = 0
        bg_g = int(104 + 54 * (1 - t))
        bg_b = int(56 + 24 * (1 - t))
        for x in range(size):
            # 2x2 supersampling for clean anti-aliased bolt
            hits = 0
            for dx in (0.25, 0.75):
                for dy in (0.25, 0.75):
                    if point_in_poly(x + dx, y + dy, poly):
                        hits += 1
            alpha = hits / 4.0
            r = int(bg_r * (1 - alpha) + 255 * alpha)
            g = int(bg_g * (1 - alpha) + 255 * alpha)
            b = int(bg_b * (1 - alpha) + 255 * alpha)
            row.extend((r, g, b, 255))
        rows.append(row)
    out = os.path.join(ICONS_DIR, f"icon-{size}.png")
    write_png(out, size, size, rows)


def generate_screenshot():
    # Simple branded 390x844 screenshot placeholder matching ElectroHub mobile home screen
    w, h = 390, 844
    rows = []
    for y in range(h):
        row = bytearray()
        for x in range(w):
            # Top dark header / hero area
            if y < 64:
                c = (255, 255, 255, 255)
            elif 80 <= y < 260 and 16 <= x < w - 16:
                c = (26, 26, 26, 255)
            elif 280 <= y < 340 and 16 <= x < w - 16:
                c = (0, 104, 56, 255)
            elif y >= h - 64:
                c = (255, 255, 255, 255)
            else:
                c = (245, 245, 247, 255)
            row.extend(c)
        rows.append(row)
    write_png(os.path.join(SCREENSHOTS_DIR, "home.png"), w, h, rows)


PRODUCT_SVGS = {
    "macbook-pro-14": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs><linearGradient id="mbScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E293B"/><stop offset="50%" stop-color="#FF6B00"/><stop offset="100%" stop-color="#0F172A"/></linearGradient></defs>
  <rect x="46" y="28" width="228" height="148" rx="10" fill="#1F2937" stroke="#4B5563" stroke-width="3"/>
  <rect x="56" y="38" width="208" height="128" rx="4" fill="url(#mbScreen)"/>
  <rect x="148" y="38" width="24" height="6" rx="2" fill="#111827"/>
  <path d="M22 176 H298 L288 192 C286 196 282 198 276 198 H44 C38 198 34 196 32 192 Z" fill="#9CA3AF"/>
  <rect x="130" y="176" width="60" height="5" rx="2.5" fill="#6B7280"/>
  <text x="160" y="108" text-anchor="middle" fill="#FFFFFF" font-family="Inter,sans-serif" font-size="14" font-weight="700" opacity="0.9">M3 PRO</text>
</svg>""",
    "dell-xps-15": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs><linearGradient id="xpsScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284C7"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient></defs>
  <rect x="44" y="30" width="232" height="146" rx="8" fill="#111827" stroke="#D1D5DB" stroke-width="3"/>
  <rect x="50" y="36" width="220" height="134" rx="4" fill="url(#xpsScreen)"/>
  <circle cx="160" cy="103" r="28" fill="#FFFFFF" opacity="0.16"/>
  <path d="M20 176 H300 L290 192 H30 Z" fill="#E5E7EB"/>
  <rect x="135" y="178" width="50" height="4" rx="2" fill="#9CA3AF"/>
</svg>""",
    "hp-pavilion-15": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs><linearGradient id="hpScreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#2563EB"/></linearGradient></defs>
  <rect x="48" y="32" width="224" height="142" rx="8" fill="#374151" stroke="#D1D5DB" stroke-width="2.5"/>
  <rect x="56" y="40" width="208" height="124" rx="3" fill="url(#hpScreen)"/>
  <path d="M26 174 H294 L286 190 H34 Z" fill="#D1D5DB"/>
  <rect x="128" y="176" width="64" height="6" rx="3" fill="#9CA3AF"/>
</svg>""",
    "lenovo-thinkpad-x1": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <rect x="46" y="30" width="228" height="144" rx="6" fill="#111827" stroke="#27272A" stroke-width="3"/>
  <rect x="55" y="40" width="210" height="124" rx="2" fill="#18181B"/>
  <line x1="72" y1="70" x2="170" y2="70" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
  <line x1="72" y1="86" x2="210" y2="86" stroke="#52525B" stroke-width="4" stroke-linecap="round"/>
  <line x1="72" y1="102" x2="188" y2="102" stroke="#52525B" stroke-width="4" stroke-linecap="round"/>
  <path d="M24 174 H296 L288 192 H32 Z" fill="#27272A"/>
  <circle cx="160" cy="182" r="4" fill="#EF4444"/>
</svg>""",
    "iphone-15-pro-max": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs><linearGradient id="ipBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E293B"/><stop offset="55%" stop-color="#FF6B00"/><stop offset="100%" stop-color="#312E81"/></linearGradient></defs>
  <rect x="66" y="18" width="108" height="204" rx="22" fill="#3F3F46" stroke="#71717A" stroke-width="3"/>
  <rect x="72" y="24" width="96" height="192" rx="17" fill="url(#ipBg)"/>
  <rect x="103" y="31" width="34" height="10" rx="5" fill="#09090B"/>
  <circle cx="120" cy="120" r="24" fill="#FFFFFF" opacity="0.16"/>
  <rect x="98" y="204" width="44" height="4" rx="2" fill="#FFFFFF" opacity="0.7"/>
</svg>""",
    "samsung-galaxy-s24-ultra": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs><linearGradient id="s24Bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F172A"/><stop offset="60%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
  <rect x="64" y="18" width="104" height="204" rx="8" fill="#27272A" stroke="#A1A1AA" stroke-width="2.5"/>
  <rect x="69" y="23" width="94" height="194" rx="5" fill="url(#s24Bg)"/>
  <circle cx="116" cy="31" r="3" fill="#09090B"/>
  <rect x="176" y="42" width="8" height="162" rx="4" fill="#52525B"/>
  <polygon points="176,204 184,204 180,218" fill="#A1A1AA"/>
</svg>""",
    "google-pixel-8-pro": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect x="66" y="18" width="108" height="204" rx="20" fill="#60A5FA" stroke="#93C5FD" stroke-width="3"/>
  <rect x="66" y="54" width="108" height="32" fill="#E5E7EB"/>
  <rect x="78" y="61" width="54" height="18" rx="9" fill="#111827"/>
  <circle cx="90" cy="70" r="6" fill="#3B82F6"/>
  <circle cx="108" cy="70" r="6" fill="#1F2937"/>
  <circle cx="123" cy="70" r="5" fill="#1F2937"/>
  <circle cx="148" cy="70" r="4" fill="#FDE68A"/>
  <circle cx="120" cy="144" r="14" fill="#FFFFFF" opacity="0.35"/>
</svg>""",
    "tecno-phantom-v-fold": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 240">
  <defs><linearGradient id="foldBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#065F46"/><stop offset="100%" stop-color="#10B981"/></linearGradient></defs>
  <rect x="34" y="26" width="192" height="188" rx="14" fill="#111827" stroke="#374151" stroke-width="3"/>
  <rect x="42" y="34" width="176" height="172" rx="9" fill="url(#foldBg)"/>
  <line x1="130" y1="34" x2="130" y2="206" stroke="#064E3B" stroke-width="2" opacity="0.6"/>
  <circle cx="96" cy="118" r="22" fill="#FFFFFF" opacity="0.18"/>
  <circle cx="166" cy="118" r="22" fill="#FFFFFF" opacity="0.18"/>
</svg>""",
    "ipad-pro-12-9": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 240">
  <defs><linearGradient id="ipadBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FB923C"/><stop offset="50%" stop-color="#EC4899"/><stop offset="100%" stop-color="#4F46E5"/></linearGradient></defs>
  <rect x="38" y="28" width="204" height="164" rx="14" fill="#1F2937" stroke="#6B7280" stroke-width="3"/>
  <rect x="48" y="38" width="184" height="144" rx="8" fill="url(#ipadBg)"/>
  <rect x="52" y="200" width="176" height="8" rx="4" fill="#E5E7EB"/>
  <polygon points="228,200 242,204 228,208" fill="#9CA3AF"/>
</svg>""",
    "samsung-tab-s9-fe": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 240">
  <defs><linearGradient id="tabBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14B8A6"/><stop offset="100%" stop-color="#0F766E"/></linearGradient></defs>
  <rect x="42" y="34" width="196" height="154" rx="12" fill="#18181B" stroke="#A7F3D0" stroke-width="3"/>
  <rect x="52" y="44" width="176" height="134" rx="6" fill="url(#tabBg)"/>
  <rect x="64" y="198" width="152" height="7" rx="3.5" fill="#A7F3D0"/>
</svg>""",
    "xiaomi-pad-6-pro": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 240">
  <defs><linearGradient id="miBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#EF4444"/></linearGradient></defs>
  <rect x="44" y="34" width="192" height="158" rx="12" fill="#27272A" stroke="#FCD34D" stroke-width="2.5"/>
  <rect x="53" y="43" width="174" height="140" rx="7" fill="url(#miBg)"/>
  <text x="140" y="118" text-anchor="middle" fill="#FFFFFF" font-family="Inter,sans-serif" font-size="16" font-weight="800">144Hz</text>
</svg>""",
    "airpods-pro-2nd-gen": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect x="46" y="48" width="148" height="140" rx="36" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="4"/>
  <line x1="48" y1="96" x2="192" y2="96" stroke="#E5E7EB" stroke-width="3"/>
  <circle cx="120" cy="128" r="5" fill="#22C55E"/>
  <rect x="86" y="66" width="24" height="18" rx="9" fill="#F3F4F6" stroke="#D1D5DB" stroke-width="2"/>
  <rect x="130" y="66" width="24" height="18" rx="9" fill="#F3F4F6" stroke="#D1D5DB" stroke-width="2"/>
</svg>""",
    "samsung-galaxy-buds2-pro": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect x="52" y="54" width="136" height="128" rx="28" fill="#6D28D9" stroke="#5B21B6" stroke-width="3"/>
  <line x1="54" y1="108" x2="186" y2="108" stroke="#4C1D95" stroke-width="3"/>
  <circle cx="94" cy="82" r="14" fill="#A78BFA"/>
  <circle cx="146" cy="82" r="14" fill="#A78BFA"/>
  <circle cx="120" cy="138" r="4" fill="#34D399"/>
</svg>""",
    "anker-65w-gan-charger": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect x="64" y="40" width="112" height="136" rx="16" fill="#1F2937" stroke="#374151" stroke-width="3"/>
  <rect x="82" y="176" width="14" height="28" rx="3" fill="#D1D5DB"/>
  <rect x="144" y="176" width="14" height="28" rx="3" fill="#D1D5DB"/>
  <rect x="98" y="68" width="44" height="12" rx="6" fill="#FF6B00"/>
  <rect x="98" y="92" width="44" height="12" rx="6" fill="#38BDF8"/>
  <rect x="96" y="118" width="48" height="14" rx="4" fill="#3B82F6"/>
  <text x="120" y="158" text-anchor="middle" fill="#9CA3AF" font-family="Inter,sans-serif" font-size="13" font-weight="700">65W GaN</text>
</svg>""",
    "logitech-mx-master-3s": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <path d="M84 42 C110 26 148 28 164 56 C180 84 182 148 166 184 C152 212 104 216 82 194 C64 176 62 126 68 88 C72 64 76 48 84 42 Z" fill="#27272A" stroke="#52525B" stroke-width="3"/>
  <rect x="114" y="54" width="12" height="28" rx="6" fill="#9CA3AF"/>
  <line x1="74" y1="102" x2="170" y2="102" stroke="#3F3F46" stroke-width="2"/>
  <rect x="64" y="112" width="8" height="26" rx="4" fill="#00A854"/>
</svg>""",
    "samsung-55-4k-tv": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs><linearGradient id="tv1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#065F46"/><stop offset="50%" stop-color="#0EA5E9"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient></defs>
  <rect x="26" y="34" width="268" height="150" rx="6" fill="#111827" stroke="#374151" stroke-width="3"/>
  <rect x="33" y="41" width="254" height="136" rx="3" fill="url(#tv1)"/>
  <text x="160" y="114" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans,sans-serif" font-size="18" font-weight="800">4K CRYSTAL UHD</text>
  <path d="M84 184 L74 206 M236 184 L246 206" stroke="#374151" stroke-width="6" stroke-linecap="round"/>
</svg>""",
    "lg-65-oled-tv": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs><linearGradient id="tv2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#000000"/><stop offset="50%" stop-color="#00A854"/><stop offset="100%" stop-color="#0F172A"/></linearGradient></defs>
  <rect x="22" y="32" width="276" height="152" rx="4" fill="#09090B" stroke="#52525B" stroke-width="2.5"/>
  <rect x="27" y="37" width="266" height="142" rx="2" fill="url(#tv2)"/>
  <text x="160" y="112" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans,sans-serif" font-size="20" font-weight="800">OLED evo</text>
  <rect x="120" y="184" width="80" height="8" rx="2" fill="#3F3F46"/>
  <rect x="96" y="192" width="128" height="10" rx="4" fill="#52525B"/>
</svg>""",
    "nasco-43-smart-tv": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs><linearGradient id="tv3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10B981"/><stop offset="100%" stop-color="#047857"/></linearGradient></defs>
  <rect x="38" y="40" width="244" height="140" rx="6" fill="#1F2937" stroke="#4B5563" stroke-width="3"/>
  <rect x="44" y="46" width="232" height="128" rx="3" fill="url(#tv3)"/>
  <text x="160" y="116" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans,sans-serif" font-size="16" font-weight="800">SMART 43"</text>
  <path d="M95 180 L84 202 M225 180 L236 202" stroke="#4B5563" stroke-width="5" stroke-linecap="round"/>
</svg>""",
    "lg-side-by-side-fridge": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect x="52" y="18" width="136" height="204" rx="10" fill="#CBD5E1" stroke="#64748B" stroke-width="3"/>
  <line x1="120" y1="18" x2="120" y2="222" stroke="#475569" stroke-width="3"/>
  <rect x="64" y="68" width="32" height="54" rx="4" fill="#1E293B"/>
  <rect x="74" y="78" width="12" height="20" rx="2" fill="#38BDF8" opacity="0.7"/>
  <rect x="110" y="70" width="5" height="60" rx="2.5" fill="#475569"/>
  <rect x="125" y="70" width="5" height="60" rx="2.5" fill="#475569"/>
</svg>""",
    "nasco-double-door-fridge": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect x="66" y="18" width="108" height="204" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/>
  <line x1="66" y1="90" x2="174" y2="90" stroke="#64748B" stroke-width="3"/>
  <rect x="156" y="42" width="6" height="34" rx="3" fill="#475569"/>
  <rect x="156" y="106" width="6" height="54" rx="3" fill="#475569"/>
  <circle cx="120" cy="54" r="8" fill="#006838" opacity="0.25"/>
</svg>""",
    "samsung-twin-cooling-fridge": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect x="64" y="18" width="112" height="204" rx="10" fill="#334155" stroke="#1E293B" stroke-width="3"/>
  <line x1="64" y1="88" x2="176" y2="88" stroke="#0F172A" stroke-width="3"/>
  <rect x="76" y="114" width="28" height="44" rx="4" fill="#0F172A"/>
  <rect x="158" y="38" width="6" height="36" rx="3" fill="#94A3B8"/>
  <rect x="158" y="104" width="6" height="58" rx="3" fill="#94A3B8"/>
</svg>""",
    "bruhm-1-5hp-ac": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <rect x="30" y="66" width="260" height="86" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>
  <rect x="44" y="128" width="232" height="12" rx="4" fill="#1E293B"/>
  <rect x="234" y="84" width="38" height="18" rx="4" fill="#006838"/>
  <text x="253" y="97" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans,sans-serif" font-size="10" font-weight="800">16°C</text>
  <path d="M90 162 Q82 178 90 192 M140 162 Q132 178 140 192 M190 162 Q182 178 190 192 M240 162 Q232 178 240 192" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" fill="none"/>
</svg>""",
    "lg-dualcool-2hp-ac": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <rect x="26" y="62" width="268" height="90" rx="16" fill="#FFFFFF" stroke="#94A3B8" stroke-width="3"/>
  <line x1="40" y1="108" x2="280" y2="108" stroke="#E2E8F0" stroke-width="2"/>
  <rect x="44" y="128" width="232" height="14" rx="5" fill="#0F172A"/>
  <circle cx="256" cy="86" r="10" fill="#00A854"/>
  <text x="90" y="90" fill="#475569" font-family="Plus Jakarta Sans,sans-serif" font-size="11" font-weight="800">DUAL INVERTER</text>
  <path d="M84 162 Q76 178 84 194 M160 162 Q152 178 160 194 M236 162 Q228 178 236 194" stroke="#00A854" stroke-width="3" stroke-linecap="round" fill="none"/>
</svg>""",
}


def main():
    for s in (72, 96, 128, 192, 512):
        generate_icon(s)
    generate_screenshot()
    for slug, svg in PRODUCT_SVGS.items():
        with open(os.path.join(PRODUCTS_DIR, f"{slug}.svg"), "w", encoding="utf-8") as f:
            f.write(svg)
    print(f"Generated icons, screenshot, and {len(PRODUCT_SVGS)} product SVGs.")


if __name__ == "__main__":
    main()
