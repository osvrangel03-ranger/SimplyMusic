# Imprime el trazo SVG del símbolo. Desde la 1.6.3 lo dibuja pc/icono.py, que también lo pone en la portada (pc/pagina.js).
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pc'))
import icono
print(icono.trazo())
