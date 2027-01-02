// VERSION v35
// computer/look.js: only the places on a computer. The theme is in theme/theme.js
export const COMPUTER = `
@media(min-width:901px){
#printNote{max-width:none!important;white-space:nowrap}@media(min-width:901px){.seeing #mid:has(#storeLine.on) #printNote,:host #mid:has(#storeLine.on) #printNote{bottom:66px}}
#foot{grid-template-columns:1fr;gap:0;padding:8px 0}
#foot button,#foot #inviteOpen,#foot #installOpen,#foot #versionName,#foot #signOut{flex-direction:row;align-items:center;justify-content:flex-start;justify-self:stretch;gap:14px;min-height:44px;padding:0;background:none;font-size:15px;font-weight:400;color:var(--ink);grid-column:1;text-decoration:none}
#foot svg,#foot #inviteOpen svg,#foot #installOpen svg{width:20px;height:20px}
#foot button:hover,#foot #inviteOpen:hover,#foot #installOpen:hover{background:#fdf9ec}
#foot #signOut{color:var(--red);border-top:1px solid var(--line);border-radius:0;margin-top:6px;padding-top:4px}
}
@media(min-width:901px) and (max-width:1320px){.r~#x,#gstage #printNote{bottom:66px}}
`;
