from pathlib import Path
from html import escape
import json
root = Path(__file__).resolve().parents[1]
icons={
'bag':'<path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
'menu':'<path d="M3 6h18M3 12h18M3 18h18"/>',
'book':'<path d="M3 5c4-1 6-1 9 1 3-2 6-2 9-1v13c-4-1-6-1-9 1-3-2-6-2-9-1zM12 6v13"/>',
'calendar':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
'leaf':'<path d="M20 3C11 3 3 5 4 13c1 8 14 9 16-10ZM3 21 15 9"/>',
'cup':'<path d="M3 6h13v7a6.5 6.5 0 0 1-13 0ZM16 7h2a3 3 0 0 1 0 6h-2M2 21h17"/>',
'plate':'<path d="M2 17h20M4 16a8 8 0 0 1 16 0M12 6V4m-2 0h4M5 20h14"/>',
'close':'<path d="m6 6 12 12M6 18 18 6"/>',
'search':'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
'plus':'<path d="M12 5v14M5 12h14"/>',
'up':'<path d="m5 14 7-7 7 7"/>',
'expand':'<path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/>',
}
def ic(k):
 return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'
mark='<svg class="mark" viewBox="0 0 44 52" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 48V24a19 19 0 0 1 38 0v24zM6 45V24a16 16 0 0 1 32 0v21z"/><path d="M12 31h17v3a8.5 8.5 0 0 1-17 0zm17 1h2a3 3 0 0 1 0 6h-3M11 42h21M21 28V14m0 10c-5 0-7-3-7-5 5 0 7 2 7 5Zm0-4c5 0 7-3 7-5-5 0-7 2-7 5Z"/></svg>'
brand=mark+'<span>Urban Bites <i>Café</i></span>'
pages={'index':('Home','Seasonal plates, specialty coffee and slow evenings at Urban Bites Café 3.0, a fictional restaurant portfolio experience.'),'about':('About Us','Discover the food, design and hospitality behind the fictional Urban Bites Café concept.'),'menu':('Food Menu','Browse seasonal dishes, filter the menu and build a demonstration order.'),'gallery':('Gallery','Explore food photography and café interiors in the Urban Bites Café gallery.'),'reservations':('Reservations','Try the Urban Bites Café table reservation experience with a local demonstration request.'),'contact':('Contact Us','Explore frequently asked questions and try the café’s demonstration contact form.')}
def link(page,label,kind='primary',icon=None):
 return f'<a class="btn {kind}" href="{page}.html">{ic(icon) if icon else ""}{label}</a>'
def eyebrow(s):return '<p class="eyebrow"><span></span>'+s+'</p>'
def pic(file,alt,cl=''):return f'<img class="{cl}" src="assets/images/{file}.webp" alt="{escape(alt)}" loading="lazy" decoding="async">'
dishes=json.loads((root / 'tools/menu.json').read_text())
def card(d):
 return f'''<article class="food-card" data-category="{d['category']}" data-search="{escape((d['name']+' '+d['desc']).lower())}"><div class="card-photo">{pic(d['photo'],d['alt'])}</div><div class="card-copy"><span class="tag">{d['category']}</span><h3>{d['name']}</h3><p>{d['desc']}</p><div class="price"><strong>₹{d['price']}</strong><button class="add" data-add="{d['id']}" aria-label="Add {d['name']} to demo bag">{ic('plus')}</button></div></div></article>'''
