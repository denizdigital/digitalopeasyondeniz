# Updates work/visual-requests.json for the 27.11.2026 brief: supersedes the growth folder, reconciles the platform logos
# with public/logos/SOURCES.txt, and adds the new requests with one tracked entry per file. Safe to re-run.
import json, os
P = 'work/visual-requests.json'
d = json.load(open(P, encoding='utf8'))
d['updated'] = '2026-11-27'
d['schema'] = 'id, priority, page, section, assetType (image|texture|model|video), purpose, files[{targetPath, aspectRatio, recommendedDimensions, textSafeArea, transparency, status}], prompt/brief, references, currentFallback, status'
d['note'] = ('Codex status=requested kayıtları üretir ve her dosyayı kendi targetPath yoluna koyar; eşleme src/corporate/assets.ts içinde '
  '(dosya gelince ilgili satırdaki yol değiştirilir, başka kod değişmez). Video ve GLB ayrı taleplerdir; tek bitmap bunların yerine geçmez. '
  'Gerçek müşteri işi/ekip fotoğrafı gibi görünen görsel üretme; temsili olduğu varlık kaydında kalır. DDO logosunu yeniden çizme.')
reqs = {r['id']: r for r in d['requests']}

def mark(rid, **kw):
    if rid in reqs: reqs[rid].update(kw)

mark('growth-black-folder', status='superseded', supersededOn='2026-11-27',
     supersededReason='27.11 brifi: siyah dosya/klasör iptal; kartlar solda istiflenir. Üretmeyin.')
logos = sorted(f for f in os.listdir('public/logos') if f.endswith('.svg')) if os.path.isdir('public/logos') else []
mark('commerce-platform-logos', status='integrated', deliveredOn='2026-11-23',
     deliveredFiles=['public/logos/' + f for f in logos],
     deliveryNotes='Her platformun kendi resmî sitesinden değiştirilmeden alınan SVG; kaynak adresleri public/logos/SOURCES.txt. Oranlar korunur (CSS yalnızca yükseklik verir). Marka kullanım izni ayrıca teyit edilmeli.')
mark('software-difference-4', status='requested', note27='Hâlâ geçerli (4 aşama). 27.11: ayrıca software-process-6 talebine bakın.')
mark('creative-loop', priority=1)

GA = d['globalArtDirection']
def files(*items):
    return [dict(zip(['targetPath', 'aspectRatio', 'recommendedDimensions', 'textSafeArea', 'transparency'], it)) | {'status': 'requested'} for it in items]

