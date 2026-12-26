/* Moteur du site : n'y touche pas. */
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); }, B = document.body.dataset, tb;
function bulle(t){ var b = $("bulle"); b.textContent = t; b.hidden = false; clearTimeout(tb); tb = setTimeout(function(){ b.hidden = true; }, 3200); }
function norm(t){ return t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g," ").toLowerCase(); }

$("date").textContent = new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Africa/Casablanca"});
var u = $("menu"), actif = u.querySelector("[aria-current]");
if (actif) u.scrollLeft = actif.offsetLeft - u.offsetLeft - u.clientWidth/2 + actif.offsetWidth/2;

/* Vidéos */
document.querySelectorAll(".lecteur").forEach(function(a){
  var m = /(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(a.href);
  if (!m) return;
  var i = new Image(); i.alt = ""; i.loading = "lazy"; i.onerror = function(){ i.remove(); };
  i.src = "https://i.ytimg.com/vi/"+m[1]+"/hqdefault.jpg"; a.prepend(i);
  a.addEventListener("click", function(e){
    e.preventDefault();
    var d = document.createElement("div"); d.className = "lecteur";
    d.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'?autoplay=1&rel=0" title="Vidéo YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    a.replaceWith(d);
  });
});

/* Liens d'affiliation pas encore remplis, partage */
document.addEventListener("click", function(e){
  if (e.target.closest("[data-a-remplacer]")){ e.preventDefault(); bulle("Remplace TON_LIEN_AFFILIATION dans _data/bons-plans.yml"); }
});
if ($("copier")) $("copier").onclick = function(){
  var ok = function(){ bulle("Lien copié"); }, non = function(){ bulle("Copie le lien dans la barre d'adresse"); };
  navigator.clipboard ? navigator.clipboard.writeText(location.href).then(ok,non) : non();
};

/* Recherche */
var zone = $("recherche");
if (zone){
  var champ = $("mot"), cartes = Array.prototype.slice.call(document.querySelectorAll("#grille .carte")), index = null, rub = "";
  champ.value = new URLSearchParams(location.search).get("q") || "";
  var filtrer = function(){
    if (!index) return;
    var q = champ.value.trim(), mots = norm(q).split(/\s+/).filter(Boolean), n = 0;
    cartes.forEach(function(c,i){
      var oui = (!rub || index[i].r === rub) && mots.every(function(m){ return index[i].t.indexOf(m) > -1; });
      c.hidden = !oui; if (oui) n++;
    });
    $("vide").hidden = n > 0;
    $("resultats").textContent = mots.length ? n+(n > 1 ? " résultats" : " résultat")+" pour «\u00a0"+q+"\u00a0»" : "Tous les articles";
    history.replaceState(null,"",q ? "?q="+encodeURIComponent(q) : location.pathname);
  };
  fetch(zone.dataset.index).then(function(r){ return r.json(); }).then(function(d){
    index = d.map(function(x){ return {r:x.r, t:norm(x.t)}; }); filtrer();
  }).catch(function(){ $("resultats").textContent = "La recherche n'a pas pu se charger. Recharge la page."; });
  champ.addEventListener("input", filtrer);
  champ.form.addEventListener("submit", function(e){ e.preventDefault(); champ.blur(); zone.scrollIntoView(); });
  $("filtres").addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b) return;
    rub = b.dataset.r;
    $("filtres").querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed", x === b); });
    filtrer();
  });
}

/* Formulaires */
document.addEventListener("submit", function(e){
  var f = e.target; if (!f.dataset.objet) return;
  e.preventDefault();
  var etat = f.querySelector(".etat"), b = f.querySelector("button"), d = new FormData(f), objet = f.dataset.objet+" "+B.nom;
  if (!/^https:\/\//.test(B.formulaire)){
    if (B.email.indexOf("@") > 0){
      location.href = "mailto:"+B.email+"?subject="+encodeURIComponent(objet)+"&body="+encodeURIComponent(d.get("message") ? d.get("message")+"\n\n"+d.get("nom")+"\n"+d.get("email") : "Je veux m'inscrire à la newsletter : "+d.get("email"));
      etat.textContent = "Ton application e-mail s'ouvre : appuie sur Envoyer.";
    } else etat.textContent = "Ce formulaire n'est pas encore activé. Rien n'a été envoyé.";
    return;
  }
  d.append("_subject", objet); b.disabled = true; etat.textContent = "Envoi en cours…";
  fetch(B.formulaire,{method:"POST",body:d,headers:{Accept:"application/json"}}).then(function(r){
    if (!r.ok) throw 0; etat.textContent = "Merci, c'est bien envoyé."; f.reset();
  }).catch(function(){ etat.textContent = "L'envoi n'a pas marché. Réessaie dans un instant."; }).then(function(){ b.disabled = false; });
});
})();