def intro(k,h,p):return f'<section class="inner-intro"><div class="wrap">{eyebrow(k)}<h1>{h}</h1><p>{p}</p></div></section>'
def home():
 return f'''<section class="hero"><img class="hero-image" src="assets/images/hero.webp" alt="{heroalt}" fetchpriority="high"><div class="hero-shade"></div><div class="hero-inner wrap">{eyebrow('Urban Bites Café 3.0')}<h1>Good food.<br><em>Better company.</em></h1><p>Seasonal plates, specialty coffee, and a little room<br class="wide"> for the unexpected.</p><div class="actions">{link('menu','Explore the menu','primary','book')}{link('reservations','Reserve a table','glass','calendar')}</div></div><div class="hero-foot wrap"><span>HOUSE SIGNATURE</span><span class="rule"></span><span>SPAGHETTI POMODORO</span></div></section>
 <div class="strip"><div class="wrap"><span>{ic('leaf')}Seasonal ingredients</span><b>✦</b><span>{ic('plate')}Kitchen signatures</span><b>✦</b><span>{ic('cup')}Specialty coffee</span></div></div>
 <section class="section wrap"><div class="section-head"><div>{eyebrow('From the kitchen')}<h2>House <em>favourites.</em></h2></div>{link('menu','View full menu','outline')}</div><div class="cards">{''.join(card(d) for d in dishes[:3])}</div></section>
 <section class="story wrap reveal">{pic('interior','A glimpse inside a café dining room')}<div>{eyebrow('Behind the café')}<h2>A seat at<br><em>our table.</em></h2><p>A city café imagined around the simple pleasure of sharing a meal. Step inside the idea behind the room and the menu.</p>{link('about','Our story','outline')}</div></section>'''
def menu():
 return intro('The kitchen','The food <em>menu.</em>','Find a favourite and add it to your demo bag. All prices are in Indian rupees.')+f'''<section class="section wrap"><div class="menu-tools"><div class="filters" role="group" aria-label="Filter by category">{''.join(f'<button data-filter="{s}" aria-pressed="{str(s=="All").lower()}">{s}</button>' for s in ['All',*dict.fromkeys(d['category'] for d in dishes)])}</div><label class="search">{ic('search')}<input type="search" id="search" placeholder="Search dishes" aria-label="Search dishes"></label></div><p id="results" class="meta" role="status">{len(dishes)} dishes</p><div class="cards">{''.join(card(d) for d in dishes)}</div><div id="empty" hidden><h2>No dishes found.</h2><p>Try another ingredient or category.</p><button id="reset" class="btn outline">Clear filters</button></div></section>'''
def about():
 return intro('Our story','A slower kind <em>of café.</em>','Urban Bites brings the warmth of a neighbourhood dining room to a fictional city corner.')+f'''<section class="section wrap story">{pic('interior','Café interior with space to linger')}<div>{eyebrow('The concept')}<h2>Built around <em>the table.</em></h2><p>The menu starts with the kind of dish you pass across the table. Bright seasonal produce, a generous bowl of pasta and coffee worth lingering over set the pace.</p><p>Forest green, warm brass and cream carry that same feeling into the digital dining room.</p>{link('gallery','Step into the gallery','outline')}</div></section><section class="note wrap">{eyebrow('Portfolio project')}<h2>Behind <em>the experience.</em></h2><p>Urban Bites Café 3.0 is a fictional restaurant designed as a freelance web development showcase. Explore the menu, build a demo order or try a reservation.</p>{link('menu','Explore the menu')}</section>'''
def gallery():
 photos=list({d['photo']:d['name'] for d in dishes}.items())+[('interior','Inside the café')]
 return intro('At a glance','The café <em>gallery.</em>','A closer look at the plates, pours and spaces that inspire the café.')+f'''<section class="section wrap gallery">{''.join(f'<button class="shot" data-gallery="{i}" aria-label="Enlarge {label}">{pic(file,label)}<span>{label}{ic("expand")}</span></button>' for i,(file,label) in enumerate(photos))}</section><dialog id="lightbox" aria-label="Café photo gallery"><div class="dialog-head"><h2>Gallery</h2><button data-close aria-label="Close gallery">{ic("close")}</button></div><img id="large" alt=""><div class="light-controls"><button id="prev">Previous</button><strong id="caption" aria-live="polite"></strong><button id="next">Next</button></div></dialog>'''
def faq():
 return '<section class="faq wrap"><div>'+eyebrow('Good to know')+'<h2>Café <em>FAQs.</em></h2></div><div>'+''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in [('Can I visit the café?','Urban Bites is a fictional portfolio project. Its menu, gallery and booking flow are available to explore online.'),('What happens to my order or booking?','The demo previews your selection in your browser. No payment is collected and no table is held.'),('Can I ask about allergens?','For a real booking, confirm all ingredients directly with the restaurant. The dishes here are illustrative.')])+'</div></section>'
