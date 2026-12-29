# فحص تباين الألوان لكل الثيمات. التشغيل: pip install playwright && playwright install chromium && python tests/contrast.py
from playwright.sync_api import sync_playwright
import pathlib,sys
url=(pathlib.Path(__file__).resolve().parent.parent/'www/index.html').as_uri()
JS=r"""()=>{const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const mix=(f,b)=>{const a=f[3]??1;return[0,1,2].map(i=>f[i]*a+b[i]*(1-a))};
const bgs=e=>{if(!e)return[[255,255,255]];const s=getComputedStyle(e),under=bgs(e.parentElement);
 const stops=(s.backgroundImage.match(/rgba?\([^)]*\)/g)||[]).map(rgb);const c=rgb(s.backgroundColor);
 let base=c.length&&(c[3]??1)>0?under.map(u=>mix(c,u)):under;
 if(stops.length&&s.backgroundImage.startsWith('linear'))base=stops.flatMap(x=>base.map(u=>mix(x,u))).slice(0,8);return base};
const bad=[];for(const e of document.querySelectorAll('#app *')){const r=e.getBoundingClientRect();if(!r.width||e.closest('[disabled],[aria-hidden="true"].watermark,.theme-swatch'))continue;
 const svg=e.tagName==='svg',text=[...e.childNodes].some(n=>n.nodeType===3&&/[\p{L}\p{N}]/u.test(n.textContent));if(!svg&&!text)continue;
 const s=getComputedStyle(e),f=rgb(svg&&s.stroke!=='none'?s.stroke:s.color);
 const ratio=Math.min(...bgs(e).map(b=>{const x=lum(mix(f,b)),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}));
 const need=svg||parseFloat(s.fontSize)>=18?3:4.5;
 if(ratio<need)bad.push([svg?'svg':'text',(e.closest('[class]')?.getAttribute('class')||e.tagName),(e.textContent||'').trim().slice(0,20),+ratio.toFixed(1)])}return bad}"""
THEMES=['emerald','navy','burgundy','brown','sunshine','paper','charcoal']
def run():
    found={}
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--allow-file-access-from-files'])
        for t in THEMES:
            for d in ('0','1'):
                if t=='sunshine' and d=='1': continue
                pg=b.new_page(viewport={'width':390,'height':760}); pg.route('http*://**',lambda r:r.abort())
                pg.goto(url); pg.evaluate(f"localStorage.clear();localStorage.setItem('nageh_theme_v1','{t}');localStorage.setItem('nageh_dark_mode_v1','{d}')"); pg.reload(); pg.wait_for_timeout(2300)
                for v in ['home','reports','manage','settings','cash']:
                    pg.evaluate(f"closeAll();go('{v}')"); pg.wait_for_timeout(400)
                    for kind,cls,txt,cr in pg.evaluate(JS): found.setdefault((cls,kind),[]).append((t,d,v,cr,txt))
                pg.close()
    return found
if __name__=='__main__':
    f=run()
    for (cls,kind),l in sorted(f.items(),key=lambda x:-len(x[1])): print(len(l),kind,cls[:45],'| min',min(x[3] for x in l),l[0][:3],l[0][4])
    print('FAIL' if f else 'PASS',sum(map(len,f.values()))); sys.exit(1 if f else 0)
