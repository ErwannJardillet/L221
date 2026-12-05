/* ==========================================================
   form.js — Vidéo « Découvrez mon parcours »

   Tout est créé en JS pur : index.html ne contient qu'une
   <div id="parcours">. Le script y ajoute :
     - un texte d'introduction,
     - le bouton 1 (affiche la vidéo),
     - le bouton 2 (masque la vidéo),
     - la vidéo dans son cadre.
   L'apparence et les animations viennent de Bootstrap :
     - les boutons apparaissent / disparaissent en fondu
       (classes .fade et .show) ;
     - le cadre de la vidéo se déplie / se replie avec le
       composant Collapse (bootstrap.Collapse).
   ========================================================== */

'use strict';


/* ---------- Réglages ---------- */

// Si l'utilisateur a demandé « moins d'animations » dans son système,
// Bootstrap coupe ses transitions : on n'attend donc plus la fin du fondu.
const reduireAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUREE_FONDU = reduireAnimations ? 0 : 150; // durée du .fade de Bootstrap, en millisecondes

// La vidéo demandée (.ogv) + deux formats de secours :
// le navigateur lit le premier format qu'il sait lire.
// Les codecs sont précisés dans le type : sans eux, Chrome (qui ne décode plus
// l'image Theora des .ogv) choisirait le .ogv et ne lirait que le son.
const ADRESSE_VIDEO = 'https://tecfa.unige.ch/guides/html/html5-video/videos/state-of-wikipedia-480x272';
const FORMATS = [
    { extension: '.ogv', type: 'video/ogg; codecs="theora, vorbis"' },
    { extension: '.webm', type: 'video/webm' },
    { extension: '.mp4', type: 'video/mp4' }
];


/* ---------- La div prévue dans index.html ---------- */

const parcours = document.getElementById('parcours');


/* ---------- Fonctions utilitaires ---------- */

// Crée un bouton Bootstrap avec une icône (Bootstrap Icons) et un texte
function creerBouton(texte, icone) {
    const bouton = document.createElement('button');
    bouton.type = 'button'; // un simple bouton, pas un envoi de formulaire
    bouton.className = 'btn btn-primary btn-lg rounded-pill d-inline-flex align-items-center gap-2 px-4 shadow';

    const pictogramme = document.createElement('i');
    pictogramme.className = 'bi ' + icone;
    pictogramme.setAttribute('aria-hidden', 'true'); // décoratif : ignoré par les lecteurs d'écran

    const libelle = document.createElement('span');
    libelle.textContent = texte;

    bouton.append(pictogramme, libelle);
    return bouton;
}

// Enveloppe qui porte le fondu : .show sur un .btn le colorerait comme « enfoncé »
function creerEnveloppe(element) {
    const enveloppe = document.createElement('div');
    enveloppe.className = 'fade';
    enveloppe.append(element);
    return enveloppe;
}

// Ajoute l'élément dans la zone puis le fait apparaître en fondu (.fade → .fade.show)
function faireApparaitre(element) {
    parcours.append(element);
    element.getBoundingClientRect(); // le navigateur enregistre l'état de départ (opacité 0)…
    element.classList.add('show');   // … puis anime vers l'opacité 1
}

// Fondu de sortie (on retire .show), puis on retire l'élément de la page
function faireDisparaitre(element, ensuite) {
    element.classList.remove('show');

    setTimeout(function () {
        element.remove();
        if (ensuite) {
            ensuite();
        }
    }, DUREE_FONDU);
}


/* ---------- Création des éléments ---------- */

// Texte d'introduction
const intro = document.createElement('p');
intro.className = 'lead mb-0';
intro.textContent = 'Besoin d\'inspiration avant de proposer votre article ?';

// Bouton 1 et bouton 2
const bouton1 = creerBouton('Découvrez mon parcours', 'bi-play-circle-fill');
const bouton2 = creerBouton('Masquer la vidéo', 'bi-x-circle');
bouton1.setAttribute('aria-controls', 'parcours-video');
bouton1.setAttribute('aria-expanded', 'false');
bouton2.setAttribute('aria-controls', 'parcours-video');
bouton2.setAttribute('aria-expanded', 'true');