def formpage(res):
 title='Reservations' if res else 'Contact'
 top=intro('At your service' if res else 'Get in touch','Reserve <em>a table.</em>' if res else 'Say <em>hello.</em>', 'Try the reservation experience. No real table will be booked.' if res else 'Try the enquiry form. Your message stays in this browser.')
 fields='<label>Your name<input name="name" autocomplete="name" maxlength="80" required></label><label>Email address<input type="email" name="email" autocomplete="email" maxlength="254" required></label>'
 if res:
  fields+='<label>Date<input name="date" type="date" required></label><label>Time<select name="time" required><option value="">Select a time</option>'+''.join(f'<option>{h}:00</option>' for h in range(10,22))+'</select></label><label>Party size<select name="party">'+''.join(f'<option value="{n}" {"selected" if n==2 else ""}>{n} {"guest" if n==1 else "guests"}</option>' for n in range(1,9))+'</select></label>'
 else: fields+='<label class="full">Message<textarea name="message" rows="5" maxlength="2000" required></textarea></label>'
 return top+f'''<section class="section wrap form-layout"><aside>{eyebrow("Demonstration")}<h2>{'Table request.' if res else 'Café enquiries.'}</h2><p>{'Choose a date, time and party size to preview a booking request. All times use your local clock.' if res else 'For this fictional café, the form validates your details and previews a local confirmation.'}</p>{'' if res else '<div id="map"><h3>Location</h3><p>This portfolio café has no physical address.</p></div>'}</aside><form id="demo-form" data-type="{title}"><h3>{'Reservation details' if res else 'Your enquiry'}</h3><div class="fields">{fields}</div><button class="btn dark">{'Preview demo reservation' if res else 'Preview demo enquiry'}</button><p role="status" id="form-status"></p></form></section>'''+faq()
def page(key,body):
 title,desc=pages[key]
 nav=''.join(f'<a href="{k}.html" '+('aria-current="page"' if k==key else '')+f'>{v[0]}</a>' for k,v in pages.items())
 return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#10251f"><title>{title} | Urban Bites Café 3.0</title><meta name="description" content="{desc}"><meta property="og:title" content="{title} | Urban Bites Café 3.0"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><link rel="icon" href="assets/favicon.svg"><link rel="stylesheet" href="assets/css/site.css"><script defer src="assets/js/config.js"></script><script defer src="assets/js/menu-data.js"></script><script defer src="assets/js/site.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header><div class="wrap nav-wrap"><a href="index.html" class="brand" aria-label="Urban Bites Café home">{brand}</a><nav id="nav" aria-label="Main navigation">{nav}</nav><div class="nav-tools"><button id="open-bag" class="bag-btn" aria-label="Open demo bag">{ic('bag')}<span id="bag-count">0</span></button><button id="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="nav">{ic('menu')}</button></div></div></header><main id="main">{body}</main>
<footer><div class="wrap"><a href="index.html" class="brand">{brand}</a><p>Fictional restaurant · Freelance portfolio project<br>Orders and reservations are demonstrations.</p><button id="to-top">Back to top {ic('up')}</button></div></footer>
<dialog id="bag" aria-label="Demo shopping bag"><div class="dialog-head"><div>{eyebrow('Demonstration')}<h2>Your bag.</h2></div><button data-close aria-label="Close bag">{ic('close')}</button></div><div id="bag-items"></div><div id="bag-end"></div><p id="order-status" role="status"></p></dialog><div class="toast" id="toast" role="status"></div></body></html>'''
heroalt='Spaghetti with tomato sauce and fresh basil on a blue plate'
for key,fn in zip(pages,[home,about,menu,gallery,lambda:formpage(True),lambda:formpage(False)]):
 (root/f'{key}.html').write_text(page(key,fn()))
(root/'assets/js/menu-data.js').write_text('/* Display prices in whole Indian rupees. */\nconst cafeMenu = '+json.dumps(dishes,indent=2,ensure_ascii=False)+';\n')
(root/'assets/favicon.svg').write_text(mark.replace('<svg class="mark"','<svg xmlns="http://www.w3.org/2000/svg" color="#987432"'))
