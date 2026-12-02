#!/usr/bin/env python3
"""Generate the page-hero art panels used by the site.

The panels are original vector compositions: dark field, technical grid, green
accent, white line-art equipment. They replace the old oversized page numbers.
Run from the repository root: python scripts/build_art.py
"""
from pathlib import Path
import base64
import io
import math

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "static" / "images" / "art"

BG = "#080d0a"
INK = "#edf4ea"
GREEN = "#00d15a"


def shell(body, accent=""):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" width="900" height="900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#111a13"/>
      <stop offset="1" stop-color="{BG}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="{GREEN}" stop-opacity=".32"/>
      <stop offset="1" stop-color="{GREEN}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="45%" r="70%">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".58"/>
    </radialGradient>
    <pattern id="grid" width="45" height="45" patternUnits="userSpaceOnUse">
      <path d="M45 0H0V45" fill="none" stroke="#ffffff" stroke-opacity=".055"/>
    </pattern>
  </defs>
  <rect width="900" height="900" fill="url(#bg)"/>
  <rect width="900" height="900" fill="url(#grid)"/>
  <circle cx="680" cy="200" r="310" fill="url(#glow)"/>
  <g fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    {body}
  </g>
  <g fill="none" stroke="{GREEN}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    {accent}
  </g>
  <rect width="900" height="900" fill="url(#vignette)"/>
  <rect x="24" y="24" width="852" height="852" rx="30" fill="none" stroke="#ffffff" stroke-opacity=".14"/>
  <g stroke="#ffffff" stroke-opacity=".32" stroke-width="2">
    <path d="M24 70V24h46M830 24h46v46M876 830v46h-46M70 876H24v-46"/>
  </g>
  <g fill="{GREEN}">
    <circle cx="70" cy="70" r="5"/>
    <circle cx="830" cy="830" r="5"/>
  </g>
