# Extrait de la police Bravura (OFL 1.1) les signes utiles, en tracés SVG : 10 unités par interligne.
# Usage : python3 outils/glyphes.py Bravura.otf   (pip install fonttools)
import json,sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
f=TTFont(sys.argv[1]);cm=f.getBestCmap();gs=f.getGlyphSet()
N=dict(sol=0xE050,fa=0xE062,ronde=0xE0A2,blanche=0xE0A3,noire=0xE0A4,croche=0xE240,croche_=0xE241,double=0xE242,double_=0xE243,b=0xE260,n=0xE261,d=0xE262,pr=0xE4E3,pb=0xE4E4,pn=0xE4E5,pc=0xE4E6,pd=0xE4E7,point=0xE1E7,orgue=0xE4C0,p=0xE520,m=0xE521,f=0xE522,**{'c%d'%i:0xE080+i for i in range(10)})
out={}
for k,c in N.items():
  g=gs[cm[c]];p=SVGPathPen(gs,ntos=lambda v:('%.2f'%v).rstrip('0').rstrip('.').replace('-0.','-.').removeprefix('0') or '0');g.draw(TransformPen(p,(.04,0,0,-.04,0,0)));out[k]=[round(g.width*.04,2),p.getCommands()]
entete='''// Fichier généré par outils/glyphes.py : tracés extraits de la police musicale de Steinberg (voir LICENCE-OFL.txt).
// signe : [largeur, tracé], 10 unités par interligne.
export const SIGNES = '''
open('vendor/gravure/signes.js','w').write(entete+json.dumps(out,separators=(',',':')).replace('],','],\n')+';\n')
