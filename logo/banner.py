"""Banner de Android TV (320 x 180): el símbolo del icono y el nombre."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
aqui = Path(__file__).parent; k = 4
b = Image.new('RGB', (320 * k, 180 * k), '#000000')
i = Image.open(aqui.parent / 'pc' / 'icono.png').convert('RGBA').resize((96 * k, 96 * k), Image.LANCZOS)
b.paste(i, (30 * k, 42 * k), i)
f = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 25 * k)
ImageDraw.Draw(b).text((142 * k, 90 * k), 'SimplyMusic', font=f, fill='#ffffff', anchor='lm')
b.resize((640, 360), Image.LANCZOS).save(aqui.parent / 'movil/app/src/tv/res/drawable-nodpi/banner.png')