</svg>'''


def corsi():
    body = '''
    <path d="M170 690 730 245" stroke-width="16"/>
    <circle cx="290" cy="575" r="105"/><circle cx="290" cy="575" r="72"/><circle cx="290" cy="575" r="40"/>
    <circle cx="455" cy="455" r="128"/><circle cx="455" cy="455" r="90"/><circle cx="455" cy="455" r="52"/>
    <circle cx="632" cy="335" r="90"/><circle cx="632" cy="335" r="60"/><circle cx="632" cy="335" r="30"/>
    <path d="M190 760h520" opacity=".32" stroke-width="2"/>
    <path d="M230 790v-18M300 790v-18M370 790v-18M440 790v-18M510 790v-18M580 790v-18M650 790v-18" stroke-width="2" opacity=".45"/>
    <circle cx="455" cy="455" r="9"/>
    '''
    accent = '<path d="M455 327A128 128 0 0 1 583 455" stroke-width="9"/><circle cx="632" cy="335" r="14" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def servizi():
    body = '''
    <g transform="rotate(-11 450 450)">
      <rect x="235" y="275" width="430" height="350" rx="30" stroke-width="5"/>
      <rect x="270" y="315" width="82" height="58" rx="9"/>
      <path d="M270 435h360M270 475h270M270 515h310" stroke-width="3"/>
      <path d="M270 575h150" stroke-width="12"/>
      <path d="M555 575h34M602 575h16M630 575h10" stroke-width="5"/>
    </g>
    <circle cx="690" cy="270" r="92" opacity=".55" stroke-width="2"/>
    <circle cx="690" cy="270" r="136" opacity=".32" stroke-width="2"/>
    <path d="M130 670c90-40 160-30 230 10" opacity=".35" stroke-width="2"/>
    '''
    accent = '<path d="M600 300h34v300" stroke-width="10"/><rect x="270" y="315" width="32" height="58" rx="7" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def palestra():
    body = '''
    <path d="M270 180v560M630 180v560M270 225h360M270 700h360" stroke-width="7"/>
    <path d="M160 470h580" stroke-width="15"/>
    <circle cx="235" cy="470" r="78"/><circle cx="235" cy="470" r="48"/>
    <circle cx="665" cy="470" r="78"/><circle cx="665" cy="470" r="48"/>
    <path d="M320 180v-34M580 180v-34" stroke-width="3"/>
    <path d="M210 760h480" opacity=".3" stroke-width="2"/>
    <path d="M300 120v60M600 120v60" opacity=".28" stroke-width="2"/>
    '''
    accent = '<path d="M270 225v475M630 225v475" stroke-width="9"/><path d="M160 470h90" stroke-width="10"/>'
    return shell(body, accent)


def orari():
    ticks = []
    for i in range(12):
        a = math.radians(i * 30 - 90)
        x1 = 450 + math.cos(a) * 205
        y1 = 405 + math.sin(a) * 205
        x2 = 450 + math.cos(a) * 228
        y2 = 405 + math.sin(a) * 228
        ticks.append(f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" stroke-width="2"/>')
    body = f'''
    <circle cx="450" cy="405" r="235" stroke-width="5"/>
    <circle cx="450" cy="405" r="205" opacity=".28" stroke-width="2"/>
    {''.join(ticks)}
    <path d="M450 405V250M450 405l120 78" stroke-width="10"/>
    <circle cx="450" cy="405" r="12"/>
    <rect x="220" y="710" width="460" height="92" rx="14" stroke-width="3" opacity=".7"/>
    <path d="M220 760h460M300 710v92M380 710v92M460 710v92M540 710v92M620 710v92" opacity=".28" stroke-width="2"/>
    '''
    accent = '<path d="M450 405V250" stroke-width="12"/><circle cx="450" cy="405" r="19" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def staff():
    photos = [
        ("leonardo-bonaccorsi.jpg", 50, 50),
        ("jacopo-schiaroli.jpg", 470, 50),
        ("matteo-carboni.jpg", 50, 470),
        ("rocco-guazzaroni.jpg", 470, 470),
    ]
    clips = []
    tiles = []
    for index, (filename, x, y) in enumerate(photos):
        source = Image.open(ROOT.parent / "staff" / filename).convert("RGB")
        crop = ImageOps.fit(source, (360, 360), method=Image.Resampling.LANCZOS, centering=(0.5, 0.42))
        buffer = io.BytesIO()
        crop.save(buffer, format="JPEG", quality=82, optimize=True)
        encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
        clips.append(f'<clipPath id="staffClip{index}"><rect x="{x}" y="{y}" width="380" height="380" rx="24"/></clipPath>')
        tiles.append(f'<image href="data:image/jpeg;base64,{encoded}" x="{x}" y="{y}" width="380" height="380" preserveAspectRatio="xMidYMid slice" clip-path="url(#staffClip{index})"/>')

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" width="900" height="900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#111a13"/>
      <stop offset="1" stop-color="{BG}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="{GREEN}" stop-opacity=".32"/>
      <stop offset="1" stop-color="{GREEN}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="45" height="45" patternUnits="userSpaceOnUse">
      <path d="M45 0H0V45" fill="none" stroke="#ffffff" stroke-opacity=".055"/>
    </pattern>
    <linearGradient id="tint" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{GREEN}" stop-opacity=".22"/>
      <stop offset=".55" stop-color="#04150b" stop-opacity=".1"/>
      <stop offset="1" stop-color="#000000" stop-opacity=".32"/>
    </linearGradient>
    {''.join(clips)}
  </defs>
  <rect width="900" height="900" fill="url(#bg)"/>
  <rect width="900" height="900" fill="url(#grid)"/>
  <circle cx="680" cy="200" r="310" fill="url(#glow)"/>
  {' '.join(tiles)}
  <rect width="900" height="900" fill="url(#tint)"/>
  <g fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="3">
    <rect x="50" y="50" width="380" height="380" rx="24"/>
    <rect x="470" y="50" width="380" height="380" rx="24"/>
    <rect x="50" y="470" width="380" height="380" rx="24"/>
    <rect x="470" y="470" width="380" height="380" rx="24"/>
  </g>
  <rect x="24" y="24" width="852" height="852" rx="30" fill="none" stroke="#ffffff" stroke-opacity=".14"/>
  <g stroke="#ffffff" stroke-opacity=".32" stroke-width="2">
    <path d="M24 70V24h46M830 24h46v46M876 830v46h-46M70 876H24v-46"/>
  </g>
  <g fill="{GREEN}">
    <circle cx="70" cy="70" r="5"/>
    <circle cx="830" cy="830" r="5"/>
  </g>
</svg>'''


