# Urbanist nema slova „đ” i „Đ”, pa ih je telefon crtao drugim fontom usred reči. Ovde se dodaju: Đ je već u fontu kao islandsko Eth
# (isti oblik), a đ je „d” sa crtom. Pokretanje: pip install fonttools, pa python3 scripts/slova.py. Font je pod OFL licencom, koja to dozvoljava.
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

for put, debljina in (('500Medium/Urbanist_500Medium', 140), ('700Bold/Urbanist_700Bold', 196)):
    t = TTFont(f'node_modules/@expo-google-fonts/urbanist/{put}.ttf'); gs = t.getGlyphSet(); stub = t['glyf']['d'].xMax; sirina, leva = t['hmtx']['d']
    pen = TTGlyphPen(gs); slovo = DecomposingRecordingPen(gs); gs['d'].draw(slovo); slovo.replay(pen)
    levo, desno, dno = stub - 560, stub + 120, 1262 - debljina // 2 # crta iznad trbuha slova
    pen.moveTo((levo, dno)); pen.lineTo((levo, dno + debljina)); pen.lineTo((desno, dno + debljina)); pen.lineTo((desno, dno)); pen.closePath()
    g = pen.glyph(dropImpliedOnCurves=False); g.flags[0] |= 0x40 # konture se preklapaju
    t.setGlyphOrder(t.getGlyphOrder() + ['dcroat']); t['glyf']['dcroat'] = g; t['hmtx']['dcroat'] = (max(sirina, desno + 30), leva)
    for c in t['cmap'].tables:
        if c.isUnicode(): c.cmap.update({0x0110: 'Eth', 0x0111: 'dcroat'})
    t.save(f'assets/fonts/{put.split("/")[1]}.ttf')
