# Canlı sunum: kurulum ve kullanım

Bir sunucu, dört tür ekran. Hangi ekrandan ilerlenirse hepsi aynı anda o slayda geçer.

| Ekran | Adres | Kim açar | Kod |
|---|---|---|---|
| Giriş | `/` | herkes | ekip ya da hoca kodu |
| Perde | `/perde` | projektöre bağlı bilgisayar | ekip kodu |
| Konuşmacı | `/konusmaci/dogukan`, `/konusmaci/haniye`, `/konusmaci/mahmut-furkan` | herkes kendi telefonunda | ekip kodu |
| Büyük metin (harici ekran) | `/konusmaci/<kişi>/ekran` | kürsüdeki dizüstü ya da ikinci monitör | ekip kodu |
| Hoca | `/hoca` | hocanın bilgisayarı ya da tableti | isteğe bağlı hoca kodu |

Ekip kodunu yazan, giriş sayfasında bütün ekranları görür. Hoca kodunu yazan doğrudan hoca ekranına gider.

## Hocanın cihazı

- Hoca kodu konuşmacı ekranlarını, büyük metni, perdeyi ve sunucu notlarını açmaz. Adresi elle yazınca da giriş sayfası gelir.
- Konuşma metni ve notlar hoca ekranına hiç gönderilmez.
- Bir cihazda tek oturum bulunur: hoca koduyla girilince o cihazdaki ekip oturumu kapanır, açık konuşmacı sekmeleri giriş sayfasına döner.
- Ekip oturumu açık bir cihazda `/hoca` açılırsa önce “Ekip oturumunu kapat ve hocaya ver” düğmesi çıkar.
- Hocanın cihazında ekip kodunu yazmayın, tarayıcıya kaydetmeyin.

## Sunucuya kurulum (Docker)

Gerekenler: Docker kurulu bir Linux sunucu, sunucuya yönlendirilmiş bir alan adı, açık 80 ve 443 portları.

1. Depoyu sunucuya indirin (`git clone`) ve klasörüne girin.
2. Ayar dosyasını oluşturup doldurun:

   ```bash
   cp kurulum/ornek.env sunum.env
   ```

3. Başlatın. HTTPS sertifikası kendiliğinden alınır.

   ```bash
   docker compose up -d --build
   ```

Sunucuda zaten nginx varsa `docker-compose.yml` içindeki `caddy` bölümünü silin, `sunum` bölümüne
`ports: ["127.0.0.1:3000:3000"]` ekleyin ve `kurulum/nginx.conf` içeriğini alan adının ayarına koyun.

Dikkat edilecekler:

- Uygulama **tek kopya** çalışmalı. Canlı durum sürecin belleğindedir; Vercel gibi sunucusuz ortamlarda ekranlar eşitlenmez.
- `EKIP_KODU` boşsa, 8 karakterden kısaysa ya da `HOCA_KODU` ile aynıysa perde ve konuşmacı ekranları açılmaz.
- Kodu değiştirip yeniden başlatınca eski girişler geçersiz olur.
- Sunucu yeniden başlarsa sunum kaldığı slayttan, sorularla birlikte devam eder (12 saat).

## Projektör

1. Projektörü bağlayın ve ekranı **genişletin**, yansıtmayın. Windows: `Win + P` → Genişlet. macOS: Sistem Ayarları → Ekranlar.
   Yansıtma açıksa konuşma metni de perdede görünür.
2. Chrome ya da Edge'de perdeyi açın. Sağ alttaki projektör düğmesine basıp projektörün ekranını seçin; tarayıcı ekran izni sorarsa izin verin.
   Olmazsa pencereyi projektöre sürükleyip F tuşuna basın.
3. Metni kendi ekranınızda isterseniz konuşmacı ekranındaki “Harici ekranda aç” düğmesini kullanın ve listeden projektörü **seçmeyin**.
4. Sunum kumandası hangi pencere öndeyse orada çalışır; perde ya da büyük metin penceresinden biri önde olsun.
5. Perde açıkken ekran kararmaz. Yine de bilgisayarı prize takın ve bildirimleri susturun.

## Sunum günü

1. Perde bilgisayarında perdeyi açıp projektörde tam ekran yapın.
2. Herkes kendi ekranını açsın. Konuşmacı ekranının üstünde “Perde” ve “Hoca” yeşil olmalı.
3. Prova yaptıysanız konuşmacı ekranında Metnim → Provayı sıfırla. Hocanın soruları da silinir.
4. İlk konuşmacı “Süreyi başlat”a bassın. Basılmazsa 2. slayda geçilince süre başlar.
5. Perdenin interneti kesilirse sunum perdede sürer; bağlantı gelince diğer ekranlar yetişir.

Kaydırıcı ve “Çalıştır” gibi düğmeler perde bilgisayarından kullanılır; sonuç bütün ekranlarda görünür.
Slaytlarda sol üstte adı yeşil olan kişi o slaydı anlatır.

## Yedek plan: sunucusuz, kendi bilgisayarınızda

Yalnızca sunucuya ulaşılamazsa gerekir. Sunumdan önce, internet varken bir kez çalıştırıp deneyin; ilk açılışta paketler kurulur ve sunum derlenir.

- **Windows:** [Node.js](https://nodejs.org) LTS sürümünü kurun, klasörü kopyalayın (`node_modules` ve `.next` hariç), `SUNUM-BASLAT.bat` dosyasına çift tıklayın.
  Güvenlik duvarı sorarsa özel ağlara izin verin; yoksa telefonlar bağlanamaz.
- **macOS, Linux:** `npm run sunum`

Kod ilk seferde sorulur ve `sunum.env` dosyasına yazılır. Açılan pencerede bilgisayarın ve telefonların gireceği adresler yazar.
Okul ağı cihazların birbirini görmesini engelliyorsa telefondan internet paylaşımı açın.

## Metni değiştirmek

- Konuşma metni ve hazır cevaplar: `src/server/script.json` (yalnızca giriş yapan ekibe gönderilir)
- Başlıklar, kısa özetler, görev dağılımı ve süreler: `src/data/flow.json` (hoca da görür)

Slaytlara tıklama ekler ya da çıkarırsanız `script.json` içindeki `step` ve `count` değerlerini de güncelleyin.
- Sunucu görünümündeki notlar (`/presenter`): `src/server/notes.json`
