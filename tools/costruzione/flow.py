import sys, asyncio, json
from playwright.async_api import async_playwright
# usage: flow.py url outprefix steps.json
url=sys.argv[1]; out=sys.argv[2]; steps=json.load(open(sys.argv[3]))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(**p.devices['iPhone 13'])
        pg=await c.new_page(); errs=[]
        await pg.add_init_script('(()=>{const ce=console.error;console.error=(...a)=>ce(...a.map(x=>x&&x.stack?x.stack:x))})()')
        pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console',lambda m: errs.append('CONSOLE '+m.text[:400]) if m.type=='error' else None)
        await pg.goto(url,wait_until="commit",timeout=90000); await pg.wait_for_timeout(int(__import__("os").environ.get("W0","2500")))
        n=0
        for s in steps:
            k=s[0]; a=s[1] if len(s)>1 else None
            try:
                if k=='eval': r=await pg.evaluate(a); print('eval->',str(r)[:3000])
                elif k=='save': r=await pg.evaluate(a); open(s[2],'w').write(r); print('saved',s[2])
                elif k=='click': await pg.click(a,timeout=8000)
                elif k=='reload':
                    import time; t0=time.time(); await pg.reload(wait_until='load'); await pg.wait_for_selector(a or 'body',timeout=30000); print('reload ms',int((time.time()-t0)*1000))
                elif k=='wait': await pg.wait_for_timeout(int(a))
                elif k=='shot': n+=1; await pg.screenshot(path=f'{out}{a}.png',full_page=bool(s[2]) if len(s)>2 else False); print('shot',a)
                elif k=='text': t=await pg.evaluate('document.querySelector("main,#app,body").innerText'); print(t[:int(a or 2500)])
            except Exception as e: print('ERR',k,a,str(e)[:300])
            await pg.wait_for_timeout(700)
        print('\n'.join(errs[:20])); await b.close()
asyncio.run(main())
