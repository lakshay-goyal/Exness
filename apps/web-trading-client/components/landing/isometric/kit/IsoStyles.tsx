import type { ReactElement } from 'react';

/** Keyframes for all iso illustrations. Hoisted + de-duplicated by React 19. */
export function IsoStyles(): ReactElement {
  return (
    <style href="iso-kit-styles" precedence="default">{`
@keyframes iso-float{0%,100%{transform:translateY(0)}50%{transform:translateY(var(--lift,-6px))}}
.iso-float{animation:iso-float var(--dur,6s) ease-in-out infinite;animation-delay:var(--delay,0s)}
@keyframes iso-travel{0%{transform:translate(0,0);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}
.iso-travel{animation:iso-travel var(--dur,3s) linear infinite;animation-delay:var(--delay,0s)}
@keyframes iso-dash{to{stroke-dashoffset:-16}}
.iso-dash{stroke-dasharray:3 5;animation:iso-dash 1.6s linear infinite}
@keyframes iso-dash-slow{to{stroke-dashoffset:-48}}
.iso-dash-slow{stroke-dasharray:14 10 2 22;animation:iso-dash-slow var(--dur,6s) linear infinite}
@keyframes iso-pulse{0%,100%{opacity:var(--lo,.3)}50%{opacity:1}}
.iso-pulse{animation:iso-pulse var(--dur,2.8s) ease-in-out infinite;animation-delay:var(--delay,0s)}
@keyframes iso-rise{0%,100%{transform:translateY(0)}50%{transform:translateY(var(--rise,12px))}}
.iso-rise{animation:iso-rise var(--dur,5s) cubic-bezier(.45,0,.55,1) infinite;animation-delay:var(--delay,0s)}
@keyframes iso-ripple{0%{transform:scale(.25);opacity:0}15%{opacity:.9}100%{transform:scale(1);opacity:0}}
.iso-ripple{transform-box:view-box;transform-origin:0 0;animation:iso-ripple var(--dur,4.5s) ease-out infinite;animation-delay:var(--delay,0s)}
@keyframes iso-tilt{0%,100%{transform:rotate(calc(var(--tilt,4deg) * -1))}50%{transform:rotate(var(--tilt,4deg))}}
.iso-tilt{transform-box:view-box;transform-origin:0 0;animation:iso-tilt var(--dur,7s) ease-in-out infinite}
@keyframes iso-bob{0%,100%{transform:translateY(calc(var(--bob,6px) * -1))}50%{transform:translateY(var(--bob,6px))}}
.iso-bob{animation:iso-bob var(--dur,7s) ease-in-out infinite}
@keyframes iso-wave{0%,100%{transform:skewY(0deg) scaleX(1)}50%{transform:skewY(-6deg) scaleX(.94)}}
.iso-wave{transform-box:view-box;transform-origin:0 0;animation:iso-wave 3.2s ease-in-out infinite}
@keyframes iso-spin{to{transform:rotate(360deg)}}
.iso-spin{transform-box:view-box;transform-origin:0 0;animation:iso-spin var(--dur,18s) linear infinite}
@keyframes iso-draw{0%{stroke-dashoffset:var(--len);opacity:1}55%{stroke-dashoffset:0;opacity:1}85%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.iso-draw{stroke-dasharray:var(--len);stroke-dashoffset:var(--len);animation:iso-draw var(--dur,7s) cubic-bezier(.65,0,.35,1) infinite}
@keyframes iso-hit{0%,50%{opacity:0;transform:scale(.4)}60%{opacity:1}85%{opacity:0;transform:scale(1.6)}100%{opacity:0;transform:scale(1.6)}}
.iso-hit{transform-box:view-box;transform-origin:0 0;animation:iso-hit var(--dur,7s) ease-out infinite}
@keyframes iso-comet{to{stroke-dashoffset:calc(-1 * (var(--seg,30) + var(--gap,300)))}}
.iso-comet{stroke-dasharray:var(--seg,30) var(--gap,300);animation:iso-comet var(--dur,6s) linear infinite;animation-delay:var(--delay,0s)}
@keyframes iso-blink{0%,92%,100%{opacity:.25}95%{opacity:1}}
.iso-blink{animation:iso-blink var(--dur,3s) steps(1,end) infinite;animation-delay:var(--delay,0s)}
`}</style>
  );
}
