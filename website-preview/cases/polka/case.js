const translations = {
  en: {
    skip:'Skip to content', back:'Back to portfolio', tag:'FULL-STACK · DEMO PROJECT',
    lead:'An online grocery store with orders, an admin panel and a point of sale.',
    heroNote:'From choosing a flavour to tracking an order and issuing a digital receipt.',see:'View workflows',code:'Code on GitHub',
    shopCaption:'Storefront from the working demo',shopAlt:'Polka storefront with categories, product cards, and variant selection',
    factsProducts:'product cards',factsVariants:'purchasable variants',factsCategories:'categories',
    ordersTag:'ONLINE ORDER',ordersTitle:'From the storefront to order preparation',
    ordersLead:'A shopper chooses a size or flavour and places an order. The administrator sees the same items and updates the status, which also appears in the shopper’s order history.',
    checkoutCaption:'Shopper · cart',checkoutNote:'Two sizes of the same coffee stay on separate lines at different prices.',
    checkoutAlt:'Side cart with two sizes of coffee on separate lines',
    ordersCaption:'Administrator · order management',ordersNote:'Find orders by number or customer, filter by status and update the status in place.',
    ordersAlt:'Orders screen with search, filters, and a status control',
    cashTag:'SEPARATE WORKFLOW · POINT OF SALE',cashTitle:'Scan an item, issue a receipt',
    cashLead:'The cashier finds an item by name or code, adds it by QR scan or manually, changes quantity and issues a demo receipt. The receipt is saved to history.',
    cashCaption:'Cashier · workspace',cashNote:'Product search and entry on the left; current receipt and total on the right.',
    cashAlt:'Cashier workspace with product search, receipt lines, and total',
    receiptCaption:'Digital receipt',receiptNote:'Items, loyalty points, QR code and a print layout.',
    receiptAlt:'Demo receipt for 4,170 tenge, with line items and a QR code',
    roleTag:'MY ROLE',roleTitle:'Interface design and full-stack development',
    roleNote:'I redesigned the storefront and staff workspace, expanded the catalogue and mapped variants to individual product IDs. Cart, orders and receipts remain stored on the server.',
    demoNote:'Screenshots use an isolated demo database and test data. No real payments are taken.',
    run:'Run the demo',mobileCaption:'Storefront at mobile width',mobileAlt:'Mobile storefront with search, categories and a two-column catalogue',
    author:'Alena Guseva · portfolio',all:'All projects',close:'Close',zoom:'Enlarge',title:'Polka · Alena Guseva case study',
  },
  kk: {
    skip:'Мазмұнға өту',back:'Портфолиоға оралу',tag:'FULL-STACK · ДЕМО-ЖОБА',
    lead:'Онлайн тапсырысы, әкімші панелі және кассасы бар азық-түлік дүкені.',
    heroNote:'Дәмді таңдаудан бастап тапсырыс күйін бақылау мен электрондық чек беруге дейін.',see:'Сценарийлерді көру',code:'GitHub-тағы код',
    shopCaption:'Жұмыс істеп тұрған демо дүкеннің сөресі',shopAlt:'«Полка» сөресі: санаттар, тауар карточкалары және нұсқаны таңдау',
    factsProducts:'тауар карточкасы',factsVariants:'сатылатын тауар нұсқасы',factsCategories:'санат',
    ordersTag:'ОНЛАЙН ТАПСЫРЫС',ordersTitle:'Сөреден тапсырысты жинауға дейін',
    ordersLead:'Сатып алушы көлемді не дәмді таңдап, тапсырыс береді. Әкімші сол тауарларды көріп, тапсырыс құрамын тексереді және күйін өзгертеді. Жаңа күй сатып алушының тапсырыстар тарихында көрінеді.',
    checkoutCaption:'Сатып алушы · себет',checkoutNote:'Бір кофенің екі көлемі себетте бағалары бөлек екі жол болып қалады.',
    checkoutAlt:'Бүйірлік себетте кофенің екі көлемі бөлек жолдарда көрсетілген',
    ordersCaption:'Әкімші · тапсырыстарды басқару',ordersNote:'Нөмірі не клиенті бойынша іздеу, сүзгілер және осы бетте күйді өзгерту.',
    ordersAlt:'Іздеу, сүзгілер және күйді өзгерту тетігі бар тапсырыстар панелі',
    cashTag:'БӨЛЕК СЦЕНАРИЙ · КАССА',cashTitle:'Тауарды сканерлеу және чек беру',
    cashLead:'Кассир тауарды атауы не коды арқылы тауып, QR-кодпен немесе қолмен қосады, санын өзгертеді және демо-чек береді. Чек тарихта сақталады.',
    cashCaption:'Кассир · жұмыс орны',cashNote:'Сол жақта тауарды іздеу және қосу, оң жақта чек пен қорытынды сома.',
    cashAlt:'Тауар іздеу, чек құрамы және қорытынды сомасы бар кассир экраны',
    receiptCaption:'Электрондық чек',receiptNote:'Тауарлар тізімі, бонустық ұпайлар, QR-код және басып шығару нұсқасы.',
    receiptAlt:'Тауарлар құрамы және QR-коды бар 4 170 теңгелік демо-чек',
    roleTag:'МЕНІҢ РӨЛІМ',roleTitle:'Интерфейс дизайны және full-stack әзірлеу',
    roleNote:'Сөре мен жұмыс панелін жаңарттым, каталогты кеңейттім және нұсқаларды бөлек тауар кодтарымен байланыстырдым. Себет, тапсырыстар мен чектер серверде сақталады.',
    demoNote:'Скриншоттарда оқшауланған демо-база мен сынақ деректері көрсетілген. Нақты төлем алынбайды.',
    run:'Демоны іске қосу',mobileCaption:'Сөренің мобильді нұсқасы',mobileAlt:'Іздеу, санаттар және екі бағанды каталогы бар мобильді сөре',
    author:'Алёна Гусева · портфолио',all:'Барлық жобалар',close:'Жабу',zoom:'Үлкейту',title:'Полка · Алёна Гусеваның кейсі',
  },
}

