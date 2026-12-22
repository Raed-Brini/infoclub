import { typo, type Lang, type LevelId } from '../docs';
export interface Q { q: Record<Lang, string>; o: string[] | Record<Lang, string[]>; a: number; why: Record<Lang, string> }
const q = (fr: string, en: string, o: Q['o'], a: number, wfr: string, wen: string): Q => ({ q: { fr: typo(fr, 'fr'), en: typo(en, 'en') }, o, a, why: { fr: typo(wfr, 'fr'), en: typo(wen, 'en') } });
export const QUIZ: Record<LevelId, Q[]> = {
  '2ti': [
    q('Que vaut 29 MOD 6 ?', 'What is 29 MOD 6?', ['5', '4.83', '4'], 0, '29 = 6 × 4 + 5 : le reste est 5.', '29 = 6 × 4 + 5: the remainder is 5.'),
    q('En Python, que donne "4" + "3" ?', 'In Python, what does "4" + "3" give?', { fr: ['une erreur', '7', '"43"'], en: ['an error', '7', '"43"'] }, 2, 'Entre deux chaînes, + colle les textes.', 'Between two strings, + joins the text.'),
    q('Quel est le dernier indice de la chaîne ch ?', 'What is the last index of the string ch?', ['Long(ch)', 'Long(ch) - 1', 'Long(ch) + 1'], 1, 'Les indices commencent à 0.', 'Indices start at 0.'),
    q('Combien de tours fait « for i in range(2, 9) » ?', 'How many passes does "for i in range(2, 9)" make?', ['7', '8', '6'], 0, 'i va de 2 à 8 : 7 valeurs.', 'i goes from 2 to 8: 7 values.'),
    q('Quelle boucle convient à une saisie contrôlée ?', 'Which loop suits input validation?', ['Selon', 'Pour', "Répéter … Jusqu'à"], 2, 'Il faut lire la valeur au moins une fois.', 'The value must be read at least once.'),
    q('x = 15. Que vaut (x > 10) ET NON(x MOD 5 = 0) ?', 'x = 15. What is (x > 10) ET NON(x MOD 5 = 0)?', ['Vrai', 'Faux'], 1, '15 est multiple de 5, donc NON(…) est faux.', '15 is a multiple of 5, so NON(…) is false.'),
    q('Pour chercher le maximum de T, on initialise max à…', 'To find the maximum of T, start max at…', ['T[0]', 'T[n]', '0'], 0, 'Avec 0, on se trompe si toutes les valeurs sont négatives.', 'With 0, the result is wrong if every value is negative.'),
    q('Quelle balise crée une liste numérotée ?', 'Which tag creates a numbered list?', ['<li>', '<ul>', '<ol>'], 2, '<ol> : liste ordonnée. <ul> : liste à puces.', '<ol>: ordered list. <ul>: bulleted list.'),
  ],
  '3si': [
    q('Que signifie @ devant un paramètre ?', 'What does @ before a parameter mean?', { fr: ['passage par valeur', 'passage par référence', 'variable locale'], en: ['passed by value', 'passed by reference', 'local variable'] }, 1, "Le module peut modifier l'objet du programme appelant.", "The module can change the caller's object."),
    q('Que vaut PGCD(48, 18) ?', 'What is GCD(48, 18)?', ['3', '12', '6'], 2, '48 MOD 18 = 12, 18 MOD 12 = 6, 12 MOD 6 = 0.', '48 MOD 18 = 12, 18 MOD 12 = 6, 12 MOD 6 = 0.'),
    q('La recherche dichotomique exige un tableau…', 'Binary search requires an array that is…', { fr: ["d'entiers", 'trié', 'sans doublons'], en: ['made of integers', 'sorted', 'free of duplicates'] }, 1, "On élimine une moitié grâce à l'ordre.", 'The ordering is what rules out one half.'),
    q('1011 en base 2 vaut, en base 10…', '1011 in base 2 is, in base 10…', ['9', '11', '13'], 1, '8 + 0 + 2 + 1 = 11.', '8 + 0 + 2 + 1 = 11.'),
    q("Après le premier passage du tri à bulles (croissant), on est sûr que…", 'After the first pass of an ascending bubble sort, we are sure that…', { fr: ['le plus grand est à la fin', 'le tableau est trié', 'le plus petit est au début'], en: ['the largest is last', 'the array is sorted', 'the smallest is first'] }, 0, 'Le plus grand est échangé de proche en proche.', 'The largest is swapped along, cell by cell.'),
    q('En JavaScript, on lit le contenu d’un champ avec…', 'In JavaScript, read a field’s content with…', ['.text', '.innerHTML', '.value'], 2, '.innerHTML sert aux paragraphes et aux div.', '.innerHTML is for paragraphs and divs.'),
    q('Des boutons radio du même groupe partagent le même…', 'Radio buttons in the same group share the same…', ['id', 'name', 'value'], 1, "C'est name qui les rend exclusifs.", 'name is what makes them exclusive.'),
    q('Sans WHERE, la commande DELETE FROM LIVRE…', 'Without WHERE, DELETE FROM LIVRE…', { fr: ['supprime toutes les lignes', 'provoque une erreur', 'supprime la table'], en: ['deletes every row', 'raises an error', 'drops the table'] }, 0, 'La table reste, mais elle est vide.', 'The table stays, but it is empty.'),
  ],
  '4si': [
    q('Quel mode ajoute à la fin d’un fichier d’enregistrements ?', 'Which mode appends to a file of records?', ['"wb"', '"a"', '"ab"'], 2, 'Le b indique un fichier binaire ; "wb" effacerait tout.', 'The b means binary; "wb" would erase everything.'),
    q('Un module récursif doit absolument contenir…', 'A recursive module must contain…', { fr: ['une boucle', "un cas d'arrêt", 'un seul paramètre'], en: ['a loop', 'a base case', 'a single parameter'] }, 1, 'Sinon les appels ne finissent jamais.', 'Otherwise the calls never end.'),
    q('Pour n = 100, le premier pas du tri Shell est…', 'For n = 100, the first Shell sort gap is…', ['40', '121', '13'], 0, 'Suite 1, 4, 13, 40, 121 : 40 est le plus grand inférieur à 100.', 'Sequence 1, 4, 13, 40, 121: 40 is the largest below 100.'),
    q('Sur une matrice carrée d’ordre n, la diagonale secondaire est…', 'In a square matrix of order n, the secondary diagonal is…', ['M[i, n - i]', 'M[i, i]', 'M[i, n - 1 - i]'], 2, 'La somme des indices vaut n - 1.', 'The indices add up to n - 1.'),
    q('Combien de déplacements pour 4 disques aux tours de Hanoï ?', 'How many moves for 4 discs in the towers of Hanoi?', ['8', '15', '16'], 1, '2⁴ - 1 = 15.', '2⁴ - 1 = 15.'),
    q('Pour filtrer sur COUNT(*), on utilise…', 'To filter on COUNT(*), use…', ['HAVING', 'ORDER BY', 'WHERE'], 0, 'WHERE agit avant le regroupement, HAVING après.', 'WHERE acts before grouping, HAVING after.'),
    q('En PHP, on colle deux chaînes avec…', 'In PHP, join two strings with…', ['&', '+', '.'], 2, 'Le + fait une addition numérique.', '+ performs numeric addition.'),
    q('mysqli_num_rows s’applique à…', 'mysqli_num_rows applies to…', { fr: ['la connexion', "le résultat d'un SELECT", 'un UPDATE'], en: ['the connection', 'the result of a SELECT', 'an UPDATE'] }, 1, 'Pour UPDATE ou INSERT : mysqli_affected_rows.', 'For UPDATE or INSERT: mysqli_affected_rows.'),
  ],
};
