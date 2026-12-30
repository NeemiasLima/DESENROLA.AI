# front view bull, right half drawn, mirrored about x=300. Groups follow the order of appearance.
import json,re
H={ 'eyes':[ "M334 318 C346 302 368 290 394 286 C390 302 368 316 334 318 Z", ],
 'brow':[ "M322 312 C334 288 366 268 408 262", "M346 330 C362 332 378 326 388 316", "M326 334 C334 350 338 364 337 384"],
 'nose':[ "M322 452 C334 440 352 442 356 456 C354 470 338 474 328 466", "M300 428 C322 424 350 428 368 446 C378 462 374 484 358 496 C340 508 318 510 300 510", "M300 474 L300 492", "M312 532 C330 534 346 528 356 516"],
 'face':[ "M400 304 C406 336 398 364 386 390 C376 412 372 428 370 446", "M316 340 C322 366 324 394 318 422", "M372 372 C366 390 358 402 346 412", "M352 502 C350 528 334 552 300 556"],
 'head':[ "M300 186 C320 180 342 190 352 206 C360 204 366 206 372 212", "M300 196 C296 222 304 244 300 268 C312 252 318 236 318 214", "M322 206 C330 226 326 246 318 262 C336 250 346 232 344 212", "M352 214 C358 228 354 242 346 254 C362 246 370 234 370 222", 
          "M410 262 C436 254 470 262 494 286 C478 304 446 312 416 304", "M432 280 C450 276 466 280 476 287"],
 'horn':[ "M372 214 C410 218 452 206 478 176 C500 150 508 112 500 66 C538 108 548 164 524 208 C502 246 456 262 404 260 C390 250 380 234 372 214 Z", "M424 232 C468 226 506 196 516 148"],
 'neck':[ "M406 334 C444 362 470 410 480 470 L462 462 C468 500 462 536 446 568 L434 548 C432 580 420 604 402 622", "M392 396 C410 430 418 466 416 502", "M368 506 C380 530 384 554 382 580"] }
def mir(d):
    out=[];nums=re.findall(r'[A-Za-z]|-?[\d.]+',d);x=True
    for t in nums:
        if t.isalpha(): out.append(t);x=True
        else: out.append(f'{600-float(t):g}' if x else t);x=not x
    return ' '.join(out)
G={k:[p for d in v for p in (d,mir(d))] for k,v in H.items()}
json.dump(G,open('bull.json','w'))
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 40 520 590" width="780" height="885" style="background:#04060c">'+'<g fill="none" stroke="#dff3ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 5px #3aa0ff) drop-shadow(0 0 18px #176bff)">'+''.join(f'<path d="{p}" {"fill=#dff3ff" if k=="eyes" else ""}/>'.replace('fill=#dff3ff','fill="#dff3ff"') for k,v in G.items() for p in v)+'</g></svg>'
open('b.html','w').write('<body style="margin:0;background:#04060c">'+svg)
