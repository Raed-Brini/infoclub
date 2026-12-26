// Step-by-step films of the algorithms taught in the lessons.
// Every step names the line of the lesson's pseudocode it runs ("at"), so the page can light it up.
export type Say = [fr: string, en: string];
export interface Cell { id: number; v: string }
export interface Row { name: string; ball: boolean; cells: (Cell | null)[]; ptr: string[]; look: number[]; best: number[]; done: number[]; off: number[]; held: number; cuts: number[]; labels?: string[]; at: Record<string, number> }
export interface Grid { name: string; cells: string[][]; look: string[]; done: string[] }
export interface Call { call: string; does: string; gives: string }
export interface Frame { at: string; say: Say; vars: [string, string][]; rows: Row[]; grid?: Grid; stack?: Call[]; bars?: { name: string; v: number }[]; trace?: { head: string[]; rows: string[][] }; plot?: { b: number; n: number; k: number } }
export interface Param { key: string; label: Say; kind: 'list' | 'int' | 'text'; def: string; min?: number; max?: number; len?: [number, number]; sorted?: boolean; caps?: boolean }
type Input = Record<string, any>;
export interface Algo { id: string; name: Say; block: string; params: Param[]; film: (q: Input, f: Film) => void }

let uid = 0;
const cell = (v: unknown): Cell => ({ id: uid++, v: String(v) });
export class Film {
  frames: Frame[] = []; v: Record<string, unknown> = {}; rows: Row[] = [];
  grid?: Grid; stack?: Call[]; bars?: Frame['bars']; trace?: Frame['trace']; plot?: Frame['plot'];
  row(name: string, vals: unknown[], ptr: string[] = [], ball = false): Row {
    const r: Row = { name, ball, cells: vals.map(x => (x === null ? null : cell(x))), ptr, look: [], best: [], done: [], off: [], held: -1, cuts: [], at: {} };
    this.rows.push(r); return r;
  }
  s(at: string, fr: string, en: string) {
    const vars = Object.entries(this.v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, typeof x === 'string' ? `"${x}"` : x === true ? 'Vrai' : x === false ? 'Faux' : String(x)] as [string, string]);
    for (const r of this.rows) r.at = Object.fromEntries(r.ptr.map(p => [p, this.v[p]]).filter(([, x]) => typeof x === 'number' && x >= 0 && x < r.cells.length)) as Record<string, number>;
    this.frames.push(structuredClone({ at, say: [fr, en], vars, rows: this.rows, grid: this.grid, stack: this.stack, bars: this.bars, trace: this.trace, plot: this.plot }));
    for (const r of this.rows) { r.look = []; } // what is looked at lasts one step
    if (this.grid) this.grid.look = [];
  }
}
const upTo = (n: number, from = 0) => Array.from({ length: Math.max(0, n - from) }, (_, i) => i + from);
const swap = <T,>(a: T[], i: number, j: number) => { [a[i], a[j]] = [a[j], a[i]]; };
const yes = (b: boolean): Say => (b ? ['oui', 'yes'] : ['non', 'no']);
const list = (def: string, o: Partial<Param> = {}): Param => ({ key: 'T', label: ['T', 'T'], kind: 'list', def, min: 0, max: 99, len: [2, 8], ...o });
const int = (key: string, def: number, min: number, max: number): Param => ({ key, label: [key, key], kind: 'int', def: String(def), min, max });
const text = (key: string, def: string, len: [number, number], caps = false): Param => ({ key, label: [key, key], kind: 'text', def, len, caps });
const DIGITS = '0123456789ABCDEF';
const round = (x: number, d = 4) => Number(x.toFixed(d));

