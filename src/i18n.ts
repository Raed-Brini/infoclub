import { createContext, useContext } from 'react';
import { typo, type Lang } from './docs';
const S = {
  skip: ['Aller au contenu', 'Skip to content'],
  progress: ['Mon cahier', 'My notebook'], search: ['Rechercher', 'Search'], menu: ['Navigation principale', 'Main navigation'],
  h1: ["Suis l'algorithme, ligne par ligne.", 'Follow the algorithm, line by line.'],
  lead: ["Cours, séries corrigées et devoirs d'informatique pour les élèves de 2TI, 3SI et 4SI. Gratuit, sans inscription.", 'Lessons, exercise sets with answers and exams for 2TI, 3SI and 4SI computer science students in Tunisia. Free, no sign-up.'],
  choose: ['Choisis ta classe', 'Choose your class'],
  tryit: ['Essaie : la somme des chiffres de n', 'Try it: the sum of the digits of n'],
  next: ['Étape suivante', 'Next step'], prev: ['Étape précédente', 'Previous step'], restart: ['Recommencer', 'Start again'], trace: ['Tableau de trace', 'Trace table'], step: ['étape', 'step'],
  lessons: ['cours', 'lessons'], sets: ['séries', 'exercise sets'], exams: ['devoirs', 'exams'],
  paperT: ['Un sujet complet, puis sa correction à part.', 'A full paper, with the answers kept apart.'],
  paperP: ['Chaque devoir a sa durée, son barème et ses lignes de réponse. Imprime-le, lance le chronomètre, puis compare avec la correction : algorithme, TDO et programme Python.', 'Every exam has a time limit, a mark scheme and answer lines. Print it, start the timer, then compare with the answer key: algorithm, object table and Python program.'],
  paperP2: ['Les programmes Python des corrections ont tous été exécutés avant publication. Les PDF existent en français et en anglais.', 'Every Python program in the answer keys was run before publication. The PDFs come in French and in English.'],
  openExam: ['Ouvrir ce devoir', 'Open this exam'],
  chapters: ['Chapitres', 'Chapters'], chapter: ['Chapitre', 'Chapter'], lesson: ['Cours', 'Lesson'], set: ['Série', 'Exercises'], key: ['Correction', 'Answer key'], paper: ['Énoncé', 'Questions'], examsH: ['Devoirs', 'Exams'], term: ['Trimestre', 'Term'], time: ['Durée', 'Time'],
  quiz: ['Quiz', 'Quiz'], quizCh: ['Faire le quiz du chapitre', 'Take the chapter quiz'], quizSet: ['Passer à la série', 'Go to the exercises'], quizLesson: ['Relire le cours', 'Read the lesson again'], quizTaken: ['Quiz de chapitre', 'Chapter quizzes'], score: ['meilleur score', 'best score'],
  quizT: ['Quiz de la classe', 'Class quiz'], quizP: ['Huit questions qui mélangent tous les chapitres.', 'Eight questions that mix every chapter.'], quizGo: ['Commencer le quiz', 'Start the quiz'],
  back: ['Retour à', 'Back to'], download: ['Télécharger le PDF', 'Download PDF'], markDone: ['Marquer comme terminé', 'Mark as finished'], isDone: ['Terminé', 'Finished'], save: ['Garder', 'Save'], saved: ['Gardé', 'Saved'], startT: ['Lancer le chronomètre', 'Start the timer'],
  pages: ['pages', 'pages'], page: ['page', 'page'], loading: ['Chargement du document…', 'Loading the document…'], pdfErr: ["Le document ne s'affiche pas ici. Télécharge le PDF pour le lire.", 'The document cannot be displayed here. Download the PDF to read it.'],
  pdfLang: ['Langue du document', 'Document language'], view: ['Affichage', 'View'], read: ['Lecture', 'Reading'], toc: ['Sur cette page', 'On this page'], onPaper: ['Sur 20 points. Écris tes réponses sur une feuille.', 'Out of 20 marks. Write your answers on paper.'], seeKey: ['Voir la correction', 'See the answer key'], lessonErr: ["Le document ne se charge pas. Vérifie ta connexion, ou choisis l'affichage PDF.", 'The document does not load. Check your connection, or choose the PDF view.'], prevDoc: ['Précédent', 'Previous'], nextDoc: ['Suivant', 'Next'],
  searchPh: ['Tri fusion, SQL, boucles…', 'Merge sort, SQL, loops…'], noRes: ["Aucun document trouvé. Essaie un mot plus court, comme « tri » ou « SQL ».", 'No document found. Try a shorter word, such as "sort" or "SQL".'], close: ['Fermer', 'Close'],
  pause: ['Pause', 'Pause'], resume: ['Reprendre', 'Resume'], stop: ['Arrêter le chronomètre', 'Stop the timer'], timeUp: ['Temps écoulé. Pose ton stylo !', 'Time is up. Pens down!'],
  progP: ['Ta progression est enregistrée sur cet appareil seulement.', 'Your progress is stored on this device only.'], finished: ['documents terminés', 'documents finished'], fav: ['Documents gardés', 'Saved documents'], recent: ['Ouverts récemment', 'Recently opened'], favE: ['Rien pour le moment. Ouvre un document et choisis « Garder ».', 'Nothing yet. Open a document and choose "Save".'], recE: ['Ouvre un premier cours pour commencer ton cahier.', 'Open a first lesson to start your notebook.'],
  best: ['Meilleur quiz', 'Best quiz'], none: ['pas encore fait', 'not taken yet'], day: ["jour d'étude", 'study day'], days: ["jours d'étude", 'study days'], reset: ['Effacer ma progression', 'Clear my progress'], sure: ['Effacer toute ta progression sur cet appareil ?', 'Clear all your progress on this device?'],
  question: ['Question', 'Question'], check: ['Vérifier', 'Check'], nextQ: ['Question suivante', 'Next question'], see: ['Voir mon résultat', 'See my result'], right: ['Juste.', 'Correct.'], wrong: ['Pas tout à fait.', 'Not quite.'], again: ['Refaire le quiz', 'Take the quiz again'], review: ['À revoir', 'To review'], perfect: ['Tout est juste. Bravo !', 'All correct. Well done!'],
  notFound: ["Cette page n'existe pas.", 'This page does not exist.'], home: ["Retour à l'accueil", 'Back to home'],
  foot: ["InfoClub est un site d'entraînement indépendant. Ses sujets sont originaux et ne sont pas des épreuves officielles.", 'InfoClub is an independent practice site. Its papers are original and are not official exams.'],
  exName: ['Devoir', 'Exam'],
} as const;
export type Key = keyof typeof S;
export const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'fr', setLang: () => {} });
export function useT() {
  const { lang, setLang } = useContext(LangCtx);
  return { lang, setLang, t: (k: Key) => typo(S[k][lang === 'fr' ? 0 : 1], lang), colon: lang === 'fr' ? '\u00a0: ' : ': ' };
}
export const dur = (m: number) => (m < 60 ? `${m}\u00a0min` : m % 60 ? `${Math.floor(m / 60)}\u00a0h\u00a0${m % 60}` : `${m / 60}\u00a0h`);