new = [
  {'id': 'growth-cards-3', 'priority': 1, 'page': '/', 'section': 'Büyüme tesadüf değildir — üç kart', 'assetType': 'image',
   'purpose': 'Her kart kendi gerçek işini anlatsın; şu anki görseller konuyla ilgisiz.',
   'files': files(['public/home/generated/growth-designed.webp', '4:5', '1200×1500', 'üst %38 koyu sade (başlık)', False],
                  ['public/home/generated/growth-managed.webp', '4:5', '1200×1500', 'üst %38 koyu sade', False],
                  ['public/home/generated/growth-developed.webp', '4:5', '1200×1500', 'üst %38 koyu sade', False]),
   'prompt': ('TASARLANIR: masada strateji ve tasarım çıktıları — basılı site akış şeması, tipografi provası, renk kartları, ekran tasarımı çıktısı; '
              'YÖNETİLİR: koordineli dijital operasyon — monitörde içerik takvimi ve kampanya planı, telefon önizlemesi, not kartları (sahte rakam/marka yok); '
              'GELİŞTİRİLİR: ölçüm ve iyileştirme — önce/sonra sayfa çıktıları, kırmızı kalemle işaretlenmiş form akışı, test notları. '
              'Fotoğraf gerçekliği, tek softbox ışık sol üstten, grafit masa, turkuaz yalnızca küçük vurgu. Ekranlarda okunur sahte istatistik/logo yok. ' + GA),
   'currentFallback': 'public/concepts/design.webp, manage.webp, develop.webp', 'status': 'requested'},
  {'id': 'growth-studio-background', 'priority': 2, 'page': '/', 'section': 'Büyüme bölümü arka planı (uzay yerine)', 'assetType': 'image',
   'purpose': 'Seçenek A (uygulanan yerel önizleme): koyu gerçek stüdyo, yumuşak hareket eden ışık, fiziksel malzemeler. Kod şu an CSS ışık katmanlarıyla çalışıyor; bu plaka derinlik katar.',
   'files': files(['public/home/generated/growth-studio-desktop.webp', '16:9', '2560×1440', 'orta %60 sade (kartlar üstte)', False],
                  ['public/home/generated/growth-studio-mobile.webp', '9:19.5', '1170×2532', 'orta sade', False]),
   'prompt': 'Boş, karanlık fotoğraf stüdyosu: grafit beton zemin, kâğıt fon (sweep) kenarı, sağda kapalı softbox kenarından sızan yumuşak ışık, toz yok, insan yok, yazı yok. ' + GA,
   'references': 'Seçenek B (sunulan alternatif, üretilmedi): mat/buzlu cam ve baskı yüzeylerinden sakin editoryal dünya.', 'currentFallback': 'CSS gradyan + hareketli ışık katmanı', 'status': 'requested'},
  {'id': 'home-service-hover', 'priority': 1, 'page': '/', 'section': 'Bir ürün sayfasının arkasında kimler var? — 4 hizmet karesi', 'assetType': 'image',
   'purpose': 'Masaüstünde hover/focus ile bölüm arka planı o hizmetin görseline geçer; mobilde dokunmayla seçilir.',
   'files': files(['public/home/generated/why-software.webp', '16:9', '2400×1350', 'sol %50 koyu (metin)', False],
                  ['public/home/generated/why-seo.webp', '16:9', '2400×1350', 'sol %50 koyu', False],
                  ['public/home/generated/why-creative.webp', '16:9', '2400×1350', 'sol %50 koyu', False],
                  ['public/home/generated/why-automation.webp', '16:9', '2400×1350', 'sol %50 koyu', False]),
   'prompt': 'UI/UX-yazılım: tasarımcı masası, iki ekranda arayüz bileşenleri ve kod; SEO & GEO: masada arama sonucu çıktıları ve soru-cevap kartları; Kreatif: ürün çekim seti, kamera ve softbox; AI otomasyon: ekip panosu, form→kayıt→bildirim akışını gösteren kartlar. ' + GA,
   'currentFallback': '/services/software.webp, /services/seo.webp, /worlds/camera.webp, /services/automation.webp', 'status': 'requested'},
  {'id': 'home-after-hover', 'priority': 2, 'page': '/', 'section': 'Yayından sonra', 'assetType': 'image',
   'purpose': 'İkinci (hover/focus) görsel; bir önceki bölümle aynı olmayacak.',
   'files': files(['public/home/generated/after-launch.webp', '16:9', '2400×1350', 'sol %50 koyu', False],
                  ['public/home/generated/after-launch-hover.webp', '16:9', '2400×1350', 'sol %50 koyu', False]),
   'prompt': 'Yayından sonra: gece ofis masasında açık dizüstünde yayınlanmış site, yanında haftalık iyileştirme notları; hover: aynı masada telefon testi ve işaretlenmiş form çıktısı. ' + GA,
   'currentFallback': '/services/desktop.webp + /services/editor.webp', 'status': 'requested'},
  {'id': 'social-ads-phone-screens', 'priority': 1, 'page': '/hizmetler/sosyal-medya-reklamlari', 'section': 'Hero — üç telefon', 'assetType': 'image',
   'purpose': 'Telefon ekranları: Meta reklam mobil yönetimi, TikTok reklam, LinkedIn reklam. Öncelik kullanıcıya ait paylaşılabilir gerçek ekran görüntüsü; yoksa resmî kamuya açık ürün görselleri (kaynak kaydıyla).',
   'files': files(['public/services/social-ads/screen-meta.webp', '9:19.5', '1170×2532', '-', False],
                  ['public/services/social-ads/screen-tiktok.webp', '9:19.5', '1170×2532', '-', False],
                  ['public/services/social-ads/screen-linkedin.webp', '9:19.5', '1170×2532', '-', False]),
   'prompt': 'Gerçek materyal yoksa: temsili ekranlar açıkça "temsili" olarak kayıtta kalır; kampanya adı, bütçe, sonuç sayısı, gerçek kişi/hesap adı içermez.',
   'currentFallback': 'Kodla çizilmiş temsili panel arayüzleri (sayfada "Temsili ekran" notu)', 'status': 'needs-owner-material'},
  {'id': 'software-process-6', 'priority': 1, 'page': '/hizmetler/software', 'section': 'Süreç 01–06', 'assetType': 'image',
   'purpose': 'Her adım kendi görseline bağlı; yatay seçim arka planı senkron değiştirir.',
   'files': files(['public/services/software/process-01-planning.webp', '16:9', '2400×1350', 'alt %40 koyu', False],
                  ['public/services/software/process-02-art-direction.webp', '16:9', '2400×1350', 'alt %40 koyu', False],
                  ['public/services/software/process-03-ux.webp', '16:9', '2400×1350', 'alt %40 koyu', False],
                  ['public/services/software/process-04-frontend.webp', '16:9', '2400×1350', 'alt %40 koyu', False],
                  ['public/services/software/process-05-backend.webp', '16:9', '2400×1350', 'alt %40 koyu', False],
                  ['public/services/software/process-06-launch.webp', '16:9', '2400×1350', 'alt %40 koyu', False]),
   'prompt': '01 planlama panosu/sitemap kartları; 02 sanat yönetimi: tipografi ve renk provaları; 03 UX: telefon prototipi ve wireframe çıktıları; 04 front-end: ekranda bileşen kodu ve tarayıcı önizlemesi; 05 back-end: sunucu/şema diyagramı ve terminal; 06 içerik ve yayın: içerik kontrol listesi ve yayındaki site. ' + GA,
   'currentFallback': 'mevcut görsellerden altı farklı eşleme (src/corporate/assets.ts SOFTWARE.process)', 'status': 'requested'},
  {'id': 'creative-loop', 'existing': True},
  {'id': 'brand-studio-route', 'priority': 1, 'page': '/hizmetler/brand', 'section': 'Açılış — ofis/stüdyo kamera rotası', 'assetType': 'video',
   'purpose': 'Tek tutarlı mekânda kesintisiz kamera rotası: geniş stüdyo → masa → kâğıt/kartvizit → bilgisayar → kutu ve telefon. Scroll ile ileri/geri scrub edilir (ScrubVideo).',
   'files': files(['public/brand/studio-route-desktop.mp4', '16:9', '1920×1080, H.264, her karede keyframe (GOP 1) veya ≤6 kare, 8–12 sn, sessiz', 'sol %40 başlık için sakin', False],
                  ['public/brand/studio-route-mobile.mp4', '9:16', '1080×1920, aynı kodlama', 'üst %30 sakin', False],
                  ['public/brand/studio-route-poster.webp', '16:9', '1920×1080 (ilk kare)', '-', False]),
   'prompt': 'Fotoğraf gerçekliğinde tasarım stüdyosu; tek dolly/crane hareketi; pamuk kâğıt lifleri, kartvizit kalınlığı, letterpress baskı, dizüstü cam/metal yansıması, karton kutu ve telefon temas gölgeleri. Logo/yazı alanları boş (DDO logosu kodla). Alternatif: aynı rota için gerçek GLB modeller (model_requests_3d).',
   'currentFallback': 'Mevcut prosedürel 3D IdentityStudio sahnesi (kalite kabul edilmedi; final sayılmaz)', 'status': 'requested'},
  {'id': 'brand-applications', 'priority': 2, 'page': '/hizmetler/brand', 'section': 'Uygulamadan Seçtiklerimiz', 'assetType': 'image',
   'purpose': 'Gerçekçi kartvizit, baskı, ambalaj, kırtasiye ve marka uygulaması örnekleri (örnek uygulama; müşteri işi diye sunulmaz).',
   'files': files(['public/brand/applications/business-cards.webp', '4:5', '1200×1500', '-', False],
                  ['public/brand/applications/letterhead.webp', '4:5', '1200×1500', '-', False],
                  ['public/brand/applications/packaging.webp', '4:5', '1200×1500', '-', False],
                  ['public/brand/applications/stationery.webp', '4:5', '1200×1500', '-', False],
                  ['public/brand/applications/signage.webp', '4:5', '1200×1500', '-', False],
                  ['public/brand/applications/social-kit.webp', '4:5', '1200×1500', '-', False]),
   'prompt': 'Kurgusal nötr bir marka (isim/logo yok veya boş alan) ile: kalın pamuk kâğıt kartvizitler, antetli kâğıt, karton kutu, kırtasiye seti, cephe tabelası, sosyal medya şablon baskıları. ' + GA,
   'currentFallback': 'mevcut marka görselleri', 'status': 'requested'},
  {'id': 'drone-flight', 'priority': 1, 'page': '/hizmetler/drone', 'section': 'Hero — drone kamerasından yolculuk', 'assetType': 'video',
   'purpose': 'Scroll ile scrub edilen üç bölüm: açık arazi (parsel çizgileri SVG ile üstte), şehir/açık alan, ofis/restoran içi. Kullanım hakkı belgeli footage veya yetkili üretim.',
   'files': files(['public/drone/flight-land.mp4', '16:9', '1920×1080 H.264 GOP≤6, 6–10 sn, sessiz', 'orta-alt başlık alanı sakin', False],
                  ['public/drone/flight-city.mp4', '16:9', 'aynı', 'aynı', False],
                  ['public/drone/flight-interior.mp4', '16:9', 'aynı', 'aynı', False],
                  ['public/drone/flight-mobile.mp4', '9:16', '1080×1920 tek parça (üç bölüm art arda)', 'üst %30', False],
                  ['public/drone/flight-poster.webp', '16:9', '1920×1080', '-', False]),
   'prompt': 'Gerçek drone görüntüsü: tarla/arsa üzerinde ileri uçuş, şehir kenarına geçiş, bir ofis veya restoran içinde yavaş FPV geçişi. Lisans ve kaynak dosyası public/drone/SOURCES.txt.',
   'currentFallback': 'Fotoğraf katmanlı scroll sahnesi (final sayılmaz)', 'status': 'requested'},
  {'id': 'drone-model', 'priority': 2, 'page': '/hizmetler/drone', 'section': 'Drone görünür olur + sayfa boyunca küçük takip öğesi', 'assetType': 'model',
   'purpose': 'Kamera drone bakışından çıkınca görünen ve sayfada küçük eşlik eden drone.',
   'files': files(['public/models/drone.glb', '-', '≤1.5 MB, ≤40k üçgen, PBR (baseColor/ORM/normal 1k), pervaneler ayrı node (rotor_1..4)', '-', True]),
   'prompt': 'Gerçekçi, markasız dört rotorlu kamera dronu; mat grafit gövde, turkuaz yok; gimbal kamera.', 'currentFallback': 'SVG çizim drone', 'status': 'requested'},
  {'id': 'automation-scenarios', 'priority': 2, 'page': '/hizmetler/automation', 'section': 'Kullanım senaryoları', 'assetType': 'image',
   'purpose': 'Dört gerçek iş süreci: talep→CRM→ekip bildirimi; e-ticaret sipariş operasyonu; müşteri sorusu sınıflama; içerik onay akışı.',
   'files': files(['public/services/automation/lead-to-crm.webp', '4:3', '1600×1200', 'alt %35', False],
                  ['public/services/automation/order-ops.webp', '4:3', '1600×1200', 'alt %35', False],
                  ['public/services/automation/support-triage.webp', '4:3', '1600×1200', 'alt %35', False],
                  ['public/services/automation/content-approval.webp', '4:3', '1600×1200', 'alt %35', False]),
   'prompt': 'Ofis ortamında gerçekçi ekran/çıktı sahneleri; sahte müşteri logosu, sahte rakam yok. ' + GA, 'currentFallback': 'mevcut görseller', 'status': 'requested'},
  {'id': 'team-portraits', 'priority': 3, 'page': '/hakkimizda', 'section': 'Ekip', 'assetType': 'image',
   'purpose': 'Gerçek fotoğraflar gelene kadar: kişi olmayan rol kartı görselleri (çalışma masası/araçlar). Verilen üç gerçek isme AI portre ATANMAZ.',
   'files': files(['public/team/role-founder.webp', '4:5', '900×1125', '-', False], ['public/team/role-commerce.webp', '4:5', '900×1125', '-', False],
                  ['public/team/role-software.webp', '4:5', '900×1125', '-', False], ['public/team/role-ads.webp', '4:5', '900×1125', '-', False],
                  ['public/team/role-creative.webp', '4:5', '900×1125', '-', False], ['public/team/role-drone.webp', '4:5', '900×1125', '-', False]),
   'prompt': 'Rol nesneleri natürmortu (insan yüzü yok). Gerçek ekip fotoğrafları kullanıcıdan gelince aynı yola konur.', 'currentFallback': 'baş harf rozetleri', 'status': 'needs-owner-material'},
]
for r in new:
    if r.get('existing'): continue
    reqs[r['id']] = r
d['requests'] = list(reqs.values())
d.setdefault('integrated_without_generation', [])
d['integrated_without_generation'] = [
  {'id': 'reference-site-screenshots', 'files': 'public/references/sites/<slug>/{desktop,mobile,scroll}.webp',
   'note': '27.11.2026 tarihli yayındaki sitelerin ekran görüntüleri (scripts/capture-reference-sites.mjs). Referans kapakları ve UI/UX laptop ekranında kullanılır; kullanıcı gerçek proje görsellerini panelden yükleyince kapaklar değişir.'},
  {'id': 'operator-v2', 'files': 'public/brand/operator/the-operator-v2.webp', 'note': 'Kullanıcının seçtiği beyaz saçlı karakter; korunur.'},
]
json.dump(d, open(P, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(d['requests']), 'requests')