export const ALGOS: Record<string, Algo[]> = {
  '2ti-info-c3': [
    { id: 'somme', name: ['La boucle Pour : une somme', 'The For loop: a sum'], block: 'Algorithme Somme', params: [int('n', 5, 1, 8)], film: ({ n }, f) => {
      const r = f.row('i', upTo(n + 1, 1)); f.v = { n }; f.s('Lire(n)', `n vaut ${n}.`, `n is ${n}.`);
      let s = 0; f.v.s = s; f.s('s <- 0', 'La somme commence à 0.', 'The sum starts at 0.');
      for (let i = 1; i <= n; i++) {
        f.v.i = i; r.look = [i - 1]; f.s('Pour i de 1', `Tour ${i} : i vaut ${i}.`, `Pass ${i}: i is ${i}.`);
        r.look = [i - 1]; const old = s; s += i; f.v.s = s; f.s('s <- s + i', `${old} + ${i} = ${s}`, `${old} + ${i} = ${s}`); r.done.push(i - 1);
      }
      f.s('Écrire(', `i a pris toutes les valeurs de 1 à ${n}. On affiche ${s}.`, `i has taken every value from 1 to ${n}. The answer is ${s}.`);
    } },
    { id: 'chiffres', name: ['La boucle Tant que : compter les chiffres', 'The While loop: counting digits'], block: 'Algorithme NbChiffres', params: [int('n', 2026, 1, 9999999)], film: ({ n }, f) => {
      const all = String(n).split(''), r = f.row('n', all); f.v = { n }; f.s('Lire(n)', `n vaut ${n}.`, `n is ${n}.`);
      let nb = 0; f.v.nb = nb; f.s('nb <- 0', 'Le compteur commence à 0.', 'The counter starts at 0.');
      for (;;) {
        f.s('Tant que n != 0', n ? `${n} est différent de 0 : on entre dans la boucle.` : 'n vaut 0 : la boucle s\'arrête.', n ? `${n} is not 0: enter the loop.` : 'n is 0: the loop stops.');
        if (!n) break;
        const last = all.length - 1 - nb; r.look = [last]; f.v.nb = ++nb; f.s('nb <- nb + 1', `Un chiffre de plus : nb = ${nb}.`, `One more digit: nb = ${nb}.`);
        const old = n; n = Math.floor(n / 10); f.v.n = n; r.off.push(last); f.s('n <- n DIV 10', `${old} DIV 10 = ${n} : le dernier chiffre disparaît.`, `${old} DIV 10 = ${n}: the last digit goes away.`);
      }
      f.s('Écrire(nb', `Il y a ${nb} chiffre${nb > 1 ? 's' : ''}.`, `There ${nb > 1 ? 'are' : 'is'} ${nb} digit${nb > 1 ? 's' : ''}.`);
    } },
    { id: 'saisie', name: ['La boucle Répéter : la saisie contrôlée', 'The Repeat loop: checking the input'], block: 'Répéter', params: [list('25, -3, 14', { key: 'q', label: ['notes tapées', 'marks typed'], min: -99, max: 99, len: [1, 7] })], film: ({ q }, f) => {
      const r = f.row('clavier', q);
      for (let k = 0; ; k++) {
        f.s('Écrire("Note', k ? 'On redemande la note.' : 'On demande une note. Le bloc s\'exécute au moins une fois.', k ? 'Ask for the mark again.' : 'Ask for a mark. The block runs at least once.');
        if (k === q.length) { f.s('Lire(note)', 'Le programme attend encore une note correcte.', 'The program is still waiting for a valid mark.'); return; }
        const x = q[k], good = x >= 0 && x <= 20; r.look = [k]; f.v.note = x; f.s('Lire(note)', `L'élève tape ${x}.`, `The student types ${x}.`);
        r.look = [k]; if (good) r.done = [k]; else r.off.push(k);
        f.s('Jusqu\'à', good ? `${x} est entre 0 et 20 : la condition est vraie, on sort.` : `${x} n'est pas entre 0 et 20 : on recommence.`, good ? `${x} is between 0 and 20: the condition is true, leave the loop.` : `${x} is not between 0 and 20: start again.`);
        if (good) return;
      }
    } },
    { id: 'voyelles', name: ['Parcourir une chaîne : les voyelles', 'Scanning a string: the vowels'], block: 'Algorithme Voyelles', params: [text('ch', 'INFORMATIQUE', [1, 12], true)], film: ({ ch }, f) => {
      const r = f.row('ch', [...ch], ['i']); let v = 0; f.v = { v }; f.s('v <- 0', 'Aucune voyelle pour le moment.', 'No vowel so far.');
      for (let i = 0; i < ch.length; i++) {
        f.v.i = i; const is = 'AEIOUY'.includes(ch[i]); r.look = [i]; f.s('Si Pos(ch[i]', `« ${ch[i]} » est dans "AEIOUY" ? ${yes(is)[0]}.`, `Is "${ch[i]}" in "AEIOUY"? ${yes(is)[1]}.`);
        if (is) { r.done.push(i); f.v.v = ++v; f.s('v <- v + 1', `Une voyelle de plus : v = ${v}.`, `One more vowel: v = ${v}.`); }
      }
      f.v.i = undefined; f.s('Écrire(v', `Le mot contient ${v} voyelle(s).`, `The word contains ${v} vowel(s).`);
    } },
  ],
  '2ti-info-c4': [
    { id: 'max', name: ['Chercher le maximum', 'Finding the maximum'], block: 'max <- T[0]', params: [list('12, 7, 15, 9, 18')], film: ({ T }, f) => {
      const r = f.row('T', T, ['i'], true); let m = 0; f.v = { max: T[0] }; r.best = [0]; f.s('max <- T[0]', `On suppose que le premier est le plus grand : max = ${T[0]}.`, `Assume the first one is the largest: max = ${T[0]}.`);
      for (let i = 1; i < T.length; i++) {
        f.v.i = i; const up = T[i] > T[m]; r.look = [i]; f.s('Si T[i] > max', `${T[i]} > ${T[m]} ? ${yes(up)[0]}.`, `${T[i]} > ${T[m]}? ${yes(up)[1]}.`);
        if (up) { m = i; r.best = [i]; f.v.max = T[i]; f.s('max <- T[i]', `Nouveau maximum : ${T[i]}.`, `New maximum: ${T[i]}.`); }
      }
      f.v.i = undefined; r.best = []; r.done = [m]; f.s('Fin Pour', `Tout le tableau est lu : le maximum est ${T[m]}.`, `The whole array has been read: the maximum is ${T[m]}.`);
    } },
  ],
  '3si-algo-c1': [
    { id: 'inserer', name: ['Insérer dans un tableau', 'Inserting into an array'], block: 'Procédure Inserer', params: [list('4, 9, 2, 7, 5', { len: [1, 7] }), int('x', 6, 0, 99), int('p', 2, 0, 7)], film: ({ T, x, p }, f) => {
      const n = T.length; p = Math.min(p, n); const r = f.row('T', [...T, null], ['i', 'p']); f.v = { n, x, p }; f.s('Procédure', `On veut mettre ${x} à la position ${p}. La dernière case est libre.`, `We want ${x} at position ${p}. The last cell is free.`);
      for (let i = n; i > p; i--) {
        f.v.i = i; r.look = [i - 1]; f.s('Pour i de n', `i = ${i} : on part de la fin.`, `i = ${i}: start from the end.`);
        r.cells[i] = r.cells[i - 1]; r.cells[i - 1] = null; r.look = [i]; f.s('T[i] <- T[i - 1]', `${T[i - 1]} se décale d'une case vers la droite.`, `${T[i - 1]} moves one cell to the right.`);
      }
      f.v.i = undefined; r.cells[p] = cell(x); r.done = [p]; f.s('T[p] <- x', `La case ${p} est libre : on y met ${x}.`, `Cell ${p} is free: put ${x} there.`);
      f.v.n = n + 1; f.s('n <- n + 1', `Le tableau a maintenant ${n + 1} éléments.`, `The array now has ${n + 1} elements.`);
    } },
    { id: 'supprimer', name: ['Supprimer d\'un tableau', 'Deleting from an array'], block: 'Procédure Supprimer', params: [list('4, 9, 6, 2, 7'), int('p', 1, 0, 7)], film: ({ T, p }, f) => {
      const n = T.length; p = Math.min(p, n - 1); const r = f.row('T', T, ['i', 'p']); f.v = { n, p }; r.best = [p]; f.s('Procédure', `On veut supprimer ${T[p]}, à la position ${p}.`, `We want to delete ${T[p]}, at position ${p}.`); r.best = [];
      for (let i = p; i < n - 1; i++) {
        f.v.i = i; r.look = [i + 1]; f.s('Pour i de p', `i = ${i} : on regarde l'élément suivant.`, `i = ${i}: look at the next element.`);
        r.cells[i] = r.cells[i + 1]; r.cells[i + 1] = null; r.look = [i]; f.s('T[i] <- T[i + 1]', `${T[i + 1]} se décale d'une case vers la gauche.`, `${T[i + 1]} moves one cell to the left.`);
      }
      f.v.i = undefined; f.v.n = n - 1; r.cells[n - 1] = null; r.done = upTo(n - 1); f.s('n <- n - 1', `Il reste ${n - 1} élément(s). La dernière case ne compte plus.`, `${n - 1} element(s) left. The last cell no longer counts.`);
    } },
    { id: 'frequences', name: ['Compter les occurrences', 'Counting occurrences'], block: 'Procédure Frequences', params: [list('12, 8, 12, 15, 12', { max: 20 })], film: ({ T }, f) => {
      const seen = [...new Set<number>(T)].sort((a, b) => a - b), r = f.row('T', T, ['i']), F = f.row('F', seen.map(() => 0)); F.labels = seen.map(String); f.v = {};
      f.s('F[v] <- 0', 'Tous les compteurs sont mis à 0. On montre ici seulement les cases utiles de F.', 'Every counter is set to 0. Only the useful cells of F are shown here.');
      for (let i = 0; i < T.length; i++) {
        f.v.i = i; const k = seen.indexOf(T[i]), c = Number(F.cells[k]!.v) + 1; r.look = [i]; f.s('Pour i de 0', `T[${i}] = ${T[i]} : c'est le compteur F[${T[i]}] qui change.`, `T[${i}] = ${T[i]}: the counter to change is F[${T[i]}].`);
        F.cells[k] = { ...F.cells[k]!, v: String(c) }; r.look = [i]; F.look = [k]; f.s('F[T[i]] <- F[T[i]] + 1', `F[${T[i]}] passe à ${c}.`, `F[${T[i]}] becomes ${c}.`); r.done.push(i);
      }
      f.v.i = undefined; F.done = upTo(seen.length); f.s('Fin', 'Chaque case de F contient le nombre d\'apparitions de sa valeur.', 'Each cell of F holds how many times its value appears.');
    } },
  ],
  '3si-algo-c2': [
    { id: 'palindrome', name: ['Le palindrome', 'Palindromes'], block: 'Fonction Palindrome', params: [text('ch', 'radar', [1, 10])], film: ({ ch }, f) => {
      const r = f.row('ch', [...ch], ['i', 'j']); let i = 0, j = ch.length - 1; f.v = { i }; f.s('i <- 0', 'i part du début.', 'i starts at the beginning.'); f.v.j = j; f.s('j <- Long', 'j part de la fin.', 'j starts at the end.');
      for (;;) {
        const on = i < j && ch[i] === ch[j]; r.look = i < j ? [i, j] : [];
        f.s('Tant que (i < j)', i >= j ? 'i et j se sont rejoints : la boucle s\'arrête.' : `« ${ch[i]} » et « ${ch[j]} » sont ${on ? 'égaux : on continue' : 'différents : on s\'arrête'}.`, i >= j ? 'i and j have met: the loop stops.' : `"${ch[i]}" and "${ch[j]}" are ${on ? 'equal: go on' : 'different: stop'}.`);
        if (!on) break;
        r.done.push(i, j); f.v.i = ++i; f.s('i <- i + 1', 'i avance.', 'i moves forward.'); f.v.j = --j; f.s('j <- j - 1', 'j recule.', 'j moves back.');
      }
      const ok = i >= j; if (ok) r.done = upTo(ch.length); else r.best = [i, j];
      f.s('Retourner i >= j', ok ? `« ${ch} » est un palindrome : Vrai.` : `« ${ch} » n'est pas un palindrome : Faux.`, ok ? `"${ch}" is a palindrome: true.` : `"${ch}" is not a palindrome: false.`);
    } },
    { id: 'pluslong', name: ['Le mot le plus long', 'The longest word'], block: 'Fonction PlusLong', params: [text('ph', 'la mer est calme', [1, 28])], film: ({ ph }, f) => {
      ph = ph.trim().replace(/\s+/g, ' '); let max = ''; f.trace = { head: ['ph', 'mot', 'max'], rows: [] }; f.v = { max }; f.s('max <- ""', 'Le plus long mot est vide au départ.', 'The longest word is empty at first.');
      ph += ' '; f.v.ph = ph; f.s('ph <- ph + " "', 'Un espace à la fin, pour que le dernier mot soit traité comme les autres.', 'A space at the end, so that the last word is handled like the others.');
      while (ph !== '') {
        const p = ph.indexOf(' '), mot = ph.slice(0, p), up = mot.length > max.length; f.v.p = p; f.s('p <- Pos', `Le premier espace est à la position ${p}.`, `The first space is at position ${p}.`);
        f.v.mot = mot; f.s('mot <- Sous_chaîne', `On extrait « ${mot} ».`, `Extract "${mot}".`);
        f.s('Si Long(mot) > Long(max)', `${mot.length} > ${max.length} ? ${yes(up)[0]}.`, `${mot.length} > ${max.length}? ${yes(up)[1]}.`);
        if (up) { max = mot; f.v.max = max; f.s('max <- mot', `« ${mot} » devient le plus long.`, `"${mot}" becomes the longest.`); }
        ph = ph.slice(p + 1); f.v.ph = ph; f.trace.rows.push([`"${ph}"`, mot, max]); f.s('ph <- Effacer', ph ? 'On efface ce mot et son espace.' : 'La phrase est vide : la boucle va s\'arrêter.', ph ? 'Erase that word and its space.' : 'The sentence is empty: the loop will stop.');
      }
      f.s('Retourner max', `Le plus long mot est « ${max} ».`, `The longest word is "${max}".`);
    } },
    { id: 'cesar', name: ['Le chiffrement de César', 'The Caesar cipher'], block: 'Fonction Cesar', params: [text('ch', 'YACHT', [1, 10], true), int('k', 3, 0, 25)], film: ({ ch, k }, f) => {
      const a = f.row('ch', [...ch], ['i']), b = f.row('r', [...ch].map(() => null)); let r = ''; f.v = { k, r }; f.s('r <- ""', 'Le résultat est vide au départ.', 'The result is empty at first.');
      for (let i = 0; i < ch.length; i++) {
        const c = ch[i], cap = c >= 'A' && c <= 'Z', o = c.charCodeAt(0) - 65, q = (o + k) % 26, d = cap ? String.fromCharCode(65 + q) : c;
        f.v.i = i; a.look = [i]; f.s('Si (ch[i] >= "A")', `« ${c} » est une majuscule ? ${yes(cap)[0]}.`, `Is "${c}" a capital letter? ${yes(cap)[1]}.`);
        r += d; f.v.r = r; b.cells[i] = cell(d); a.look = [i]; b.look = [i];
        if (cap) f.s('r <- r + Chr', `Rang de ${c} : ${o}. (${o} + ${k}) MOD 26 = ${q}, donc ${d}.`, `Rank of ${c}: ${o}. (${o} + ${k}) MOD 26 = ${q}, so ${d}.`); else f.s('r <- r + ch[i]', 'On recopie ce caractère sans le changer.', 'Copy this character unchanged.');
        b.done.push(i);
      }
      f.v.i = undefined; f.s('Retourner r', `« ${ch} » devient « ${r} ».`, `"${ch}" becomes "${r}".`);
    } },
  ],
  '3si-algo-c3': [
    { id: 'selection', name: ['Le tri par sélection', 'Selection sort'], block: 'Procédure Tri_Selection', params: [list('7, 3, 9, 1, 5')], film: ({ T }, f) => {
      const n = T.length, r = f.row('T', T, ['i', 'j', 'pm'], true);
      for (let i = 0; i < n - 1; i++) {
        f.v = { i }; f.s('Pour i de 0', `On cherche le plus petit élément à partir de la case ${i}.`, `Look for the smallest element from cell ${i} on.`);
        let pm = i; f.v.pm = pm; r.best = [pm]; f.s('pm <- i', `Pour le moment, le plus petit est ${T[i]}.`, `For now the smallest is ${T[i]}.`);
        for (let j = i + 1; j < n; j++) {
          f.v.j = j; const less = T[j] < T[pm]; r.look = [j]; f.s('Si T[j] < T[pm]', `${T[j]} < ${T[pm]} ? ${yes(less)[0]}.`, `${T[j]} < ${T[pm]}? ${yes(less)[1]}.`);
          if (less) { pm = j; f.v.pm = pm; r.best = [pm]; f.s('pm <- j', `Le plus petit est maintenant ${T[j]}.`, `The smallest is now ${T[j]}.`); }
        }
        f.v.j = undefined; f.s('Si pm != i', pm !== i ? `${T[pm]} n'est pas à sa place : il faut échanger.` : `${T[i]} est déjà à sa place.`, pm !== i ? `${T[pm]} is not in its place: a swap is needed.` : `${T[i]} is already in its place.`);
        if (pm !== i) { swap(T, i, pm); swap(r.cells, i, pm); r.best = []; r.look = [i, pm]; f.s('Permuter(', `On échange ${T[pm]} et ${T[i]}.`, `Swap ${T[pm]} and ${T[i]}.`); }
        r.best = []; r.done.push(i);
      }
      f.v = {}; r.done = upTo(n); f.s('Fin', 'Le tableau est trié.', 'The array is sorted.');
    } },
    { id: 'bulles', name: ['Le tri à bulles', 'Bubble sort'], block: 'Procédure Tri_Bulles', params: [list('7, 3, 9, 1, 5')], film: ({ T }, f) => {
      let n = T.length, ech = false; const r = f.row('T', T, ['i'], true);
      do {
        ech = false; f.v = { n, ech }; f.s('ech <- Faux', 'Nouveau passage : aucun échange pour le moment.', 'New pass: no swap so far.');
        for (let i = 0; i < n - 1; i++) {
          f.v.i = i; const bad = T[i] > T[i + 1]; r.look = [i, i + 1]; f.s('Si T[i] > T[i + 1]', `${T[i]} > ${T[i + 1]} ? ${yes(bad)[0]}.`, `${T[i]} > ${T[i + 1]}? ${yes(bad)[1]}.`);
          if (bad) { swap(T, i, i + 1); swap(r.cells, i, i + 1); r.look = [i, i + 1]; f.s('Permuter(', `${T[i + 1]} monte d'une case.`, `${T[i + 1]} moves up one cell.`); if (!ech) { ech = true; f.v.ech = true; f.s('ech <- Vrai', 'On note qu\'un échange a eu lieu.', 'Remember that a swap happened.'); } }
        }
        f.v.i = undefined; r.done.push(n - 1); n--; f.v.n = n; f.s('n <- n - 1', `${T[n]} est à sa place définitive.`, `${T[n]} is in its final place.`);
        f.s('Jusqu\'à (ech', !ech ? 'Aucun échange : tout est déjà en ordre.' : n === 1 ? 'Il ne reste qu\'un élément : c\'est fini.' : 'Il y a eu un échange : on refait un passage.', !ech ? 'No swap: everything is in order.' : n === 1 ? 'Only one element is left: finished.' : 'There was a swap: do another pass.');
      } while (ech && n > 1);
      f.v = {}; r.done = upTo(T.length); f.s('Fin', 'Le tableau est trié.', 'The array is sorted.');
    } },
    { id: 'insertion', name: ['Le tri par insertion', 'Insertion sort'], block: 'Procédure Tri_Insertion', params: [list('7, 3, 9, 1, 5')], film: ({ T }, f) => {
      const n = T.length, r = f.row('T', T, ['i', 'j'], true); r.done = [0];
      for (let i = 1; i < n; i++) {
        const x = T[i]; let j = i; f.v = { i, x }; r.held = i; r.look = [i]; f.s('x <- T[i]', `On prend ${x} dans la main.`, `Pick up ${x}.`); f.v.j = j; r.look = [j]; f.s('j <- i', 'j marque la place vide.', 'j marks the empty place.');
        for (;;) {
          const on = j > 0 && T[j - 1] > x; r.look = j > 0 ? [j, j - 1] : [j];
          f.s('Tant que (j > 0)', j === 0 ? 'On est arrivé au début du tableau.' : `${T[j - 1]} > ${x} ? ${yes(on)[0]}.`, j === 0 ? 'The start of the array is reached.' : `${T[j - 1]} > ${x}? ${yes(on)[1]}.`);
          if (!on) break;
          T[j] = T[j - 1]; swap(r.cells, j, j - 1); r.held = j - 1; r.look = [j - 1]; r.done = upTo(i + 1).filter(k => k !== j - 1); f.s('T[j] <- T[j - 1]', `${T[j]} se décale vers la droite.`, `${T[j]} shifts to the right.`);
          j--; f.v.j = j; r.look = [j]; f.s('j <- j - 1', 'La place vide recule d\'une case.', 'The empty place moves back one cell.');
        }
        T[j] = x; r.held = -1; r.done = upTo(i + 1); r.look = [j]; f.s('T[j] <- x', `On pose ${x} à la case ${j}.`, `Put ${x} down in cell ${j}.`);
      }
      f.v = {}; f.s('Fin', 'Le tableau est trié.', 'The array is sorted.');
    } },
  ],
  '3si-algo-c4': [
    { id: 'sequentielle', name: ['La recherche séquentielle', 'Linear search'], block: 'Fonction Recherche_Seq', params: [list('4, 8, 15, 16, 23'), int('x', 15, 0, 99)], film: ({ T, x }, f) => {
      const n = T.length, r = f.row('T', T, ['i']); let i = 0; f.v = { x, i }; f.s('i <- 0', `On cherche ${x} depuis le début.`, `Look for ${x} from the start.`);
      for (;;) {
        const on = i < n && T[i] !== x; if (i < n) r.look = [i];
        f.s('Tant que (i < n)', i === n ? 'On a dépassé la fin du tableau.' : on ? `${T[i]} est différent de ${x} : on avance.` : `T[${i}] = ${x} : on s'arrête.`, i === n ? 'We are past the end of the array.' : on ? `${T[i]} is not ${x}: move on.` : `T[${i}] = ${x}: stop.`);
        if (!on) break;
        r.off.push(i); f.v.i = ++i; f.s('i <- i + 1', `i passe à ${i}.`, `i becomes ${i}.`);
      }
      f.s('Si i < n', i < n ? `${i} < ${n} : on a trouvé.` : `${i} n'est pas inférieur à ${n} : ${x} n'est pas dans le tableau.`, i < n ? `${i} < ${n}: found.` : `${i} is not less than ${n}: ${x} is not in the array.`);
      if (i < n) { r.done = [i]; f.s('Retourner i', `${x} est à la position ${i}.`, `${x} is at position ${i}.`); } else f.s('Retourner -1', 'On retourne -1.', 'Return -1.');
    } },
    { id: 'dichotomie', name: ['La recherche dichotomique', 'Binary search'], block: 'Fonction Dichotomie', params: [list('2, 5, 9, 14, 20, 27, 33, 41', { sorted: true, len: [1, 10] }), int('x', 27, 0, 99)], film: ({ T, x }, f) => {
      const n = T.length, r = f.row('T', T, ['g', 'd', 'm']); let g = 0, d = n - 1, ok = false; f.v = { x, g }; f.s('g <- 0', 'g marque le début de la zone.', 'g marks the start of the area.'); f.v.d = d; f.s('d <- n - 1', 'd marque la fin de la zone.', 'd marks the end of the area.');
      do {
        const m = Math.floor((g + d) / 2); f.v.m = m; r.look = [m]; f.s('m <- (g + d) DIV 2', `Le milieu : (${g} + ${d}) DIV 2 = ${m}.`, `The middle: (${g} + ${d}) DIV 2 = ${m}.`);
        r.look = [m]; f.s('Si T[m] = x', `${T[m]} = ${x} ? ${yes(T[m] === x)[0]}.`, `${T[m]} = ${x}? ${yes(T[m] === x)[1]}.`);
        if (T[m] === x) { ok = true; r.done = [m]; f.s('trouve <- Vrai', `Trouvé à la position ${m}.`, `Found at position ${m}.`); }
        else {
          const right = T[m] < x; r.look = [m]; f.s('Sinon Si T[m] < x', `${T[m]} < ${x} ? ${yes(right)[0]}.`, `${T[m]} < ${x}? ${yes(right)[1]}.`);
          if (right) { r.off.push(...upTo(m + 1, g)); g = m + 1; f.v.g = g; f.s('g <- m + 1', `${x} est plus grand : on élimine la moitié gauche.`, `${x} is larger: rule out the left half.`); }
          else { r.off.push(...upTo(d + 1, m)); d = m - 1; f.v.d = d; f.s('d <- m - 1', `${x} est plus petit : on élimine la moitié droite.`, `${x} is smaller: rule out the right half.`); }
        }
        f.s('Jusqu\'à trouve', ok ? 'C\'est trouvé : on sort.' : g > d ? 'La zone est vide : on sort.' : `On recommence entre ${g} et ${d}.`, ok ? 'It is found: leave the loop.' : g > d ? 'The area is empty: leave the loop.' : `Start again between ${g} and ${d}.`);
      } while (!ok && g <= d);
      f.s('Retourner trouve', ok ? `${x} est dans le tableau : Vrai.` : `${x} n'est pas dans le tableau : Faux.`, ok ? `${x} is in the array: true.` : `${x} is not in the array: false.`);
    } },
  ],
  '3si-algo-c5': [
    { id: 'pgcd', name: ['Le PGCD', 'The GCD'], block: 'Fonction PGCD', params: [int('a', 84, 1, 999), int('b', 36, 0, 999)], film: ({ a, b }, f) => {
      const tr = (f.trace = { head: ['a', 'b', 'r'], rows: [] as string[][] }), bars = (r?: number) => { f.bars = [{ name: 'a', v: a }, { name: 'b', v: b }, ...(r === undefined ? [] : [{ name: 'r', v: r }])]; };
      f.v = { a, b }; bars(); f.s('Fonction PGCD', `On cherche le PGCD de ${a} et ${b}.`, `Find the GCD of ${a} and ${b}.`);
      for (;;) {
        f.s('Tant que b != 0', b ? `b = ${b} : on continue.` : 'b = 0 : la boucle s\'arrête.', b ? `b = ${b}: go on.` : 'b = 0: the loop stops.'); if (!b) break;
        const r = a % b; tr.rows.push([`${a}`, `${b}`, `${r}`]); f.v.r = r; bars(r); f.s('r <- a MOD b', `${a} MOD ${b} = ${r}`, `${a} MOD ${b} = ${r}`);
        a = b; f.v.a = a; bars(r); f.s('a <- b', `a prend la valeur de b : ${a}.`, `a takes the value of b: ${a}.`); b = r; f.v.b = b; bars(r); f.s('b <- r', `b prend la valeur du reste : ${b}.`, `b takes the remainder: ${b}.`);
      }
      f.s('Retourner a', `Le PGCD est ${a}.`, `The GCD is ${a}.`);
    } },
    { id: 'premier', name: ['Un nombre premier ?', 'Is it prime?'], block: 'Fonction Premier', params: [int('n', 37, 0, 143)], film: ({ n }, f) => {
      f.v = { n }; f.s('Si n < 2', `${n} < 2 ? ${yes(n < 2)[0]}.`, `${n} < 2? ${yes(n < 2)[1]}.`); if (n < 2) { f.s('Retourner Faux', `${n} n'est pas premier.`, `${n} is not prime.`); return; }
      const top = Math.max(2, Math.floor(Math.sqrt(n))), r = f.row('d', upTo(top + 1, 2)); let d = 2; f.v.d = d; f.s('d <- 2', `On teste les diviseurs à partir de 2, tant que d × d ≤ ${n}.`, `Test the divisors from 2, as long as d × d ≤ ${n}.`);
      for (;;) {
        const small = d * d <= n, on = small && n % d !== 0; if (d <= top) r.look = [d - 2];
        f.s('Tant que (d * d <= n)', !small ? `${d} × ${d} = ${d * d}, plus grand que ${n} : inutile de continuer.` : `${n} MOD ${d} = ${n % d} : ${d} ${on ? 'ne divise pas' : 'divise'} ${n}.`, !small ? `${d} × ${d} = ${d * d}, more than ${n}: no need to go on.` : `${n} MOD ${d} = ${n % d}: ${d} ${on ? 'does not divide' : 'divides'} ${n}.`);
        if (!on) break; r.off.push(d - 2); d++; f.v.d = d; f.s('d <- d + 1', `On essaie ${d}.`, `Try ${d}.`);
      }
      const ok = d * d > n; if (!ok) r.best = [d - 2]; f.s('Retourner d * d > n', ok ? `Aucun diviseur : ${n} est premier.` : `${n} = ${d} × ${n / d} : il n'est pas premier.`, ok ? `No divisor: ${n} is prime.` : `${n} = ${d} × ${n / d}: it is not prime.`);
    } },
    { id: 'facteurs', name: ['Les facteurs premiers', 'Prime factors'], block: 'Fonction Facteurs', params: [int('n', 60, 2, 500)], film: ({ n }, f) => {
      const N = n, r = f.row('facteurs', []); let ch = '', d = 2; f.trace = { head: ['n', 'd'], rows: [] }; f.v = { n, ch }; f.s('ch <- ""', 'Aucun facteur pour le moment.', 'No factor yet.'); f.v.d = d; f.s('d <- 2', 'On commence par le plus petit nombre premier.', 'Start with the smallest prime.');
      // Long runs of useless divisors are shown as one step.
      while (n > 1) {
        if (n % d === 0) {
          f.s('Si n MOD d = 0', `${n} MOD ${d} = 0 : ${d} divise ${n}.`, `${n} MOD ${d} = 0: ${d} divides ${n}.`); f.trace.rows.push([`${n}`, `${d}`]);
          ch += '*' + d; f.v.ch = ch; r.cells.push(cell(d)); r.look = [r.cells.length - 1]; f.s('ch <- ch + "*"', `On note le facteur ${d}.`, `Write down the factor ${d}.`); r.done.push(r.cells.length - 1);
          const o = n; n /= d; f.v.n = n; f.s('n <- n DIV d', `${o} DIV ${d} = ${n}`, `${o} DIV ${d} = ${n}`);
        } else { const from = d; while (n % d !== 0) d++; f.v.d = d; const many = d - from > 1; f.s('d <- d + 1', many ? `De ${from} à ${d - 1}, aucun ne divise ${n}. On arrive à d = ${d}.` : `${from} ne divise pas ${n} : on essaie ${d}.`, many ? `From ${from} to ${d - 1}, none divides ${n}. We reach d = ${d}.` : `${from} does not divide ${n}: try ${d}.`); }
      }
      f.v.ch = ch; f.s('Retourner Effacer', `${N} = ${ch.slice(1).split('*').join(' × ')}. On enlève la première étoile.`, `${N} = ${ch.slice(1).split('*').join(' × ')}. The first star is removed.`);
    } },
    { id: 'base', name: ['Changer de base', 'Changing base'], block: 'Fonction Dec_Base', params: [int('n', 45, 0, 9999), int('b', 2, 2, 16)], film: ({ n, b }, f) => {
      const N = n, r = f.row('ch', []); let ch = ''; f.trace = { head: ['n', 'n MOD b', 'n DIV b'], rows: [] }; f.v = { n, b, ch }; f.s('ch <- ""', 'Le résultat est vide au départ.', 'The result is empty at first.');
      do {
        const m = n % b, q = Math.floor(n / b); ch = DIGITS[m] + ch; f.trace.rows.push([`${n}`, `${m}`, `${q}`]); f.v.ch = ch; r.cells.unshift(cell(DIGITS[m])); r.look = [0]; f.s('ch <- C[n MOD b]', `${n} MOD ${b} = ${m} : on ajoute « ${DIGITS[m]} » devant.`, `${n} MOD ${b} = ${m}: put "${DIGITS[m]}" in front.`);
        f.v.n = q; f.s('n <- n DIV b', `${n} DIV ${b} = ${q}`, `${n} DIV ${b} = ${q}`); n = q; f.s('Jusqu\'à n = 0', n ? 'n n\'est pas nul : on continue.' : 'n = 0 : c\'est fini.', n ? 'n is not 0: go on.' : 'n = 0: finished.');
      } while (n);
      r.done = upTo(r.cells.length); f.s('Retourner ch', `${N} s'écrit ${ch} en base ${b}.`, `${N} is written ${ch} in base ${b}.`);
    } },
  ],
  '4si-algo-c1': [
    { id: 'remplir', name: ['Parcourir une matrice', 'Scanning a matrix'], block: 'Procédure Remplir(@ M', params: [int('l', 3, 1, 5), int('c', 4, 1, 6)], film: ({ l, c }, f) => {
      const g: Grid = (f.grid = { name: 'M', cells: upTo(l).map(() => upTo(c).map(() => '')), look: [], done: [] }); f.v = { l, c };
      for (let i = 0; i < l; i++) {
        f.v = { l, c, i }; g.look = upTo(c).map(j => `${i},${j}`); f.s('Pour i de 0', `Ligne ${i}.`, `Row ${i}.`);
        for (let j = 0; j < c; j++) { f.v.j = j; const x = (i * 7 + j * 5 + 3) % 10; g.cells[i][j] = String(x); g.look = [`${i},${j}`]; f.s('M[i, j] <- Aléa', `M[${i}, ${j}] reçoit ${x}.`, `M[${i}, ${j}] receives ${x}.`); g.done.push(`${i},${j}`); }
      }
      f.v = { l, c }; f.s('Fin', `Les ${l * c} cases sont remplies, ligne par ligne.`, `All ${l * c} cells are filled, row by row.`);
    } },
    { id: 'symetrique', name: ['Une matrice symétrique ?', 'Is the matrix symmetric?'], block: 'Fonction Symetrique', params: [list('1, 7, 3, 7, 4, 5, 3, 5, 6', { key: 'M', label: ['M, 3 × 3', 'M, 3 × 3'], len: [9, 9] })], film: ({ M }, f) => {
      const n = 3, m = upTo(n).map(i => M.slice(i * n, i * n + n)), g: Grid = (f.grid = { name: 'M', cells: m.map((r: number[]) => r.map(String)), look: [], done: ['0,0', '1,1', '2,2'] }); let ok = true, i = 0;
      f.v = { n, ok }; f.s('ok <- Vrai', 'On suppose que la matrice est symétrique.', 'Assume the matrix is symmetric.'); f.v.i = i;
      while (i < n - 1 && ok) {
        let j = i + 1; f.v.j = j; f.s('j <- i + 1', `Ligne ${i} : on part juste après la diagonale.`, `Row ${i}: start just after the diagonal.`);
        while (j < n && ok) {
          ok = m[i][j] === m[j][i]; f.v.ok = ok; g.look = [`${i},${j}`, `${j},${i}`]; f.s('ok <- M[i, j] = M[j, i]', `M[${i}, ${j}] = ${m[i][j]} et M[${j}, ${i}] = ${m[j][i]} : ${ok ? 'égaux' : 'différents'}.`, `M[${i}, ${j}] = ${m[i][j]} and M[${j}, ${i}] = ${m[j][i]}: ${ok ? 'equal' : 'different'}.`);
          if (ok) g.done.push(`${i},${j}`, `${j},${i}`); f.v.j = ++j; f.s('j <- j + 1', `j passe à ${j}.`, `j becomes ${j}.`);
        }
        f.v.i = ++i; f.v.j = undefined; f.s('i <- i + 1', `i passe à ${i}.`, `i becomes ${i}.`);
      }
      f.s('Retourner ok', ok ? 'La matrice est symétrique : Vrai.' : 'Elle n\'est pas symétrique : Faux. On s\'est arrêté dès la première différence.', ok ? 'The matrix is symmetric: true.' : 'It is not symmetric: false. The scan stopped at the first difference.');
    } },
  ],
  '4si-algo-c3': [
    { id: 'fact', name: ['La factorielle', 'The factorial'], block: 'Fonction Fact', params: [int('n', 4, 0, 7)], film: ({ n }, f) => {
      f.stack = []; const go = (k: number): number => {
        const c: Call = { call: `Fact(${k})`, does: '', gives: '' }; f.stack!.push(c); f.v = { n: k }; f.s('Fonction Fact', `Appel de Fact(${k}).`, `Call Fact(${k}).`); f.s('Si n = 0', `${k} = 0 ? ${yes(k === 0)[0]}.`, `${k} = 0? ${yes(k === 0)[1]}.`);
        if (k === 0) { c.gives = '1'; f.s('Retourner 1', 'Cas d\'arrêt : on retourne 1, sans nouvel appel.', 'Base case: return 1, with no further call.'); return 1; }
        c.does = `${k} × Fact(${k - 1})`; f.s('Retourner n * Fact', `Pour finir, Fact(${k}) a besoin de Fact(${k - 1}). Elle attend.`, `To finish, Fact(${k}) needs Fact(${k - 1}). It waits.`);
        const r = go(k - 1); f.stack!.pop(); f.v = { n: k }; c.does = `${k} × ${r}`; c.gives = String(k * r); f.s('Retourner n * Fact', `Fact(${k - 1}) a répondu ${r} : ${k} × ${r} = ${k * r}.`, `Fact(${k - 1}) answered ${r}: ${k} × ${r} = ${k * r}.`); return k * r;
      }; const r = go(n); f.s('Fin', `Fact(${n}) = ${r}. La pile est vide, c'est fini.`, `Fact(${n}) = ${r}. The stack is empty, finished.`);
    } },
    { id: 'puiss', name: ['La puissance rapide', 'Fast power'], block: 'Fonction Puiss', params: [int('x', 2, 1, 9), int('n', 10, 0, 16)], film: ({ x, n }, f) => {
      f.stack = []; const go = (k: number): number => {
        const c: Call = { call: `Puiss(${x}, ${k})`, does: '', gives: '' }; f.stack!.push(c); f.v = { x, n: k }; f.s('Si n = 0', `${k} = 0 ? ${yes(k === 0)[0]}.`, `${k} = 0? ${yes(k === 0)[1]}.`);
        if (!k) { c.gives = '1'; f.s('Retourner 1', 'Cas d\'arrêt : on retourne 1.', 'Base case: return 1.'); return 1; }
        const h = Math.floor(k / 2); c.does = `p ← Puiss(${x}, ${h})`; f.s('p <- Puiss', `${k} DIV 2 = ${h} : on calcule d'abord Puiss(${x}, ${h}).`, `${k} DIV 2 = ${h}: first work out Puiss(${x}, ${h}).`);
        const p = go(h), even = k % 2 === 0, r = p * p * (even ? 1 : x); f.stack!.pop(); f.v = { x, n: k, p }; c.does = `p = ${p}`; f.s('Si n MOD 2 = 0', `p = ${p}. ${k} est ${even ? 'pair' : 'impair'}.`, `p = ${p}. ${k} is ${even ? 'even' : 'odd'}.`);
        c.does = even ? `${p} × ${p}` : `${p} × ${p} × ${x}`; c.gives = String(r); f.s(even ? 'Retourner p * p' : 'Retourner p * p * x', `${c.does} = ${r}`, `${c.does} = ${r}`); return r;
      }; const r = go(n); f.s('Fin', `${x} puissance ${n} = ${r}.`, `${x} to the power ${n} = ${r}.`);
    } },
    { id: 'pal', name: ['Le palindrome récursif', 'The recursive palindrome'], block: 'Fonction Pal(', params: [text('ch', 'radar', [1, 10])], film: ({ ch }, f) => {
      const r = f.row('ch', [...ch]); f.stack = []; const go = (s: string, o: number): boolean => {
        const c: Call = { call: `Pal("${s}")`, does: '', gives: '' }, n = s.length; f.stack!.push(c); f.v = { ch: s, n }; f.s('n <- Long(ch)', `« ${s} » a ${n} caractère(s).`, `"${s}" has ${n} character(s).`);
        f.s('Si n < 2', `${n} < 2 ? ${yes(n < 2)[0]}.`, `${n} < 2? ${yes(n < 2)[1]}.`); if (n < 2) { c.gives = 'Vrai'; r.done = upTo(ch.length); f.s('Retourner Vrai', 'Cas d\'arrêt : il ne reste rien à comparer. Vrai.', 'Base case: nothing left to compare. True.'); return true; }
        const a = s[0], b = s[n - 1]; r.look = [o, o + n - 1]; f.s('Sinon Si ch[0]', `« ${a} » et « ${b} » sont ${a === b ? 'égaux' : 'différents'}.`, `"${a}" and "${b}" are ${a === b ? 'equal' : 'different'}.`);
        if (a !== b) { c.gives = 'Faux'; r.best = [o, o + n - 1]; f.s('Retourner Faux', 'Les deux bouts sont différents : Faux.', 'The two ends are different: false.'); return false; }
        r.off.push(o, o + n - 1); c.does = `Pal("${s.slice(1, -1)}")`; f.s('Retourner Pal', 'On enlève les deux bouts et on recommence avec le milieu.', 'Remove both ends and start again with the middle.');
        const ok = go(s.slice(1, -1), o + 1); f.stack!.pop(); f.v = { ch: s, n }; c.gives = ok ? 'Vrai' : 'Faux'; f.s('Retourner Pal', `La réponse remonte : ${ok ? 'Vrai' : 'Faux'}.`, `The answer comes back up: ${ok ? 'true' : 'false'}.`); return ok;
      }; const ok = go(ch, 0); f.s('Fin', ok ? `« ${ch} » est un palindrome.` : `« ${ch} » n'est pas un palindrome.`, ok ? `"${ch}" is a palindrome.` : `"${ch}" is not a palindrome.`);
    } },
    { id: 'dicho', name: ['La dichotomie récursive', 'Recursive binary search'], block: 'Fonction Dicho(', params: [list('2, 5, 9, 14, 20, 27, 33, 41', { sorted: true, len: [1, 10] }), int('x', 27, 0, 99)], film: ({ T, x }, f) => {
      const r = f.row('T', T, ['g', 'd', 'm']); f.stack = []; const go = (g: number, d: number): boolean => {
        const c: Call = { call: `Dicho(T, ${g}, ${d}, ${x})`, does: '', gives: '' }; f.stack!.push(c); f.v = { x, g, d }; f.s('Si g > d', `${g} > ${d} ? ${yes(g > d)[0]}.`, `${g} > ${d}? ${yes(g > d)[1]}.`); if (g > d) { c.gives = 'Faux'; f.s('Retourner Faux', 'La zone est vide : Faux.', 'The area is empty: false.'); return false; }
        const m = Math.floor((g + d) / 2); f.v.m = m; r.look = [m]; f.s('m <- (g + d) DIV 2', `Le milieu est ${m}.`, `The middle is ${m}.`); r.look = [m]; f.s('Si T[m] = x', `${T[m]} = ${x} ? ${yes(T[m] === x)[0]}.`, `${T[m]} = ${x}? ${yes(T[m] === x)[1]}.`);
        if (T[m] === x) { c.gives = 'Vrai'; r.done = [m]; f.s('Retourner Vrai', `Trouvé à la position ${m} : Vrai.`, `Found at position ${m}: true.`); return true; }
        const right = T[m] < x, a = right ? m + 1 : g, b = right ? d : m - 1; r.look = [m]; f.s('Sinon Si T[m] < x', `${T[m]} < ${x} ? ${yes(right)[0]}.`, `${T[m]} < ${x}? ${yes(right)[1]}.`);
        r.off.push(...(right ? upTo(m + 1, g) : upTo(d + 1, m))); c.does = `Dicho(T, ${a}, ${b}, ${x})`; const at = right ? 'Retourner Dicho(T, m + 1' : 'Retourner Dicho(T, g'; f.s(at, right ? 'Nouvel appel sur la moitié droite.' : 'Nouvel appel sur la moitié gauche.', right ? 'New call on the right half.' : 'New call on the left half.');
        const ok = go(a, b); f.stack!.pop(); f.v = { x, g, d, m }; c.gives = ok ? 'Vrai' : 'Faux'; f.s(at, `La réponse remonte : ${ok ? 'Vrai' : 'Faux'}.`, `The answer comes back up: ${ok ? 'true' : 'false'}.`); return ok;
      }; const ok = go(0, T.length - 1); f.s('Fin', ok ? `${x} est dans le tableau.` : `${x} n'est pas dans le tableau.`, ok ? `${x} is in the array.` : `${x} is not in the array.`);
    } },
  ],
  '4si-algo-c4': [
    { id: 'shell', name: ['Le tri Shell', 'Shell sort'], block: 'Procédure Tri_Shell', params: [list('8, 5, 9, 2, 1, 7, 3', { len: [2, 9] })], film: ({ T }, f) => {
      const n = T.length, r = f.row('T', T, ['i', 'j'], true); let p = 1; while (3 * p + 1 < n) p = 3 * p + 1;
      f.v = { n, p }; f.s('Tant que 3 * p + 1 < n', `Le plus grand pas inférieur à ${n} est ${p}.`, `The largest gap below ${n} is ${p}.`);
      while (p >= 1) {
        f.v = { n, p }; f.s('Tant que p >= 1', p > 1 ? `Pas ${p} : on compare des éléments éloignés de ${p} cases.` : 'Pas 1 : un tri par insertion normal, sur un tableau presque trié.', p > 1 ? `Gap ${p}: compare elements ${p} cells apart.` : 'Gap 1: a normal insertion sort, on a nearly sorted array.');
        for (let i = p; i < n; i++) {
          const x = T[i]; let j = i; f.v = { n, p, i, x, j }; r.held = i; r.look = [i]; f.s('x <- T[i]', `On prend ${x} dans la main.`, `Pick up ${x}.`);
          for (;;) {
            const on = j >= p && T[j - p] > x; r.look = j >= p ? [j, j - p] : [j];
            f.s('Tant que (j >= p)', j < p ? `Pas d'élément ${p} case${p > 1 ? 's' : ''} plus à gauche.` : `${T[j - p]} > ${x} ? ${yes(on)[0]}.`, j < p ? `No element ${p} cell${p > 1 ? 's' : ''} further left.` : `${T[j - p]} > ${x}? ${yes(on)[1]}.`); if (!on) break;
            T[j] = T[j - p]; swap(r.cells, j, j - p); r.held = j - p; j -= p; f.v.j = j; r.look = [j]; f.s('T[j] <- T[j - p]', `${T[j + p]} saute de ${p} case${p > 1 ? 's' : ''} vers la droite.`, `${T[j + p]} jumps ${p} cell${p > 1 ? 's' : ''} to the right.`);
          }
          T[j] = x; r.held = -1; r.look = [j]; if (p === 1) r.done = upTo(i + 1); f.s('T[j] <- x', `On pose ${x} à la case ${j}.`, `Put ${x} down in cell ${j}.`);
        }
        const o = p; p = Math.floor(p / 3); f.v = { n, p }; f.s('p <- p DIV 3', `${o} DIV 3 = ${p}`, `${o} DIV 3 = ${p}`);
      }
      f.v = {}; r.done = upTo(n); f.s('Fin', 'Le tableau est trié.', 'The array is sorted.');
    } },
    { id: 'fusion', name: ['Fusionner deux tableaux triés', 'Merging two sorted arrays'], block: 'Procédure Fusion', params: [list('3, 6, 8', { key: 'A', label: ['A', 'A'], sorted: true, len: [1, 5] }), list('1, 2, 9', { key: 'B', label: ['B', 'B'], sorted: true, len: [1, 5] })], film: ({ A, B }, f) => {
      const a = f.row('A', A, ['i']), b = f.row('B', B, ['j']), c = f.row('C', [...A, ...B].map(() => null), ['k']); let i = 0, j = 0; f.v = { i }; f.s('i <- 0', 'i est la tête de A.', 'i is the head of A.'); f.v.j = j; f.s('j <- 0', 'j est la tête de B.', 'j is the head of B.');
      for (let k = 0; k < A.length + B.length; k++) {
        f.v.k = k; const fromA = j === B.length || (i < A.length && A[i] <= B[j]); if (i < A.length) a.look = [i]; if (j < B.length) b.look = [j];
        f.s('Si (j = nb)', j === B.length ? 'B est épuisé : on prend dans A.' : i === A.length ? 'A est épuisé : on prend dans B.' : `${A[i]} ≤ ${B[j]} ? ${yes(fromA)[0]}.`, j === B.length ? 'B is used up: take from A.' : i === A.length ? 'A is used up: take from B.' : `${A[i]} ≤ ${B[j]}? ${yes(fromA)[1]}.`);
        const x = fromA ? A[i] : B[j]; c.cells[k] = cell(x); c.look = [k]; (fromA ? a : b).off.push(fromA ? i : j); f.s(fromA ? 'C[k] <- A[i]' : 'C[k] <- B[j]', `On copie ${x} dans C.`, `Copy ${x} into C.`); c.done.push(k);
        if (fromA) { f.v.i = ++i; f.s('i <- i + 1', 'On avance dans A.', 'Move forward in A.'); } else { f.v.j = ++j; f.s('j <- j + 1', 'On avance dans B.', 'Move forward in B.'); }
      }
      f.v = {}; f.s('Fin', 'C contient tous les éléments, triés.', 'C holds every element, sorted.');
    } },
    { id: 'trifusion', name: ['Le tri fusion', 'Merge sort'], block: 'Procédure Tri_Fusion', params: [list('6, 3, 8, 1, 9, 2')], film: ({ T }, f) => {
      const n = T.length, depth = Math.ceil(Math.log2(n)) + 1, rows = upTo(depth).map(d => f.row(d ? '' : 'T', d ? T.map(() => null) : T));
      const go = (a: number[], o: number, d: number): number[] => {
        const R = rows[d], me = upTo(o + a.length, o), txt = a.join(' '); f.v = { n: a.length }; R.look = me; f.s('Si n > 1', a.length > 1 ? `[${txt}] : ${a.length} éléments, il faut couper.` : `[${txt}] : un seul élément, déjà trié.`, a.length > 1 ? `[${txt}]: ${a.length} elements, cut it.` : `[${txt}]: a single element, already sorted.`);
        if (a.length < 2) { R.done.push(...me); return a; }
        const m = Math.floor(a.length / 2), D = rows[d + 1], L = a.slice(0, m), H = a.slice(m); f.v.m = m; f.s('m <- n DIV 2', `m = ${m}`, `m = ${m}`);
        const put = (x: number[], at: number) => x.forEach((v, i) => { D.cells[at + i] = cell(v); }); D.cuts.push(o, o + m); D.done = D.done.filter(q => !me.includes(q)); D.off = D.off.filter(q => !me.includes(q));
        put(L, o); D.look = upTo(o + m, o); f.s('A[i] <- T[i]', `La moitié gauche va dans A : [${L.join(' ')}].`, `The left half goes into A: [${L.join(' ')}].`); put(H, o + m); D.look = upTo(o + a.length, o + m); f.s('B[i - m] <- T[i]', `La moitié droite va dans B : [${H.join(' ')}].`, `The right half goes into B: [${H.join(' ')}].`);
        f.s('Tri_Fusion(A, m)', `On trie A = [${L.join(' ')}].`, `Sort A = [${L.join(' ')}].`); const x = go(L, o, d + 1); f.v = { n: a.length, m }; f.s('Tri_Fusion(B, n - m)', `On trie B = [${H.join(' ')}].`, `Sort B = [${H.join(' ')}].`); const y = go(H, o + m, d + 1);
        const z = [...x, ...y].sort((p, q) => p - q); f.v = { n: a.length, m }; z.forEach((v, i) => { R.cells[o + i] = cell(v); }); D.off.push(...me); R.done.push(...me); R.look = me; f.s('Fusion(A, m', `On fusionne [${x.join(' ')}] et [${y.join(' ')}] : [${z.join(' ')}].`, `Merge [${x.join(' ')}] and [${y.join(' ')}]: [${z.join(' ')}].`); return z;
      }; go(T, 0, 0); f.v = {}; f.s('Fin', 'Le tableau est trié.', 'The array is sorted.');
    } },
  ],
  '4si-algo-c5': [
    { id: 'fibo', name: ['La suite de Fibonacci', 'The Fibonacci sequence'], block: 'Fonction Fibo', params: [int('n', 7, 0, 10)], film: ({ n }, f) => {
      const r = f.row('suite', [0, 1]); let a = 0, b = 1; f.v = { n, a }; r.look = [0]; f.s('a <- 0', 'Le terme de rang 0.', 'The term of rank 0.'); f.v.b = b; r.look = [1]; f.s('b <- 1', 'Le terme de rang 1.', 'The term of rank 1.');
      for (let i = 1; i <= n; i++) { f.v.i = i; const c = a + b; f.v.c = c; r.cells.push(cell(c)); r.best = [r.cells.length - 1]; r.look = [i - 1, i]; f.s('c <- a + b', `${a} + ${b} = ${c}`, `${a} + ${b} = ${c}`); r.best = []; a = b; f.v.a = a; r.look = [i]; f.s('a <- b', `a avance : ${a}.`, `a moves on: ${a}.`); b = c; f.v.b = b; r.look = [i, i + 1]; f.s('b <- c', `b avance : ${b}.`, `b moves on: ${b}.`); }
      r.done = [n]; f.s('Retourner a', `Fibo(${n}) = ${a}.`, `Fibo(${n}) = ${a}.`);
    } },
    { id: 'pascal', name: ['Le triangle de Pascal', 'Pascal\'s triangle'], block: 'Procédure Pascal', params: [int('n', 5, 1, 7)], film: ({ n }, f) => {
      const g: Grid = (f.grid = { name: 'M', cells: upTo(n).map(() => upTo(n).map(() => '')), look: [], done: [] }), M: number[][] = upTo(n).map(() => []);
      for (let i = 0; i < n; i++) {
        f.v = { n, i }; M[i][0] = 1; g.cells[i][0] = '1'; g.look = [`${i},0`]; f.s('M[i, 0] <- 1', `La ligne ${i} commence par 1.`, `Row ${i} starts with 1.`); M[i][i] = 1; g.cells[i][i] = '1'; g.look = [`${i},${i}`]; f.s('M[i, i] <- 1', `Elle finit par 1, sur la diagonale.`, `It ends with 1, on the diagonal.`); g.done.push(`${i},0`, `${i},${i}`);
        for (let j = 1; j < i; j++) { f.v.j = j; const a = M[i - 1][j], b = M[i - 1][j - 1]; M[i][j] = a + b; g.cells[i][j] = String(a + b); g.look = [`${i},${j}`, `${i - 1},${j}`, `${i - 1},${j - 1}`]; f.s('M[i, j] <- M[i - 1, j]', `Au-dessus : ${a}. Au-dessus à gauche : ${b}. ${a} + ${b} = ${a + b}`, `Above: ${a}. Above left: ${b}. ${a} + ${b} = ${a + b}`); g.done.push(`${i},${j}`); }
      }
      f.v = { n }; f.s('Fin', 'Chaque case est la somme de deux cases de la ligne précédente.', 'Each cell is the sum of two cells of the row above.');
    } },
    { id: 'racine', name: ['La racine carrée de Héron', 'Heron\'s square root'], block: 'Fonction Racine', params: [int('x', 10, 1, 200)], film: ({ x }, f) => {
      const eps = 0.001; let u = x, v = x; const tr = (f.trace = { head: ['v', 'x / v', 'u'], rows: [] as string[][] }); f.v = { x, eps, u }; f.bars = [{ name: 'u', v: u }, { name: 'x / u', v: round(x / u) }]; f.s('u <- x', `On part de u = ${x}. u × (x / u) vaut toujours ${x}.`, `Start with u = ${x}. u × (x / u) is always ${x}.`);
      do {
        v = u; f.v.v = round(v); f.s('v <- u', 'On garde l\'ancienne valeur.', 'Keep the old value.'); u = (v + x / v) / 2; f.v.u = round(u); tr.rows.push([`${round(v)}`, `${round(x / v)}`, `${round(u)}`]); f.bars = [{ name: 'u', v: round(u) }, { name: 'x / u', v: round(x / u) }]; f.s('u <- (v + x / v) / 2', `La moyenne de ${round(v)} et ${round(x / v)} est ${round(u)}.`, `The average of ${round(v)} and ${round(x / v)} is ${round(u)}.`);
        const e = Math.abs(u - v); f.s('Jusqu\'à Abs(u - v)', e <= eps ? `Écart ${round(e, 6)} ≤ ${eps} : assez proche, on s'arrête.` : `Écart ${round(e)} > ${eps} : on continue.`, e <= eps ? `Gap ${round(e, 6)} ≤ ${eps}: close enough, stop.` : `Gap ${round(e)} > ${eps}: go on.`);
      } while (Math.abs(u - v) > eps);
      f.s('Retourner u', `√${x} ≈ ${round(u)}. Les deux barres ont la même longueur.`, `√${x} ≈ ${round(u)}. Both bars have the same length.`);
    } },
    { id: 'trapezes', name: ['L\'aire par les trapèzes', 'Area with trapezoids'], block: 'Fonction Trapezes', params: [int('n', 4, 1, 12)], film: ({ n }, f) => {
      const a = 0, b = 3, F = (q: number) => q * q, h = (b - a) / n; let s = 0, x = a; f.plot = { b, n, k: 0 }; f.v = { a, b, n, h: round(h) }; f.s('h <- (b - a) / n', `F(x) = x² entre 0 et 3, coupé en ${n} bande(s) de largeur ${round(h)}.`, `F(x) = x² from 0 to 3, cut into ${n} strip(s) of width ${round(h)}.`); f.v.s = s; f.s('s <- 0', 'La somme commence à 0.', 'The sum starts at 0.'); f.v.x = x; f.s('x <- a', 'On commence à gauche.', 'Start on the left.');
      for (let i = 1; i <= n; i++) { f.v.i = i; const p = F(x), q = F(x + h); s += (p + q) / 2; f.v.s = round(s); f.plot = { b, n, k: i }; f.s('s <- s + (F(x)', `Bande ${i} : (${round(p, 3)} + ${round(q, 3)}) / 2 = ${round((p + q) / 2, 3)}`, `Strip ${i}: (${round(p, 3)} + ${round(q, 3)}) / 2 = ${round((p + q) / 2, 3)}`); x += h; f.v.x = round(x); f.s('x <- x + h', `x avance à ${round(x)}.`, `x moves to ${round(x)}.`); }
      f.s('Retourner s * h', `Aire ≈ ${round(s * h)}. L'aire exacte est 9 : essaie avec un n plus grand.`, `Area ≈ ${round(s * h)}. The exact area is 9: try a larger n.`);
    } },
  ],
};

