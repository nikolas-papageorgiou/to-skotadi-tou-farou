/* Το Σκοτάδι του Φάρου — main: start-up, loaded last (classic script; shares the global scope with the other js/ files) */

S=fresh();render();drawInv();$('#bCont').hidden=!load();
requestAnimationFrame(loop);
