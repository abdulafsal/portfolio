(function(){
 var btns=[].slice.call(document.querySelectorAll('.ax-h button')),all=document.querySelector('.ax-all');
 if(!btns.length)return;
 function set(b,open){b.setAttribute('aria-expanded',open);document.getElementById(b.getAttribute('aria-controls')).hidden=!open;}
 function sync(){if(!all)return;var n=btns.filter(function(b){return b.getAttribute('aria-expanded')==='true'}).length;all.textContent=n===btns.length?'Close all sections':'Open all sections';all.setAttribute('aria-pressed',n===btns.length);}
 btns.forEach(function(b){b.addEventListener('click',function(){set(b,b.getAttribute('aria-expanded')!=='true');sync();});});
 if(all)all.addEventListener('click',function(){var open=all.getAttribute('aria-pressed')!=='true';btns.forEach(function(b){set(b,open)});sync();});
 function reveal(id){var t=id&&document.getElementById(id);if(!t)return;var p=t.closest('.ax-p');if(p&&p.hidden){set(document.querySelector('[aria-controls="'+p.id+'"]'),true);sync();}
  if(t.tagName==='DETAILS')t.open=true;}
 document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a)reveal(decodeURIComponent(a.getAttribute('href').slice(1)));},true);
 addEventListener('hashchange',function(){reveal(decodeURIComponent(location.hash.slice(1)))});
 reveal(decodeURIComponent(location.hash.slice(1)));
 sync();
})();