/** Reads what the student typed. Returns the values, or the label of the field that is wrong. */
export function readInput(a: Algo, raw: Record<string, string>): { ok: Input } | { bad: Param } {
  const ok: Input = {};
  for (const p of a.params) {
    const s = (raw[p.key] ?? '').trim(), [lo, hi] = p.len ?? [1, 99];
    if (p.kind === 'text') { const w = p.caps ? s.toUpperCase() : s; if (w.length < lo || w.length > hi) return { bad: p }; ok[p.key] = w; continue; }
    const n = s.split(/[\s,;]+/).filter(Boolean).map(Number), good = n.every(x => Number.isInteger(x) && x >= p.min! && x <= p.max!);
    if (!good || (p.kind === 'int' ? n.length !== 1 : n.length < lo || n.length > hi)) return { bad: p };
    ok[p.key] = p.kind === 'int' ? n[0] : p.sorted ? n.sort((x, y) => x - y) : n;
  }
  return { ok };
}
export function run(a: Algo, q: Input): Frame[] { const f = new Film(); a.film(structuredClone(q), f); return f.frames; }
const flat = (s: string) => s.replace(/\u00a0/g, ' ').replace(/←/g, '<-').replace(/≠/g, '!=').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
/** Index of the pseudocode line a step runs: the exact line if there is one, else the first that starts the same way. */
export function lineOf(lines: string[], at: string) { const L = lines.map(flat), i = L.indexOf(at); return i >= 0 ? i : L.findIndex(x => x.startsWith(at)); }
export const startsBlock = (block: string, name: string) => flat(block).startsWith(flat(name));