def contatti():
    body = '''
    <path d="M450 190c-117 0-202 83-202 191 0 139 202 304 202 304s202-165 202-304c0-108-85-191-202-191Z" stroke-width="6"/>
    <circle cx="450" cy="390" r="82"/>
    <path d="M450 308v164M368 390h164" opacity=".3" stroke-width="2"/>
    <path d="M178 350c-45 42-45 108 0 150M132 315c-72 68-72 174 0 242" opacity=".55" stroke-width="3"/>
    <path d="M722 350c45 42 45 108 0 150M768 315c72 68 72 174 0 242" opacity=".55" stroke-width="3"/>
    <path d="M250 760h400" opacity=".3" stroke-width="2"/>
    '''
    accent = '<circle cx="450" cy="390" r="52" stroke-width="8"/><path d="M450 190v-45M450 685v45" stroke-width="6"/>'
    return shell(body, accent)


def danza_aerea():
    body = '''
    <circle cx="450" cy="355" r="190" stroke-width="6"/>
    <path d="M410 55c-72 170-88 305-30 430 38 82 18 190-20 300" stroke-width="3"/>
    <path d="M515 55c48 165 82 295 22 415-42 84-20 192 18 315" stroke-width="3"/>
    <path d="M450 165v-70M450 545v110" opacity=".3" stroke-width="2"/>
    <path d="M305 238c80-55 210-55 290 0" opacity=".25" stroke-width="2"/>
    '''
    accent = '<path d="M450 165A190 190 0 0 1 640 355" stroke-width="10"/><circle cx="450" cy="545" r="7" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def calisthenics():
    body = '''
    <path d="M210 245h480" stroke-width="14"/>
    <path d="M255 245v520M645 245v520M255 190v55M645 190v55" stroke-width="7"/>
    <path d="M350 245v95M550 245v95" stroke-width="3"/>
    <circle cx="350" cy="390" r="54"/><circle cx="550" cy="390" r="54"/>
    <path d="M350 444v120M550 444v120" opacity=".32" stroke-width="2"/>
    <path d="M290 765h320" opacity=".28" stroke-width="2"/>
    '''
    accent = '<path d="M210 245h480" stroke-width="10"/><circle cx="550" cy="390" r="9" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def yoga():
    rays = []
    for i in range(16):
        a = math.radians(i * 22.5)
        x1 = 450 + math.cos(a) * 168
        y1 = 330 + math.sin(a) * 168
        x2 = 450 + math.cos(a) * 205
        y2 = 330 + math.sin(a) * 205
        rays.append(f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" stroke-width="2" opacity=".55"/>')
    body = f'''
    <circle cx="450" cy="330" r="150" stroke-width="6"/>
    {''.join(rays)}
    <path d="M450 545c-72 0-127 44-127 94h254c0-50-55-94-127-94Z" stroke-width="4"/>
    <circle cx="450" cy="505" r="30"/>
    <path d="M450 535v64M405 615h90" stroke-width="3"/>
    <path d="M260 750h380" opacity=".25" stroke-width="2"/>
    '''
    accent = '<path d="M450 180A150 150 0 0 1 600 330" stroke-width="10"/><circle cx="450" cy="330" r="10" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def posturale():
    verts = []
    for i, y in enumerate(range(255, 610, 50)):
        w = 60 if i % 2 == 0 else 48
        verts.append(f'<rect x="{450 - w / 2:.1f}" y="{y}" width="{w}" height="28" rx="13"/>')
    body = f'''
    <path d="M450 105v690" opacity=".35" stroke-width="2"/>
    {''.join(verts)}
    <path d="M355 255c-63 68-63 210 0 278M545 255c63 68 63 210 0 278" opacity=".55" stroke-width="3"/>
    <path d="M300 220h-55M300 300h-55M300 380h-55M600 220h55M600 300h55M600 380h55" opacity=".3" stroke-width="2"/>
    <path d="M300 760h300" opacity=".25" stroke-width="2"/>
    '''
    accent = '<path d="M450 255v320" stroke-width="8"/><circle cx="450" cy="610" r="9" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def funzionale():
    body = '''
    <path d="M360 420c-28-70-8-130 40-130s68 60 40 130" stroke-width="9"/>
    <circle cx="400" cy="500" r="112"/>
    <path d="M300 500c0 55 45 100 100 100s100-45 100-100" opacity=".35" stroke-width="3"/>
    <path d="M230 720c55-60 95 55 150-5s95 55 150-5 75 40 120-10" stroke-width="4"/>
    <path d="M700 150l-85 250M700 150l85 250M615 400l-45 80M785 400l45 80" opacity=".55" stroke-width="3"/>
    <path d="M585 480h65M760 480h65" opacity=".4" stroke-width="3"/>
    '''
    accent = '<path d="M360 420c-28-70-8-130 40-130s68 60 40 130" stroke-width="10"/><circle cx="400" cy="500" r="14" fill="#00d15a" stroke="none"/>'
    return shell(body, accent)


def pilates():
    body = '''
    <rect x="150" y="390" width="600" height="160" rx="26" stroke-width="5"/>
    <path d="M220 390v160M680 390v160M220 438h460M220 502h460" opacity=".6" stroke-width="3"/>
    <path d="M280 390v-55M340 390v-55M400 390v-55M460 390v-55M520 390v-55M580 390v-55" opacity=".35" stroke-width="2"/>
    <circle cx="710" cy="250" r="86" stroke-width="6"/>
    <circle cx="710" cy="250" r="52" opacity=".35" stroke-width="2"/>
    <path d="M710 164v-38M710 336v38M624 250h-38M796 250h38" opacity=".4" stroke-width="2"/>
    <path d="M180 720h540" opacity=".25" stroke-width="2"/>
    '''
    accent = '<circle cx="710" cy="250" r="86" stroke-width="10"/><path d="M220 390v160M680 390v160" stroke-width="8"/>'
    return shell(body, accent)


def boxe():
    body = '''
    <path d="M170 185h560M170 235h560M170 285h560" opacity=".7" stroke-width="3"/>
    <path d="M330 340h175c42 0 75 33 75 75v70c0 55-45 100-100 100H385c-55 0-100-45-100-100v-70c0-42 33-75 75-75Z" stroke-width="6"/>
    <path d="M285 410c-40 0-72 32-72 72s32 72 72 72" stroke-width="5"/>
    <path d="M370 585v90M510 585v90M330 675h220" stroke-width="4"/>
    <path d="M250 340c-35-50-15-100 30-110M600 340c35-50 15-100-30-110" opacity=".38" stroke-width="3"/>
    <path d="M200 760h500" opacity=".25" stroke-width="2"/>
    '''
    accent = '<path d="M285 410c-40 0-72 32-72 72s32 72 72 72" stroke-width="9"/><path d="M405 340v245" opacity=".5" stroke-width="5"/>'
    return shell(body, accent)


def zumba():
    bars = []
    heights = [110, 190, 80, 240, 160, 300, 130, 220, 90, 180]
    for i, h in enumerate(heights):
        x = 240 + i * 44
        bars.append(f'<rect x="{x}" y="{710 - h}" width="22" height="{h}" rx="11" stroke-width="3"/>')
    body = f'''
    <path d="M170 335c70-108 175-165 280-165s210 57 280 165" stroke-width="4"/>
    <path d="M205 385c62-83 150-127 245-127s183 44 245 127" opacity=".45" stroke-width="2"/>
    <circle cx="450" cy="365" r="62" stroke-width="5"/>
    <path d="M450 303v-45M450 427v45M388 365h-45M512 365h45" opacity=".4" stroke-width="2"/>
    {''.join(bars)}
    <path d="M170 760h560" opacity=".25" stroke-width="2"/>
    '''
    accent = '<rect x="592" y="410" width="22" height="300" rx="11" fill="#00d15a" stroke="none"/><path d="M450 303v-45" stroke-width="7"/>'
    return shell(body, accent)


ART = {
    "corsi": corsi,
    "servizi": servizi,
    "palestra": palestra,
    "orari": orari,
    "staff": staff,
    "contatti": contatti,
    "danza-aerea": danza_aerea,
    "calisthenics": calisthenics,
    "yoga": yoga,
    "posturale": posturale,
    "funzionale": funzionale,
    "pilates": pilates,
    "boxe": boxe,
    "zumba": zumba,
}


def main():
    ROOT.mkdir(parents=True, exist_ok=True)
    for name, builder in ART.items():
        path = ROOT / f"{name}.svg"
        path.write_text(builder(), encoding="utf-8")
        print("wrote", path.relative_to(ROOT.parents[2]))


if __name__ == "__main__":
    main()
