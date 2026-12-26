/** CSS tweaks injected into pages: night mode, hiding images and common ad containers. */
export function pageScript(o: { night: boolean; noImages: boolean; adBlock: boolean; desktop: boolean }): string {
  let css = '';
  if (o.night) css += 'html{filter:invert(.9) hue-rotate(180deg)!important;background:#fff}img,video,picture,iframe{filter:invert(1) hue-rotate(180deg)!important}picture img{filter:none!important}';
  if (o.noImages) css += 'img,picture,video,svg image{display:none!important}*{background-image:none!important}';
  if (o.adBlock) css += '.adsbygoogle,ins.adsbygoogle,[id^="google_ads"],[id^="div-gpt-ad"],iframe[src*="doubleclick"],.ad-banner,.ad-container,.advertisement{display:none!important}';
  const viewport = o.desktop
    ? "var m=document.querySelector('meta[name=viewport]');if(m)m.setAttribute('content','width=1100');"
    : '';
  return `(function(){var s=document.getElementById('__uab');if(!s){s=document.createElement('style');s.id='__uab';document.documentElement.appendChild(s);}s.textContent=${JSON.stringify(css)};${viewport}})();true;`;
}
