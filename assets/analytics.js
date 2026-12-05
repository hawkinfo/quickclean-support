/* Marketing attribution is session-scoped. GA4 loads only after opt-in. */
(() => {
  const config = {measurementId:'G-56VN4R97VC'};
  const sources = ['devto','hashnode','medium','peerlist','indiehackers','fazier','launchingnext','sideprojectors','alternativeto','pitchwall','producthunt','tinylaunch','reddit','pinterest','blogger','direct','google','bing','website','qa'];
  const media = ['referral','social','organic','email','(none)','test'];
  const safe = value => /^[a-z0-9_-]{1,64}$/.test(value || '') ? value : '';
  const read = (storage, key) => { try { return storage.getItem(key); } catch { return null; } };
  const write = (storage, key, value) => { try { storage.setItem(key, value); } catch {} };
  const query = new URLSearchParams(location.search);
  let attribution;
  try { attribution = JSON.parse(read(sessionStorage, 'quickclean-attribution-v1') || 'null'); } catch {}
  if (!attribution || !sources.includes(attribution.source)) attribution = {source:'direct',medium:'(none)',campaign:'quickclean_launch',content:''};
  const refAliases = {'fazier':'fazier','fazier.com':'fazier','producthunt':'producthunt','producthunt.com':'producthunt','indiehackers.com':'indiehackers','tinylaunch':'tinylaunch','tinylaunch.com':'tinylaunch','peerlist':'peerlist','peerlist.io':'peerlist','sideprojectors.com':'sideprojectors','launchingnext.com':'launchingnext','alternativeto.net':'alternativeto','pitchwall.co':'pitchwall'};
  const incoming = query.get('utm_source') || refAliases[query.get('ref')];
  if (sources.includes(incoming)) {
    attribution = {source:incoming,medium:media.includes(query.get('utm_medium')) ? query.get('utm_medium') : 'referral',campaign:safe(query.get('utm_campaign')) || 'quickclean_launch',content:safe(query.get('utm_content'))};
  } else if (!read(sessionStorage, 'quickclean-attribution-v1')) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./,'');
      const referrers = {'dev.to':'devto','medium.com':'medium','peerlist.io':'peerlist','indiehackers.com':'indiehackers','fazier.com':'fazier','launchingnext.com':'launchingnext','sideprojectors.com':'sideprojectors','alternativeto.net':'alternativeto','pitchwall.co':'pitchwall','producthunt.com':'producthunt','tinylaunch.com':'tinylaunch','reddit.com':'reddit','pinterest.com':'pinterest','bing.com':'bing'};
      const source = host === 'quickclean-listening-notes.blogspot.com' ? 'blogger' : host.endsWith('.hashnode.dev') || host === 'hashnode.com' ? 'hashnode' : /^google\.[a-z.]+$/.test(host) ? 'google' : referrers[host];
      if (source) attribution = {source,medium:['google','bing'].includes(source)?'organic':'referral',campaign:'quickclean_launch',content:''};
    } catch {}
  }
  write(sessionStorage,'quickclean-attribution-v1',JSON.stringify(attribution));
  const cleanLocation = new URL(location.pathname,location.origin);
  if (attribution.source !== 'direct') {
    cleanLocation.search = new URLSearchParams({utm_source:attribution.source,utm_medium:attribution.medium,utm_campaign:attribution.campaign, ...(attribution.content ? {utm_content:attribution.content} : {})});
  }
  let enabled = false;
  function enable() {
    if (enabled || !/^G-[A-Z0-9]+$/.test(config.measurementId || '')) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js',new Date());
    window.gtag('config',config.measurementId,{
      allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:"qc",cookie_path:"/quickclean-support/",channel_source:attribution.source,
      page_location:cleanLocation.href,page_referrer:'',send_page_view:true,
      campaign_source:attribution.source,campaign_medium:attribution.medium,
      campaign_name:attribution.campaign,campaign_content:attribution.content,
      ...(attribution.source === 'qa' ? {debug_mode:true} : {})
    });
    const script = document.createElement('script'); script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + config.measurementId;
    document.head.append(script);
  }
  window.quickCleanEvent = function(name, properties = {}) {
    window.dispatchEvent(new CustomEvent('quickclean:event',{detail:{name,properties}}));
    if (!enabled || !['guide_click','support_click'].includes(name)) return;
    const params = {page_location:cleanLocation.href,page_referrer:'',channel_source:attribution.source,transport_type:'beacon'};
    for (const key of ['source','color','layout']) if (typeof properties[key] === 'string' && /^[a-zA-Z0-9 _-]{1,64}$/.test(properties[key])) params[key === 'source' ? 'placement' : key] = properties[key];
    window.gtag('event',name,params);
  };
  document.querySelectorAll('[data-event]').forEach(link => link.addEventListener('click',() => window.quickCleanEvent(link.dataset.event,{source:link.dataset.source})));
  if (read(localStorage,'quickclean-analytics-consent') === 'granted') enable();
  if (config.measurementId) {
    const panel = document.createElement('div'); panel.className = 'analytics-choice'; panel.setAttribute('role','region'); panel.setAttribute('aria-label','Website analytics');
    const text = document.createElement('p'); text.textContent = 'Allow Google Analytics to measure website visits and guide/support navigation? This is separate from the Mac app. You can use this site either way.';
    const accept = document.createElement('button'); accept.textContent = 'Allow analytics';
    const decline = document.createElement('button'); decline.textContent = 'No thanks';
    panel.append(text,accept,decline); document.body.append(panel);
    panel.hidden = read(localStorage,'quickclean-analytics-consent') !== null;
    accept.addEventListener('click',()=>{write(localStorage,'quickclean-analytics-consent','granted');enable();panel.hidden=true;});
    decline.addEventListener('click',()=>{
      write(localStorage,'quickclean-analytics-consent','denied');
      document.cookie.split(';').forEach(item=>{const name=item.trim().split('=')[0]; if (/^qc_ga(?:_|$)/.test(name)) for (const domain of ['',location.hostname,'.'+location.hostname]) document.cookie=name+'=; Max-Age=0; path=/quickclean-support/'+(domain?'; domain='+domain:'');});
      panel.hidden=true; if(enabled) location.reload();
    });
    const settings = document.createElement('button'); settings.className='analytics-settings';settings.textContent='Analytics settings';
    settings.addEventListener('click',()=>{panel.hidden=false;});document.querySelector('footer').append(settings);
  }
})();
