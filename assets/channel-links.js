/* Links only: no collector, cookies, or analytics SDK. */
(() => {
 const allowed=['blogger','medium','reddit','macupdate','youtube','bilibili','peerlist','indiehackers','sideprojectors','google','bing','website'];
 const incoming=new URLSearchParams(location.search).get('utm_source');
 let source='website';
 try { const saved=sessionStorage.getItem('quickclean-source');if(allowed.includes(saved))source=saved;if(allowed.includes(incoming)){source=incoming;sessionStorage.setItem('quickclean-source',source);} } catch { if(allowed.includes(incoming))source=incoming; }
 document.querySelectorAll('[data-store-link]').forEach(link=>{const u=new URL(link.href);u.searchParams.set('ct','qc_'+source);link.href=u.href;});
})();