// Ce sont les enveloppes qui apparaissent et disparaissent en fondu
const enveloppe1 = creerEnveloppe(bouton1);
const enveloppe2 = creerEnveloppe(bouton2);

// Cadre de la vidéo : .collapse = replié au départ (composant Collapse de Bootstrap)
const cadreVideo = document.createElement('div');
cadreVideo.className = 'collapse w-100';
cadreVideo.id = 'parcours-video';

const carteVideo = document.createElement('figure');
carteVideo.className = 'parcours-video card bg-primary text-white border-0 shadow-lg rounded-4 p-2 mx-auto mb-0';

// La vidéo
const video = document.createElement('video');
video.className = 'd-block w-100 h-auto rounded-3 bg-black';
video.controls = true;
video.preload = 'none'; // rien n'est téléchargé tant qu'on ne clique pas
video.width = 480;
video.height = 272;

FORMATS.forEach(function (format) {
    const source = document.createElement('source');
    source.src = ADRESSE_VIDEO + format.extension;
    source.type = format.type;
    video.appendChild(source);
});

video.append('Votre navigateur ne permet pas de lire cette vidéo.');

// Légende sous la vidéo
const legende = document.createElement('figcaption');
legende.className = 'small text-white text-opacity-75 mt-2 mb-1';
legende.textContent = 'Vidéo « State of Wikipedia » — source : TECFA, Université de Genève';

// Si aucun format ne peut être lu (hors ligne…), on prévient l'utilisateur
video.lastElementChild.addEventListener('error', function () {
    legende.className = 'small fw-semibold text-warning mt-2 mb-1';
    legende.textContent = 'La vidéo n\'a pas pu être chargée. Vérifiez votre connexion internet.';
});

carteVideo.append(video, legende);
cadreVideo.append(carteVideo);


/* ---------- Affichage de départ : seulement le bouton 1 ---------- */

parcours.append(intro);
faireApparaitre(enveloppe1);


/* ---------- Clic sur le bouton 1 : afficher la vidéo ---------- */

let animationEnCours = false; // empêche les doubles clics pendant une animation

function afficherVideo() {
    if (animationEnCours) {
        return;
    }
    animationEnCours = true;

    faireDisparaitre(enveloppe1, function () {
        // Le bouton 2 prend la place du bouton 1, la vidéo se déplie dessous
        faireApparaitre(enveloppe2);
        parcours.append(cadreVideo);

        // Le focus clavier suit le bouton (le bouton 1 n'existe plus)
        bouton2.focus({ preventScroll: true });

        // Une fois le cadre déplié, on fait défiler juste assez pour voir toute la vidéo
        cadreVideo.addEventListener('shown.bs.collapse', function () {
            parcours.scrollIntoView({
                behavior: reduireAnimations ? 'auto' : 'smooth',
                block: 'nearest'
            });
            animationEnCours = false;
        }, { once: true });

        bootstrap.Collapse.getOrCreateInstance(cadreVideo, { toggle: false }).show();

        // Lecture automatique : autorisée car elle suit un clic de l'utilisateur
        video.play().catch(function () {
            // Lecture bloquée par le navigateur : l'utilisateur pourra cliquer sur ▶
        });
    });
}


/* ---------- Clic sur le bouton 2 : masquer la vidéo ---------- */

function masquerVideo() {
    if (animationEnCours) {
        return;
    }
    animationEnCours = true;

    video.pause(); // on coupe le son tout de suite

    // Le bouton 2 s'efface pendant que la vidéo se replie…
    faireDisparaitre(enveloppe2);

    cadreVideo.addEventListener('hidden.bs.collapse', function () {
        // … puis le bouton 1 réapparaît
        cadreVideo.remove();
        faireApparaitre(enveloppe1);
        bouton1.focus({ preventScroll: true });
        animationEnCours = false;
    }, { once: true });

    bootstrap.Collapse.getOrCreateInstance(cadreVideo, { toggle: false }).hide();
}


/* ---------- Écouteurs d'événements ---------- */

bouton1.addEventListener('click', afficherVideo);
bouton2.addEventListener('click', masquerVideo);

// Raccourci : la touche Échap ferme la vidéo (si le focus est dans la zone)
parcours.addEventListener('keydown', function (evenement) {
    if (evenement.key === 'Escape' && cadreVideo.isConnected) {
        masquerVideo();
    }
});
