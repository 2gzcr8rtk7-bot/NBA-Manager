# Visit many Bleepers (Copia NBA) screens in the ORIGINAL app and keep only the CSS rules that match something.
import sys, asyncio, json
from playwright.async_api import async_playwright
URL = sys.argv[1]; OUT = sys.argv[2]
SCAN = r"""
(()=>{const M=window.__M||(window.__M=new Set());const DYN=/::?(hover|active|focus|focus-visible|focus-within|visited|before|after|placeholder|selection|marker|backdrop|first-line|first-letter|-webkit-[a-z-]+|-moz-[a-z-]+|checked|disabled|enabled|placeholder-shown|target|open|popover-open)(\([^()]*\))?/g;
function split(s){const r=[];let d=0,c="";for(const ch of s){if(ch==="("||ch==="[")d++;if(ch===")"||ch==="]")d--;if(ch===","&&!d){r.push(c);c="";}else c+=ch}r.push(c);return r.map(x=>x.trim()).filter(Boolean)}
function test(sel){let s=sel.replace(DYN,"").trim();if(!s||/[>+~]$/.test(s))s=s.replace(/[>+~]\s*$/,"").trim();if(!s)return true;try{return !!document.querySelector(s)}catch(e){return false}}
function walk(rules,path){for(let i=0;i<rules.length;i++){const r=rules[i],p=path+"/"+i;if(r.type===1){if(M.has(p))continue;if(split(r.selectorText).some(test))M.add(p)}else if(r.cssRules)walk(r.cssRules,p)}}
[...document.styleSheets].forEach((sh,si)=>{let rs;try{rs=sh.cssRules}catch(e){return}walk(rs,"s"+si)});return M.size})()
"""
BUILD = r"""
(()=>{const M=window.__M;const out=[];
function walk(rules,path){let t="";for(let i=0;i<rules.length;i++){const r=rules[i],p=path+"/"+i;
 if(r.type===1){if(M.has(p))t+=r.cssText+"\n"}
 else if(r.type===7||r.type===5||r.type===3||r.type===10)t+=r.cssText+"\n"   /* keyframes, font-face, import, page? */
 else if(r.cssRules){const inner=walk(r.cssRules,p);if(inner){const head=r.type===4?"@media "+r.conditionText:r.type===12?"@supports "+r.conditionText:r.cssText.slice(0,r.cssText.indexOf("{"));t+=head+"{\n"+inner+"}\n"}}
 else t+=r.cssText+"\n"}return t}
return [...document.styleSheets].map((sh,si)=>{let rs;try{rs=sh.cssRules}catch(e){return ""}return "/* sheet "+si+" "+(sh.ownerNode&&sh.ownerNode.id||"")+" */\n"+walk(rs,"s"+si)}).join("\n")})()
"""
STEPS = json.load(open(sys.argv[3]))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        c = await b.new_context(**p.devices['iPhone 13'])
        pg = await c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL, wait_until='load', timeout=90000); await pg.wait_for_timeout(2500)
        for s in STEPS:
            try:
                if s.startswith('wait:'): await pg.wait_for_timeout(int(s[5:])); continue
                r = await pg.evaluate(s)
                if r not in (None, True, 1): print('->', str(r)[:300])
            except Exception as e: print('ERR', s[:80], str(e)[:200])
            await pg.wait_for_timeout(1200)
            n = await pg.evaluate(SCAN); print('rules', n, '|', s[:70])
        css = await pg.evaluate(BUILD)
        open(OUT, 'w').write(css); print('css bytes', len(css)); print('\n'.join(errs[:10]))
        await b.close()
asyncio.run(main())
