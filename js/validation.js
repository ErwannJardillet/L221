/* ==========================================================
   validation.js — Validation des formulaires à la manière de Bootstrap

   Les formulaires marqués .needs-validation ont l'attribut novalidate :
   le navigateur n'affiche plus ses bulles d'erreur. À l'envoi :
     - si un champ obligatoire est mal rempli, on bloque l'envoi
       et on place le curseur dans le premier champ en erreur ;
     - la classe .was-validated demande à Bootstrap de colorer
       les champs et d'afficher les messages .invalid-feedback.
   ========================================================== */

'use strict';

document.querySelectorAll('.needs-validation').forEach(function (formulaire) {
    formulaire.addEventListener('submit', function (evenement) {
        if (!formulaire.checkValidity()) {
            evenement.preventDefault();
            evenement.stopPropagation();

            const premierChamp = formulaire.querySelector('input:invalid, select:invalid, textarea:invalid');
            if (premierChamp) {
                premierChamp.focus();
            }
        }

        formulaire.classList.add('was-validated');
    });
});
