// Leçons. Étapes :
//  { t, … }                explication
//  { q, choix, r, e, … }   question à choix ; r = indice de la réponse, e = explication
//  { q, cible, e, … }      note à toucher sur le clavier (cl) ou le manche (gt) ; cible = numéro midi réel
//  { ex, g }               exercice généré (js/exercices.js)
// Décor : p = portée (js/portee.js), avec bouton d'écoute ; cl = clavier { de, a, marque } ; gt = manche { cases, marque } ; ac = [[nom, positions, doigts]] ; son = extrait à écouter sans le lire.
// k = affirmations contrôlées par les tests : int [a, b, nom], ton [armure, nom, mineur].
// Dans les textes : **gras**, [[écran|texte]] = lien interne, {signe} = signe musical.
const CL = { de: 60, a: 72, noms: true };
export const CHAPITRES = [
{ id: 'son', nom: 'Entendre d’abord', niv: 'Avant de lire, on écoute', lecons: [
  { id: 'son', nom: 'Ce qui fait un son', e: [
    { t: 'La musique est faite de sons et de silences. On décrit un son par quatre qualités : sa **hauteur** (grave ou aigu), sa **durée** (court ou long), son **intensité** (doux ou fort) et son **timbre** (la « couleur » de l’instrument).' },
    { t: 'La hauteur dépend de la vitesse de vibration, mesurée en hertz (Hz). Plus ça vibre vite, plus c’est aigu. Le la de référence vibre 440 fois par seconde. Quand la fréquence double, on entend la même note, plus aiguë : c’est l’**octave**.', son: { s: 'A3:b A4:b A5:b', bpm: 90 }, dit: 'Trois la, à 220, 440 et 880 Hz' },
    { q: 'Tu chantes une note, puis tu la chantes plus fort sans rien changer d’autre. Quelle qualité a changé ?', choix: ['La hauteur', 'L’intensité', 'Le timbre'], r: 1, e: 'Plus fort ou plus doux, c’est l’**intensité**. La hauteur reste la même.' },
    { ex: 'hauteur', g: 41 }, { ex: 'hauteur', g: 121 } ] },
  { id: 'notes', nom: 'Les sept notes et l’octave', e: [
    { t: 'Sept noms suffisent : **do, ré, mi, fa, sol, la, si**. Après le si, on recommence au do, une octave plus haut. Dis-les en montant, puis en descendant : la deuxième liste est aussi importante que la première.', cl: CL, son: { s: 'C4:n D4:n E4:n F4:n G4:n A4:n B4:n C5:b', bpm: 96 }, dit: 'La gamme de do' },
    { t: 'Les touches noires forment des groupes de deux et de trois. **Le do est toujours juste à gauche d’un groupe de deux.** C’est le seul repère à apprendre : tous les autres en découlent.', cl: { de: 60, a: 83, marque: { 60: 'do', 72: 'do' } } },
    { q: 'Touche un do.', cl: { de: 60, a: 71 }, cible: 60, classe: true, e: 'Le do est à gauche des deux touches noires.' },
    { q: 'Touche un fa.', cl: { de: 60, a: 71 }, cible: 65, classe: true, e: 'Le fa est à gauche du groupe de **trois** touches noires.' },
    { q: 'En descendant, quelle note vient juste après le sol ?', choix: ['la', 'fa', 'mi'], r: 1, e: 'En descendant : si, la, sol, **fa**, mi, ré, do.' } ] },
  { id: 'pulsation', nom: 'La pulsation et le tempo', e: [
    { t: 'La **pulsation** est le battement régulier que ton pied marque quand tu écoutes une chanson. Elle continue même quand personne ne joue. Le rythme, lui, se pose par-dessus : ce sont les sons longs et courts.' },
    { t: 'La vitesse de la pulsation s’appelle le **tempo**. On la mesure en battements par minute (bpm). À 60, il y a un battement par seconde. Écoute et marque la pulsation du pied.', son: { s: 'C4:n C4:n C4:n D4:n E4:b D4:b C4:n E4:n D4:n D4:n C4:r', bpm: 84, clics: true, mesure: '4/4' }, dit: 'Un air avec sa pulsation, à 84 bpm' },
    { q: 'À 120 bpm, combien y a-t-il de battements en une seconde ?', choix: ['Un', 'Deux', 'Quatre'], r: 1, e: '120 battements en 60 secondes, soit **deux** par seconde.' },
    { t: 'Le [[metronome|métronome]] de l’application donne la pulsation. Règle-le lentement : jouer lentement et en place est plus utile que jouer vite et irrégulier.' } ] } ] },
{ id: 'hauteurs', nom: 'Lire les hauteurs', niv: 'La portée, les clés, les altérations', lecons: [
  { id: 'portee', nom: 'La portée et la clé de sol', e: [
    { t: 'La **portée** a cinq lignes et quatre interlignes, comptés de bas en haut. Plus une note est placée haut, plus elle est aiguë. On écrit sur les lignes et entre les lignes.', p: { s: 'E4:r F4:r G4:r A4:r B4:r', txt: ['ligne', 'inter.', 'ligne', 'inter.', 'ligne'] } },
    { t: 'Sans clé, une portée ne donne pas de nom aux notes. La **clé de sol** s’enroule autour de la deuxième ligne : la note posée sur cette ligne est un **sol**.', p: { s: 'G4:r', txt: ['sol'] } },
    { t: 'À partir du sol, on avance d’un nom à chaque ligne ou interligne : au-dessus vient la, au-dessous vient fa.', p: { s: 'F4:r G4:r A4:r', txt: ['fa', 'sol', 'la'] } },
    { q: 'Comment s’appelle cette note, juste au-dessus du sol ?', p: { s: 'A4:r' }, choix: ['fa', 'la', 'si'], r: 1, e: 'Après le sol vient le **la**, dans le deuxième interligne.' } ] },
  { id: 'do-sol', nom: 'De do à sol', e: [
    { t: 'Voici les cinq premières notes. Le **do central** a sa propre petite ligne, sous la portée. Écoute en suivant des yeux, puis chante avec.', p: { s: 'C4:b D4:b E4:b F4:b G4:b', txt: ['do', 'ré', 'mi', 'fa', 'sol'] }, cl: { de: 60, a: 72, marque: { 60: 'do', 62: 'ré', 64: 'mi', 65: 'fa', 67: 'sol' } } },
    { t: 'Retiens deux repères : **do** sur la ligne ajoutée, **sol** sur la deuxième ligne. Pour les autres, compte à partir du repère le plus proche.', p: { s: 'C4:r G4:r', txt: ['do', 'sol'] } },
    { ex: 'sol', g: 31 }, { ex: 'sol', g: 41 }, { ex: 'sol', g: 71 }, { ex: 'clavier', g: 51 },
    { t: 'Tu lis déjà assez pour jouer une vraie mélodie. Essaie [[piece-au-clair|Au clair de la lune]] : l’application attend que tu touches la bonne note.' } ] },
  { id: 'octave', nom: 'Toute la portée', e: [
    { t: 'On continue de monter jusqu’au fa de la cinquième ligne, puis au sol posé dessus.', p: { s: 'G4:n A4:n B4:n C5:n D5:n E5:n F5:n G5:n', txt: ['sol', 'la', 'si', 'do', 'ré', 'mi', 'fa', 'sol'] } },
    { t: 'Les notes sur les **lignes**, de bas en haut : mi, sol, si, ré, fa.', p: { s: 'E4:r G4:r B4:r D5:r F5:r', txt: ['mi', 'sol', 'si', 'ré', 'fa'] } },
    { t: 'Les notes dans les **interlignes** : fa, la, do, mi.', p: { s: 'F4:r A4:r C5:r E5:r', txt: ['fa', 'la', 'do', 'mi'] } },
    { t: 'Compter depuis le bas dépanne, mais reste lent. Mieux vaut quelques repères sus par cœur (do central, sol de la clé, do du troisième interligne) et lire les autres par leur **distance** à ces repères.', p: { s: 'C4:r G4:r C5:r', txt: ['do', 'sol', 'do'] } },
    { ex: 'sol', g: 12 }, { ex: 'sol', g: 22 }, { ex: 'sol', g: 82 } ] },
  { id: 'fa', nom: 'La clé de fa', e: [
    { t: 'Les sons graves sortiraient de la portée en clé de sol. On utilise alors la **clé de fa** : ses deux points encadrent la quatrième ligne, celle du **fa**. C’est la clé de la main gauche du piano, de la basse et du violoncelle.', p: { cle: 'fa', s: 'F3:r', txt: ['fa'] } },
    { t: 'Le do central est cette fois **au-dessus** de la portée, sur une ligne ajoutée. En clé de sol, il est au-dessous : c’est la même touche du piano.', p: { cle: 'fa', s: 'C3:r F3:r C4:r', txt: ['do', 'fa', 'do central'] } },
    { t: 'Lignes, de bas en haut : sol, si, ré, fa, la. Interlignes : la, do, mi, sol.', p: { cle: 'fa', s: 'G2:r B2:r D3:r F3:r A3:r', txt: ['sol', 'si', 'ré', 'fa', 'la'] } },
    { ex: 'fa', g: 11 }, { ex: 'fa', g: 41 }, { ex: 'fa', g: 62 },
    { t: 'Si tu vises seulement la guitare, tu peux passer cette clé pour l’instant : la guitare s’écrit en clé de sol. Pour le piano, elle est indispensable.' } ] },
  { id: 'supplementaires', nom: 'Les lignes supplémentaires', e: [
    { t: 'Au-delà de la portée, on ajoute de petites lignes, juste pour la note concernée. On continue simplement la suite des noms.', p: { s: 'G5:r A5:r B5:r C6:r', txt: ['sol', 'la', 'si', 'do'] } },
    { t: 'De même vers le bas. Les notes les plus graves de la guitare s’écrivent ici, jusqu’au mi à trois lignes sous la portée.', p: { s: 'C4:r B3:r A3:r G3:r F3:r E3:r', txt: ['do', 'si', 'la', 'sol', 'fa', 'mi'] } },
    { ex: 'sol', g: 13 }, { ex: 'sol', g: 33 }, { ex: 'sol', g: 53 } ] },
  { id: 'alterations', nom: 'Dièse, bémol, bécarre', e: [
    { t: 'La plus petite distance entre deux touches voisines est le **demi-ton**. Deux demi-tons font un **ton**. Entre mi et fa, et entre si et do, il n’y a pas de touche noire : ces notes ne sont séparées que d’un demi-ton.', cl: { de: 60, a: 72, marque: { 64: 'mi', 65: 'fa', 71: 'si', 72: 'do' } }, k: { int: ['E4', 'F4', 'seconde mineure'] } },
    { t: 'Le **dièse** {d} monte la note d’un demi-ton. Le **bémol** {b} la descend d’un demi-ton. Le **bécarre** {n} annule l’un ou l’autre.', p: { s: 'F4:b F#4:b B4:b Bb4:b B4:b', txt: ['fa', 'fa dièse', 'si', 'si bémol', 'si'] } },
    { t: 'Une altération écrite devant une note vaut **jusqu’à la fin de la mesure**, pour toutes les notes de même nom et de même hauteur. La barre de mesure l’efface.', p: { mesure: '4/4', s: 'F#4:n G4:n F#4:n G4:n | F4:n G4:n F4:n G4:n |', txt: ['fa♯', 'sol', 'fa♯', 'sol', 'fa', 'sol', 'fa', 'sol'] } },
    { t: 'La touche noire entre fa et sol est un fa dièse ou un sol bémol selon le contexte. Au piano et à la guitare, c’est le même son : on parle de notes **enharmoniques**.', p: { s: 'F#4:r Gb4:r', txt: ['fa dièse', 'sol bémol'] }, cl: { de: 60, a: 72, marque: { 66: 'fa♯' } } },
    { q: 'Touche un si bémol.', p: { s: 'Bb4:r' }, cl: { de: 60, a: 72 }, cible: 70, e: 'Le si bémol est la touche juste à gauche du si.' },
    { ex: 'clavier', g: 13 } ] } ] },
{ id: 'rythme', nom: 'Lire le rythme', niv: 'Des figures simples aux mesures ternaires', lecons: [
  { id: 'figures', nom: 'Ronde, blanche, noire', e: [
    { t: 'La forme d’une note indique sa durée. La **noire** sert souvent d’unité : un temps. La **blanche** vaut deux noires. La **ronde** en vaut quatre.', p: { cle: 'rythme', mesure: '4/4', s: 'x:n x:n x:n x:n | x:b x:b | x:r ||', txt: ['1', '2', '3', '4', '1', '3', '1'], bpm: 80 } },
    { t: 'Une note longue ne se frappe qu’une fois, mais on **compte pendant qu’elle dure**. Compte à voix haute « 1, 2, 3, 4 » et frappe seulement au début de chaque note.', p: { cle: 'rythme', mesure: '4/4', s: 'x:b x:n x:n | x:n x:n x:b ||', txt: ['1 (2)', '3', '4', '1', '2', '3 (4)'], bpm: 72 } },
    { ex: 'durees', g: 21 }, { ex: 'durees', g: 91 },
    { q: 'Combien de noires tiennent dans une ronde ?', choix: ['Deux', 'Trois', 'Quatre'], r: 2, e: 'Une ronde vaut deux blanches, donc **quatre** noires.' },
    { t: 'Le rythme s’apprend avec le corps. Va [[frapper|frapper des rythmes]] au niveau débutant, quelques minutes par jour.' } ] },
  { id: 'mesure', nom: 'La mesure et son chiffrage', e: [
    { t: 'Les temps se regroupent en **mesures**, séparées par des barres. Le premier temps est le plus appuyé. Au début de la partition, le chiffre du **haut** dit combien il y a de temps, celui du **bas** quelle figure vaut un temps : **4 pour la noire**, 2 pour la blanche, 8 pour la croche.', p: { mesure: '4/4', s: 'C4:n E4:n G4:n E4:n | C4:b G4:b ||', txt: ['1', '2', '3', '4', '1', '3'] } },
    { t: 'À **3/4**, trois noires par mesure : c’est la valse. Écoute le premier temps, plus appuyé dans les clics.', p: { mesure: '3/4', s: 'C4:n E4:n E4:n | D4:n F4:n F4:n | C4:b. ||', clics: true, bpm: 110 } },
    { t: 'À **2/4**, deux noires par mesure : c’est la marche.', p: { mesure: '2/4', s: 'C4:n C4:n | G4:n G4:n | E4:n D4:n | C4:b ||', clics: true, bpm: 100 } },
    { ex: 'mesure', g: 11 }, { ex: 'mesure', g: 51 }, { ex: 'mesure', g: 102 } ] },
  { id: 'silences', nom: 'Les silences', e: [
    { t: 'À chaque figure correspond un silence de même durée. La **pause** (quatre temps) pend sous la quatrième ligne, la **demi-pause** (deux temps) est posée sur la troisième.', p: { s: 'r:r r:b', txt: ['pause', 'demi-pause'] } },
    { t: 'Le **soupir** vaut un temps et le **demi-soupir** un demi-temps.', p: { s: 'r:n r:c r:d', txt: ['soupir', 'demi-soupir', 'quart de soupir'] } },
    { t: 'Un silence se compte autant qu’une note : c’est là que l’on perd le plus souvent la pulsation. Garde le pied en mouvement.', p: { cle: 'rythme', mesure: '4/4', s: 'x:n r:n x:n r:n | x:n x:n r:b ||', txt: ['1', '(2)', '3', '(4)', '1', '2', '(3 4)'], clics: true, bpm: 76 } },
    { ex: 'durees', g: 41 }, { q: 'Une mesure à 4/4 contient une blanche et un soupir. Que manque-t-il ?', choix: ['Un temps', 'Deux temps', 'Rien'], r: 0, e: 'Blanche (2) et soupir (1) font 3 temps : il manque **un temps**.' } ] },
  { id: 'croches', nom: 'Les croches', e: [
    { t: 'La **croche** vaut un demi-temps : deux croches pour une noire. Seule, elle porte un crochet. À plusieurs, elles sont reliées par une barre.', p: { cle: 'rythme', mesure: '4/4', s: 'x:n x:n x:c x:c x:c x:c | x:n x:c x:c x:b ||', txt: ['1', '2', '3', 'et', '4', 'et', '1', '2', 'et', '3'], bpm: 72 } },
    { t: 'Compte « 1 et 2 et 3 et 4 et ». Le chiffre tombe avec le pied, le « et » quand le pied est en l’air.', p: { cle: 'rythme', mesure: '4/4', s: 'x:c x:c x:c x:c x:c x:c x:c x:c ||', txt: ['1', 'et', '2', 'et', '3', 'et', '4', 'et'], clics: true, bpm: 66 } },
    { ex: 'rythme', g: 11 }, { ex: 'rythme', g: 31 }, { ex: 'durees', g: 72 } ] },
  { id: 'point', nom: 'Le point et la liaison', e: [
    { t: 'Un **point** après une note ajoute la moitié de sa durée. La blanche pointée vaut 2 + 1 = 3 temps. La noire pointée vaut 1 temps et demi ; une croche la complète souvent.', p: { cle: 'rythme', mesure: '4/4', s: 'x:b. x:n | x:n. x:c x:n. x:c ||', txt: ['1 (2 3)', '4', '1 (2)', 'et', '3 (4)', 'et'], clics: true, bpm: 72 } },
    { t: 'La **liaison de prolongation** relie deux notes de même hauteur : on ne rejoue pas la seconde, on additionne les durées. Elle permet de passer par-dessus une barre de mesure.', p: { mesure: '4/4', s: 'E4:b G4:b~ | G4:n F4:n E4:b ||', bpm: 84, clics: true } },
    { t: 'Entre des notes différentes, la même courbe est une **liaison d’expression** (legato) : on joue les notes sans les séparer.' },
    { q: 'Combien de temps dure une blanche pointée ?', p: { cle: 'rythme', s: 'x:b.' }, choix: ['2 temps', '2 temps et demi', '3 temps'], r: 2, e: 'Deux temps, plus la moitié (un temps) : **3 temps**.' },
    { ex: 'durees', g: 13 }, { ex: 'rythme', g: 12 } ] },
  { id: 'doubles', nom: 'Les doubles croches', e: [
    { t: 'La **double croche** vaut un quart de temps : quatre pour une noire. Elle porte deux crochets ou deux barres. Tu peux les dire « ta-ka-di-mi ».', p: { cle: 'rythme', mesure: '4/4', s: 'x:n x:c x:c x:d x:d x:d x:d x:n ||', txt: ['1', '2', 'et', 'ta', 'ka', 'di', 'mi', '4'], clics: true, bpm: 60 } },
    { t: 'Elles se combinent avec la croche. Trois cellules reviennent partout : croche et deux doubles, deux doubles et croche, croche pointée et double.', p: { cle: 'rythme', mesure: '3/4', s: 'x:c x:d x:d x:d x:d x:c x:c. x:d ||', txt: ['ta', 'di', 'mi', 'ta', 'ka', 'di', 'ta', 'mi'], clics: true, bpm: 54 } },
    { ex: 'rythme', g: 13 }, { ex: 'rythme', g: 23 } ] },
  { id: 'ternaire', nom: 'Le 6/8 et les mesures ternaires', e: [
    { t: 'À **6/8**, la mesure contient six croches, groupées par trois. On ne bat pas six temps mais **deux**, chacun valant une noire pointée. Chaque temps se divise en trois : la mesure est **composée**, dite ternaire.', p: { cle: 'rythme', mesure: '6/8', s: 'x:c x:c x:c x:c x:c x:c | x:n. x:n. ||', txt: ['1', '', '', '2', '', '', '1', '2'], clics: true, bpm: 60 } },
    { t: 'Le balancement « long, court » (noire, croche) est typique des berceuses et des airs de marins.', p: { mesure: '6/8', s: 'C4:n D4:c E4:n F4:c | G4:n. C4:n. ||', clics: true, bpm: 60 } },
    { t: 'Le 3/4 contient aussi six croches, mais groupées **par deux** : trois temps binaires. Même durée, sensation différente.', p: { cle: 'rythme', mesure: '3/4', s: 'x:c x:c x:c x:c x:c x:c ||', txt: ['1', 'et', '2', 'et', '3', 'et'], clics: true, bpm: 90 } },
    { ex: 'mesure', g: 23 }, { ex: 'mesure', g: 43 },
    { t: 'Pour t’entraîner : [[piece-row|Row, Row, Row Your Boat]], écrit à 6/8.' } ] },
  { id: 'syncope', nom: 'Triolet, contretemps, syncope', e: [
    { t: 'Le **triolet** glisse trois croches à la place de deux. Un petit 3 le signale. Les trois notes sont égales : dis « tri-o-let » sur un temps.', p: { cle: 'rythme', mesure: '4/4', s: 'x:n x:c x:c x:ct x:ct x:ct x:n ||', txt: ['1', '2', 'et', 'tri', 'o', 'let', '4'], clics: true, bpm: 63 } },
    { t: 'Le **contretemps** place les notes sur les « et », avec un silence sur le temps. C’est l’accompagnement du ska ou de la polka.', p: { cle: 'rythme', mesure: '2/4', s: 'r:c x:c r:c x:c | r:c x:c r:c x:c ||', txt: ['(1)', 'et', '(2)', 'et', '(1)', 'et', '(2)', 'et'], clics: true, bpm: 76 } },
    { t: 'La **syncope** attaque sur une partie faible et se prolonge sur le temps suivant : l’accent se déplace. Elle est partout dans le jazz, la pop et la musique latine.', p: { cle: 'rythme', mesure: '2/4', s: 'x:c x:n x:c | x:n x:n ||', txt: ['1', 'et (2)', 'et', '1', '2'], clics: true, bpm: 72 } },
    { q: 'Où commence la deuxième note de cette mesure ?', p: { cle: 'rythme', mesure: '2/4', s: 'x:c x:n x:c ||' }, choix: ['Sur le temps 2', 'Sur le « et » du temps 1', 'Sur le « et » du temps 2'], r: 1, e: 'La première croche occupe la première moitié du temps 1 : la noire part sur le « **et** » et enjambe le temps 2.' } ] } ] },
{ id: 'partition', nom: 'Lire une partition', niv: 'Les autres signes et la méthode', lecons: [
  { id: 'signes', nom: 'Reprises, nuances, tempo', e: [
    { t: 'La **barre de reprise**, avec ses deux points, renvoie au début ou à la barre tournée dans l’autre sens. On joue le passage deux fois.', p: { mesure: '4/4', s: 'C4:n E4:n G4:n E4:n |: F4:n A4:n G4:b | E4:n D4:n C4:b :|' }, muet: true },
    { t: 'Les **nuances** règlent l’intensité, en italien : **p** (piano, doux), **mp**, **mf** (mezzo forte, moyennement fort), **f** (forte, fort). Un soufflet qui s’ouvre est un crescendo : de plus en plus fort. S’il se ferme, c’est un decrescendo.' },
    { t: 'Le **tempo** est donné par un chiffre (noire = 90) ou par un mot : **Adagio** (lent), **Andante** (allant), **Moderato** (modéré), **Allegro** (vif), **Presto** (très rapide). Ces mots décrivent un caractère : il n’existe pas de valeur officielle en bpm.' },
    { t: 'L’**articulation** : un point au-dessus ou au-dessous de la tête de note demande de détacher (staccato) ; un trait, de tenir la note ; le point d’orgue {orgue}, de suspendre la pulsation.' },
    { q: 'Que signifie « p » sous une portée ?', choix: ['Presto', 'Piano, doux', 'Pause'], r: 1, e: '**p** veut dire piano : doux. Une indication de vitesse serait écrite au-dessus de la portée.' } ] },
  { id: 'dechiffrer', nom: 'Déchiffrer : la méthode', e: [
    { t: 'Avant de jouer, regarde dans l’ordre : **la clé**, **l’armure**, **la mesure**, puis le rythme le plus serré. C’est lui qui fixe ton tempo de départ.', p: { mesure: '3/4', armure: 1, s: 'D4:n G4:c A4:c B4:n | A4:n F#4:n D4:n | G4:b. ||', bpm: 72 } },
    { t: 'Sépare les difficultés. D’abord **frappe le rythme** seul. Ensuite, **dis les noms** en rythme. Puis **chante**. Enfin, joue. Entendre la phrase avant de la jouer évite de chercher les notes au hasard.' },
    { t: 'Lis des **formes**, pas des points isolés : une suite qui monte, un saut, un motif répété. Regarde une note en avance.', p: { mesure: '4/4', s: 'C4:c D4:c E4:c F4:c G4:n E4:n | C4:n E4:n G4:b ||', txt: ['monte', '', '', '', '', '', 'saute'] } },
    { t: 'Ne t’arrête pas à chaque erreur : garde la pulsation et continue. Tu corrigeras au passage suivant, plus lentement.' },
    { q: 'Que faut-il régler en premier pour choisir son tempo ?', choix: ['Le passage au rythme le plus serré', 'La première mesure', 'La note la plus aiguë'], r: 0, e: 'Si le passage le plus serré tient, le reste tiendra aussi.' },
    { t: 'À toi : ouvre l’écran [[jouer|Jouer]], choisis une mélodie de niveau 1, écoute-la, puis joue-la à ton rythme.' } ] } ] },
{ id: 'gammes', nom: 'Intervalles et gammes', niv: 'Comprendre les distances entre les notes', lecons: [
  { id: 'intervalles', nom: 'Nommer un intervalle', e: [
    { t: 'Un **intervalle** est la distance entre deux notes. Pour le nommer, on compte les noms de notes, **la première et la dernière comprises**. De do à mi : do, ré, mi. Trois noms, donc une **tierce**.', p: { s: 'C4:b E4:b', txt: ['do', 'mi'] }, k: { int: ['C4', 'E4', 'tierce majeure'] } },
    { t: 'Dans l’ordre : unisson, seconde, tierce, quarte, quinte, sixte, septième, octave. Sur la portée, un intervalle **impair** (tierce, quinte, septième) va de ligne à ligne ou d’interligne à interligne.', p: { s: 'C4+D4:r C4+E4:r C4+F4:r C4+G4:r C4+A4:r C4+B4:r C4+C5:r', txt: ['2de', '3ce', '4te', '5te', '6te', '7e', '8ve'] } },
    { ex: 'intervalles', g: 11 }, { ex: 'intervalles', g: 41 }, { ex: 'intervalles', g: 71 },
    { t: 'Un intervalle peut aussi s’entendre. Écoute : la quinte sonne ouverte et stable, la seconde frotte.', p: { s: 'C4:b G4:b C4+G4:r C4:b D4:b C4+D4:r', txt: ['quinte', '', '', 'seconde', '', ''] } },
    { ex: 'oreille', g: 21 } ] },
  { id: 'qualites', nom: 'Majeur, mineur, juste', e: [
    { t: 'Deux tierces n’ont pas toujours la même taille. De do à mi, on compte 4 demi-tons : tierce **majeure**. De ré à fa, 3 demi-tons : tierce **mineure**.', p: { s: 'C4:b E4:b D4:b F4:b', txt: ['do', 'mi', 'ré', 'fa'] }, k: { int: ['D4', 'F4', 'tierce mineure'] } },
    { t: 'Les secondes, tierces, sixtes et septièmes sont **majeures** ou **mineures** (un demi-ton de moins). Les quartes, quintes et octaves sont **justes**. Un demi-ton de plus donne un intervalle **augmenté** ; la quinte juste réduite d’un demi-ton est **diminuée**.' },
    { t: 'En demi-tons : seconde majeure 2, tierce majeure 4, quarte juste 5, quinte juste 7, sixte majeure 9, septième majeure 11, octave 12.', cl: { de: 60, a: 72, marque: { 60: '0', 62: '2', 64: '4', 65: '5', 67: '7', 69: '9', 71: '11', 72: '12' } } },
    { q: 'Quel est cet intervalle ?', p: { s: 'E4:r G4:r' }, choix: ['Tierce majeure', 'Tierce mineure', 'Quarte juste'], r: 1, e: 'Mi, fa, sol : une tierce. Mi-fa (1) puis fa-sol (2) : 3 demi-tons, donc **mineure**.', k: { int: ['E4', 'G4', 'tierce mineure'] } },
    { ex: 'intervalles', g: 12 }, { ex: 'intervalles', g: 52 }, { ex: 'oreille', g: 12 } ] },
  { id: 'gamme-majeure', nom: 'La gamme majeure', e: [
    { t: 'Une **gamme majeure** suit toujours le même escalier : **ton, ton, demi-ton, ton, ton, ton, demi-ton**. En partant de do, on n’utilise que des touches blanches.', p: { s: 'C4:n D4:n E4:n F4:n G4:n A4:n B4:n C5:n', txt: ['1', '2', '3', '4', '5', '6', '7', '8'] }, cl: CL },
    { t: 'En partant de sol, il faut un **fa dièse** pour garder le même escalier. Écoute : c’est la même mélodie, plus haut.', p: { s: 'G4:n A4:n B4:n C5:n D5:n E5:n F#5:n G5:n', txt: ['sol', 'la', 'si', 'do', 'ré', 'mi', 'fa♯', 'sol'] } },
    { t: 'La première note est la **tonique** : le point de repos. La cinquième est la **dominante**, qui appelle la tonique. La septième, un demi-ton sous la tonique, est la **sensible**.', p: { s: 'C4:n G4:n B4:n C5:n', txt: ['tonique', 'dominante', 'sensible', 'tonique'] } },
    { q: 'Quelle altération faut-il dans la gamme de fa majeur ?', p: { s: 'F4:n G4:n A4:n Bb4:n C5:n D5:n E5:n F5:n' }, choix: ['fa dièse', 'si bémol', 'mi bémol'], r: 1, e: 'Entre le 3ᵉ et le 4ᵉ degré, il faut un demi-ton : de la à **si bémol**.', k: { ton: [-1, 'fa majeur'] } } ] },
  { id: 'armures', nom: 'Les armures', e: [
    { t: 'Plutôt que d’écrire le dièse à chaque fa, on le place une fois après la clé : c’est l’**armure**. Elle vaut pour toutes les octaves, tout le morceau.', p: { armure: 1, s: 'G4:n A4:n B4:n C5:n D5:n E5:n F#5:n G5:n', txt: ['sol', 'la', 'si', 'do', 'ré', 'mi', 'fa♯', 'sol'] }, k: { ton: [1, 'sol majeur'] } },
    { t: 'Les dièses arrivent toujours dans l’ordre **fa, do, sol, ré, la, mi, si**. Règle : le dernier dièse est la sensible, donc la tonique majeure est un demi-ton au-dessus.', p: { armure: 3, s: 'A4:r', txt: ['la majeur'], mini: 150 }, k: { ton: [3, 'la majeur'] } },
    { t: 'Les bémols arrivent dans l’ordre inverse : **si, mi, la, ré, sol, do, fa**. Règle : l’avant-dernier bémol donne la tonique majeure. Un seul bémol : fa majeur.', p: { armure: -3, s: 'Eb4:r', txt: ['mi bémol majeur'], mini: 170 }, k: { ton: [-3, 'mi bémol majeur'] } },
    { ex: 'armures', g: 11 }, { ex: 'armures', g: 32 }, { ex: 'armures', g: 62 } ] },
  { id: 'gamme-mineure', nom: 'Les gammes mineures', e: [
    { t: 'Chaque gamme majeure a une **relative mineure**, une tierce mineure plus bas, avec la même armure. Celle de do majeur est **la mineur**. En voici la forme **naturelle**.', p: { s: 'A3:n B3:n C4:n D4:n E4:n F4:n G4:n A4:n', txt: ['la', 'si', 'do', 'ré', 'mi', 'fa', 'sol', 'la'] }, k: { ton: [0, 'la mineur', true] } },
    { t: 'Pour retrouver une sensible, on élève souvent la septième note : c’est la gamme mineure **harmonique**, avec son écart caractéristique entre fa et sol dièse.', p: { s: 'A3:n B3:n C4:n D4:n E4:n F4:n G#4:n A4:n', txt: ['la', 'si', 'do', 'ré', 'mi', 'fa', 'sol♯', 'la'] } },
    { t: 'La forme **mélodique** élève aussi la sixte en montant, pour adoucir cet écart. En descendant, on revient en général à la forme naturelle.', p: { s: 'A3:n B3:n C4:n D4:n E4:n F#4:n G#4:n A4:n', txt: ['la', 'si', 'do', 'ré', 'mi', 'fa♯', 'sol♯', 'la'] } },
    { q: 'Quelle est la relative mineure de sol majeur ?', p: { armure: 1, s: 'G4:r', mini: 120 }, choix: ['mi mineur', 'la mineur', 'si mineur'], r: 0, e: 'Une tierce mineure sous sol : **mi**. Les deux tonalités ont un fa dièse à la clé.', k: { ton: [1, 'mi mineur', true] } },
    { t: 'Comment choisir entre les deux ? Regarde la dernière note de basse, et cherche la sensible altérée (ici ré dièse pour mi mineur).' } ] } ] },
{ id: 'accords', nom: 'Les accords', niv: 'La base de l’accompagnement', lecons: [
  { id: 'accords', nom: 'L’accord de trois sons', e: [
    { t: 'Un **accord** se construit en empilant des tierces : une note sur deux. Do, mi, sol : c’est l’accord de **do majeur**. La note de départ est la **fondamentale** ; viennent ensuite la tierce et la quinte.', p: { s: 'C4:n E4:n G4:n C4+E4+G4:b.', txt: ['do', 'mi', 'sol', ''] }, cl: { de: 60, a: 72, marque: { 60: 'do', 64: 'mi', 67: 'sol' } } },
    { t: 'La tierce fait la couleur. Do, mi, sol : tierce majeure, accord **majeur**. Do, mi bémol, sol : tierce mineure, accord **mineur**. Une seule note change, d’un demi-ton.', p: { s: 'C4+E4+G4:b C4+Eb4+G4:b', txt: ['majeur', 'mineur'], bpm: 60 }, k: { int: ['C4', 'Eb4', 'tierce mineure'] } },
    { ex: 'mode', g: 11 }, { ex: 'mode', g: 31 }, { ex: 'mode', g: 61 }, { ex: 'accords', g: 21 } ] },
  { id: 'chiffrage', nom: 'Lire une grille d’accords', e: [
    { t: 'Les chansonniers utilisent les lettres anglo-saxonnes : **A** la, **B** si, **C** do, **D** ré, **E** mi, **F** fa, **G** sol. Une lettre seule est un accord majeur ; un petit **m** le rend mineur. **Am** est la mineur.', ac: [['C (do)', 'x32010', '032010'], ['Am (la mineur)', 'x02210', '002310']] },
    { t: 'Attention : en allemand, B désigne le si bémol et H le si. Dans les partitions françaises et américaines, B est bien le si.' },
    { q: 'Que veut dire « Em » ?', choix: ['mi majeur', 'mi mineur', 'fa mineur'], r: 1, e: 'E est **mi**, et m veut dire **mineur**.' },
    { q: 'Quel accord joue-t-on pour « G » ?', choix: ['sol majeur', 'la majeur', 'sol mineur'], r: 0, e: '**G** est sol. Sans « m », l’accord est majeur.' },
    { t: 'Un 7 ajoute une septième mineure : **G7** est sol, si, ré, fa. Il crée une tension qui se résout sur do.', p: { s: 'G4+B4+D5+F5:b C4+E4+G4+C5:b', txt: ['G7', 'C'], bpm: 60 }, k: { int: ['G4', 'F5', 'septième mineure'] } } ] },
  { id: 'degres', nom: 'Les accords d’une tonalité', e: [
    { t: 'Construis un accord sur chaque note de la gamme de do, avec les seules notes de la gamme. On les numérote en chiffres romains : ce sont les **degrés**.', p: { s: 'C4+E4+G4:n D4+F4+A4:n E4+G4+B4:n F4+A4+C5:n G4+B4+D5:n A4+C5+E5:n B4+D5+F5:n', txt: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], bpm: 60 } },
    { t: 'En majeur, les degrés **I, IV et V** sont majeurs ; II, III et VI sont mineurs ; VII est diminué. I est le repos, V la tension, IV le départ.' },
    { t: 'Avec I, IV et V, on accompagne une foule de chansons. En do : do, fa et sol. Écoute la suite I, IV, V, I.', p: { mesure: '4/4', s: 'C4+E4+G4:b C4+F4+A4:b | B3+D4+G4:b C4+E4+G4:b ||', txt: ['I', 'IV', 'V', 'I'], bpm: 72 } },
    { q: 'En sol majeur, quel est l’accord du cinquième degré ?', choix: ['do majeur', 'ré majeur', 'mi mineur'], r: 1, e: 'Sol, la, si, do, **ré** : le cinquième degré est ré, et l’accord est majeur (ré, fa dièse, la).' } ] },
  { id: 'renversements', nom: 'Les renversements', e: [
    { t: 'Un accord garde son nom si l’on change l’ordre de ses notes. Fondamentale à la basse : **état fondamental**. Tierce à la basse : **premier renversement**. Quinte à la basse : **second renversement**.', p: { s: 'C4+E4+G4:b E4+G4+C5:b G4+C5+E5:b', txt: ['fondamental', '1er', '2nd'], bpm: 66 } },
    { t: 'Au piano, ils évitent de grands déplacements de la main : d’un accord au suivant, on garde les notes communes. Sur une grille, **C/E** signifie « do majeur, mi à la basse ».' },
    { t: 'Pour identifier un accord renversé, réordonne ses notes en tierces : la plus grave de l’empilement est la fondamentale.' },
    { ex: 'accords', g: 13 }, { ex: 'accords', g: 33 } ] } ] },
{ id: 'instrument', nom: 'Vers l’instrument', niv: 'Accessible dès que tu lis de do à sol', lecons: [
  { id: 'piano', nom: 'Premiers pas au piano', e: [
    { t: 'Au piano, on lit deux portées à la fois, réunies par une accolade : la **main droite** en clé de sol en général, la **main gauche** en clé de fa. Le do central est au milieu.', cl: { de: 48, a: 72, marque: { 48: 'do', 60: 'do', 72: 'do' } } },
    { t: 'Les doigts sont numérotés de **1 (pouce) à 5 (auriculaire)**, aux deux mains. En position de do, le pouce droit est sur do et le petit doigt sur sol : un doigt par touche.', p: { s: 'C4:n D4:n E4:n F4:n G4:b', txt: ['1', '2', '3', '4', '5'] }, cl: { de: 60, a: 72, marque: { 60: '1', 62: '2', 64: '3', 65: '4', 67: '5' } } },
    { t: 'À la main gauche, c’est l’inverse : l’auriculaire (5) est sur le do grave et le pouce (1) sur le sol.', p: { cle: 'fa', s: 'C3:n D3:n E3:n F3:n G3:b', txt: ['5', '4', '3', '2', '1'] }, cl: { de: 48, a: 60, marque: { 48: '5', 50: '4', 52: '3', 53: '2', 55: '1' } } },
    { ex: 'clavier', g: 21 }, { ex: 'clavier', g: 31 },
    { t: 'Joue maintenant [[piece-cinq-notes|Cinq notes]], puis [[piece-ode|l’Ode à la joie]]. Si tu as un vrai clavier et un micro, l’application peut t’écouter.' } ] },
  { id: 'guitare', nom: 'Premiers pas à la guitare', e: [
    { t: 'La guitare a six cordes. De la plus grave (corde 6, la plus grosse) à la plus aiguë (corde 1) : **mi, la, ré, sol, si, mi**. Ici, la corde 1 est dessinée en haut, comme sur une tablature.', gt: { cases: 4 }, son: { s: 'E3:n A3:n D4:n G4:n B4:n E5:b', bpm: 80, decale: -12, timbre: 'guitare' }, dit: 'Les six cordes, du grave à l’aigu' },
    { t: 'Chaque **case** monte d’un demi-ton. Une même note se trouve donc à plusieurs endroits : le si de la corde 2 à vide est aussi en case 4 de la corde 3.', gt: { cases: 4, marque: { '2-0': 'si', '3-4': 'si' } } },
    { t: 'La guitare s’écrit en clé de sol, mais **sonne une octave plus bas** que la même note au piano. C’est une convention qui évite trop de lignes supplémentaires.', p: { s: 'E3:r A3:r D4:r G4:r B4:r E5:r', txt: ['6', '5', '4', '3', '2', '1'] } },
    { t: 'Les premières notes sur les cordes 1 et 2 : si, do, ré, puis mi, fa, sol. Main gauche : 1 est l’index, 4 l’auriculaire. En première position, le doigt porte le numéro de la case.', p: { s: 'B4:n C5:n D5:n E5:n F5:n G5:n', txt: ['si', 'do', 'ré', 'mi', 'fa', 'sol'], decale: -12, timbre: 'guitare' }, gt: { cases: 4, marque: { '2-0': 'si', '2-1': 'do', '2-3': 'ré', '1-0': 'mi', '1-1': 'fa', '1-3': 'sol' } } },
    { ex: 'manche', g: 11 }, { ex: 'manche', g: 31 },
    { t: 'Avant de jouer, accorde-toi avec l’[[accordeur|accordeur]].' } ] },
  { id: 'tablature', nom: 'Tablature et diagrammes d’accords', e: [
    { t: 'La **tablature** dessine les six cordes, la plus aiguë en haut. Le chiffre est le numéro de la **case**, et 0 une corde à vide. Elle dit où mettre les doigts, mais rarement la durée des notes : c’est pourquoi la portée reste utile.', gt: { cases: 4, marque: { '5-3': '3', '4-2': '2', '3-0': '0' } } },
    { q: 'Sur une tablature, que veut dire un 3 sur la ligne du bas ?', choix: ['Troisième doigt', 'Corde 3', 'Case 3 de la corde la plus grave'], r: 2, e: 'La ligne du bas est la corde 6. Le chiffre indique la case : **case 3**, un sol.' },
    { t: 'Un **diagramme d’accord** montre le manche debout, corde grave à gauche. Une croix : ne pas jouer la corde. Un rond : corde à vide. Le chiffre est celui du doigt. Touche un accord pour l’entendre.', ac: [['Em', '022000', '023000'], ['Am', 'x02210', '002310'], ['C', 'x32010', '032010'], ['G', '320003', '210003'], ['D', 'xx0232', '000132'], ['E', '022100', '023100']] },
    { q: 'Sur ces diagrammes, que signifie la croix au-dessus d’une corde ?', ac: [['D', 'xx0232', '000132']], choix: ['On ne la joue pas', 'On la joue à vide', 'On la joue fort'], r: 0, e: 'La **croix** exclut la corde. Le rond indique une corde à vide.' } ] },
  { id: 'choisir', nom: 'Choisir et commencer', e: [
    { t: 'N’attends pas d’avoir « fini » le solfège pour toucher un instrument. Lecture, oreille et geste progressent mieux ensemble : dès que tu lis de do à sol, joue. Les études sur le sujet sont citées dans [[progres|Mes progrès]].' },
    { t: '**Piano** : chaque note a une seule touche, ce qui rend la lecture plus directe. En contrepartie, il faut lire deux portées et rendre les deux mains indépendantes.' },
    { t: '**Guitare** : quelques accords suffisent pour accompagner des chansons, et l’instrument se transporte. En contrepartie, une même note existe à plusieurs endroits, et le bout des doigts est sensible au début.' },
    { t: '**Autre instrument** : la plupart se lisent en clé de sol ou de fa. Certains sont **transposeurs** : quand une clarinette en si bémol lit un do, on entend un si bémol. L’alto utilise la clé d’ut.' },
    { t: 'Une application ne voit ni ta posture ni tes gestes. Quelques cours avec un professeur au début évitent des crispations difficiles à corriger ensuite.' },
    { q: 'Quelle habitude aide le plus pour commencer ?', choix: ['Une longue séance le dimanche', 'De courtes séances fréquentes', 'Finir toute la théorie avant de jouer'], r: 1, e: 'Répartir le travail aide à retenir : mieux vaut **un peu chaque jour**.' } ] } ] },
];
export const LECONS = CHAPITRES.flatMap(c => c.lecons);
