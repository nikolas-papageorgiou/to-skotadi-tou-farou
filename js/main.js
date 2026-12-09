/* Το Σκοτάδι του Φάρου — main: start-up, loaded last (classic script; shares the global scope with the other js/ files) */

S=fresh();render();drawInv();MENU.title();   // ΣΤ1: the title menu shows «Συνέχεια» / «Φόρτωση» when a save exists (js/menu.js)
requestAnimationFrame(loop);