const strings = [...document.querySelectorAll('[data-i]')]
const pictures = [...document.querySelectorAll('[data-alt]')]
const buttons = [...document.querySelectorAll('[data-zoom]')]
const languageButtons = [...document.querySelectorAll('[data-lang]')]
const originals = new Map(strings.map(element => [element, element.textContent]))
const originalAlts = new Map(pictures.map(element => [element, element.alt]))
const viewer = document.querySelector('.viewer')
const zoomed = viewer.querySelector('img')
const caption = viewer.querySelector('#viewer-label')
const close = viewer.querySelector('.viewer-close')
const title = document.title
let origin

function setLanguage(requested) {
  const lang = ['ru','kk','en'].includes(requested) ? requested : 'ru'
  const dict = translations[lang] || {}
  document.documentElement.lang = lang
  document.title = dict.title || title
  try { localStorage.setItem('alena-portfolio-language', lang) } catch {}
  for (const button of languageButtons) button.setAttribute('aria-pressed', String(button.dataset.lang === lang))
  for (const element of strings) element.textContent = dict[element.dataset.i] || originals.get(element)
  for (const element of pictures) element.alt = dict[element.dataset.alt] || originalAlts.get(element)
  for (const button of buttons) button.setAttribute('aria-label', `${dict.zoom || 'Увеличить'}: ${button.querySelector('img').alt}`)
  close.setAttribute('aria-label', close.textContent)
}

for (const button of languageButtons) button.addEventListener('click', () => setLanguage(button.dataset.lang))
let saved
try { saved = localStorage.getItem('alena-portfolio-language') } catch {}
setLanguage(saved)

for (const button of buttons) button.addEventListener('click', () => {
  const image = button.querySelector('img')
  origin = button
  zoomed.src = image.src
  zoomed.alt = image.alt
  caption.textContent = button.closest('figure').querySelector(`[data-i="${button.dataset.caption}"]`).textContent
  viewer.showModal()
  close.focus()
})
close.addEventListener('click', () => viewer.close())
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return
  const rect = viewer.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close()
})
viewer.addEventListener('close', () => origin?.focus())
