# Fahrettin Altay İskelesi kuyruk analizi: canlı sunum

IND 3205 Stokastik Süreçler dönem projesi. 52 slaytlık sunum tarayıcıda çalışır ve bütün ekranlar aynı anda ilerler:

- **Perde:** projektöre yansıyan slaytlar
- **Konuşmacı ekranı:** herkesin kendi telefonunda ne söyleyeceği
- **Hoca ekranı:** canlı slayt, özet, sonuçlar ve soru gönderme

![Giriş sayfası](kurulum/gorseller/giris.jpg)

---

# Bilgisayara nasıl kurulur?

Hiç bilmiyorsan da olur. Sırayla yap, adım atlama. İlk kurulum internet hızına göre 5–15 dakika sürer, sonraki açılışlar birkaç saniye.

Bilgisayarına göre birini seç: [Windows](#windows) ya da [Mac](#mac).

## Windows

### 1. Node.js'i kur

Sunumu çalıştıran program bu. Bir kez kurulur.

1. <https://nodejs.org> adresini aç.
2. Üzerinde **LTS** yazan sürümü indir.
3. İnen dosyaya çift tıkla. Hep **Next** de, sonunda **Install**, en son **Finish**. Hiçbir ayarı değiştirme.

### 2. Sunumu indir

1. Bu sayfanın üst kısmındaki yeşil **Code** düğmesine bas.
2. **Download ZIP** seç.

### 3. ZIP'i çıkar

Bu adımı atlarsan sunum açılmaz.

1. **İndirilenler** klasörünü aç.
2. İnen ZIP dosyasına **sağ tıkla**, **Tümünü ayıkla** de, sonra **Ayıkla**.
3. Açılan klasörün içine gir. İçinde `SUNUM-BASLAT` adlı dosyayı görene kadar klasörleri aç.

### 4. Başlat

1. `SUNUM-BASLAT` dosyasına çift tıkla.
2. Mavi bir **"Windows bilgisayarınızı korudu"** penceresi çıkarsa **Ek bilgi**, sonra **Yine de çalıştır** de.
3. Siyah bir pencere açılır. İlk seferde birkaç dakika yazı akar, bekle. **Bu pencereyi kapatma.**
4. Güvenlik duvarı sorarsa **Özel ağlar** kutusunu işaretle ve **Erişime izin ver** de. Yoksa telefonlar bağlanamaz.

Şimdi [Kod belirle](#kod-belirle) bölümüne geç.

## Mac

### 1. Node.js'i kur

1. <https://nodejs.org> adresini aç.
2. Üzerinde **LTS** yazan sürümü indir.
3. İnen dosyaya çift tıkla, hep **Devam** de, sonunda **Yükle**. Mac şifreni sorar, bu normal.

### 2. Sunumu indir

1. Bu sayfanın üst kısmındaki yeşil **Code** düğmesine bas.
2. **Download ZIP** seç.
3. **İndirilenler** klasöründe ZIP duruyorsa çift tıkla, yanında bir klasör oluşur.

### 3. Başlat

1. Klavyede **Command + Boşluk** tuşlarına bas, `Terminal` yaz, **Enter**'a bas.
2. Açılan pencereye `cd` yaz ve bir **boşluk** bırak. Enter'a basma.
3. İndirdiğin klasörü fareyle tutup Terminal penceresinin içine bırak. Klasörün yolu kendiliğinden yazılır.
4. **Enter**'a bas.
5. Şunu yaz ve **Enter**'a bas:

   ```bash
   npm run sunum
   ```

6. İlk seferde birkaç dakika yazı akar, bekle. **Bu pencereyi kapatma.**

## Kod belirle

İlk açılışta pencerede şu yazı çıkar:

```text
Ekip kodu belirleyin (en az 8 karakter, boşluk ve tırnak olmadan):
```

Aklında kalacak bir kod yaz ve **Enter**'a bas. Başka yerde kullandığın bir şifreyi yazma. Kod bir daha sorulmaz. Unutursan klasördeki `sunum.env` dosyasını Not Defteri ya da TextEdit ile aç, orada yazar.

Tarayıcı kendiliğinden açılır. Kodu yaz, **Gir**'e bas. Bütün ekranların listesi gelir. Kurulum bitti.

---

# Nasıl kullanılır?

## Kim nereye girer?

| Kim | Ne yapar |
|---|---|
| Projektöre bağlı bilgisayar | Girişte **Perdeyi aç** |
| Doğukan, Haniye, Mahmut Furkan | Telefonda kendi adının yanındaki **Ekranımı aç** |
| Hoca | Hoca koduyla girer, konuşmacı ekranlarını göremez |

![Konuşmacının telefonu: canlı metin, sorular, hazırlık](kurulum/gorseller/konusmaci.jpg)

## Telefonla bağlanmak

1. Telefon ile bilgisayar **aynı Wi-Fi ağında** olsun.
2. Siyah pencerede (Mac'te Terminal'de) **Telefon, hoca** yazan satıra bak. `http://192.168.…` ile başlayan bir adres var.
3. Bu adresi telefonun tarayıcısına aynen yaz.
4. Ekip kodunu yaz, kendi ekranını aç.

Okulun Wi-Fi'ı izin vermiyorsa bir telefondan internet paylaşımı aç, bilgisayarı ve diğer telefonları ona bağla.

## Hocaya kod vermek

1. Sunumu durdur (siyah pencerede **Ctrl + C**).
2. Klasördeki `sunum.env` dosyasını Not Defteri ya da TextEdit ile aç.
3. Altına bir satır ekle ve kaydet. Ekip kodundan **farklı** olsun:

   ```text
   HOCA_KODU=buraya-hocanin-kodu
   ```

4. Sunumu yeniden başlat.

Bu satırı eklemezsen hoca ekranı kod sormadan açılır. İki durumda da hoca konuşmacı ekranlarına giremez. Hocanın cihazında ekip kodunu hiç yazma.

## Projektöre bağlamak

1. Kabloyu tak.
2. Ekranı **genişlet**, yansıtma. Yansıtırsan konuşma metnini herkes görür.
   - Windows: **Windows + P**, sonra **Genişlet**
   - Mac: **Sistem Ayarları**, **Ekranlar**, projektörü seç, **Genişletilmiş ekran**
3. Perde penceresini fareyle projektörün ekranına sürükle ve **F** tuşuna bas. Tam ekran olur.

## Tuşlar

| Tuş | Ne yapar |
|---|---|
| → | İleri |
| ← | Geri |
| F | Tam ekran |

Sunum kumandası da çalışır.

## Kapatmak ve yeniden açmak

- **Kapatmak:** siyah pencereyi (Mac'te Terminal'i) kapat.
- **Yeniden açmak:** Windows'ta `SUNUM-BASLAT` dosyasına çift tıkla. Mac'te başlatma adımını tekrarla.

---

# Bir şey ters giderse

| Sorun | Çözüm |
|---|---|
| "Node.js kurulu degil" yazıyor | Node.js'i kur, bilgisayarı yeniden başlat, tekrar dene |
| `npm: command not found` | Aynısı: Node.js kurulu değil ya da Terminal'i kapatıp açman gerekiyor |
| Çift tıklayınca pencere hemen kapanıyor | ZIP'i çıkarmamışsın, "Tümünü ayıkla" adımına dön |
| "Paketler kurulamadı" | İnternet yok ya da okul ağı engelliyor. Telefondan internet paylaşıp yeniden dene |
| Tarayıcı kendiliğinden açılmadı | Siyah pencerede **Bu bilgisayar** yazan adresi tarayıcıya yaz |
| Telefonda sayfa açılmıyor | Aynı Wi-Fi'da mı? Windows'ta güvenlik duvarına izin verdin mi? |
| Kodu unuttum | `sunum.env` dosyasını aç, orada yazıyor |
| Slaytlar 1. slaytta değil | Konuşmacı ekranında **Metnim**, en altta **Sıfırla**. Hocanın gönderdiği sorular da silinir |

---

# İnternete (sunucuya) kurmak

Adım adım anlatımı [KURULUM.md](KURULUM.md) dosyasında. Kısaca, Docker kurulu bir Linux sunucuda:

```bash
git clone https://github.com/dengexco/fahrettin-altay-iskelesi-sunum.git
```

```bash
cd fahrettin-altay-iskelesi-sunum && cp kurulum/ornek.env sunum.env
```

`sunum.env` dosyasını açıp alan adını ve kodları yaz, sonra:

```bash
docker compose up -d --build
```

Vercel gibi yerlerde çalışmaz: ekranların birbirini izlemesi için programın tek kopya olarak sürekli açık kalması gerekir.

# Klasörde ne var?

| Yer | İçerik |
|---|---|
| `src/slides` | Slaytlar |
| `src/server/script.json` | Konuşma metni, sorular ve cevaplar |
| `src/data/flow.json` | Görev dağılımı ve süreler |
| `analysis/veri` | Sahada toplanan veri |
| `analysis/kod/python/queue_project.py` | Kuyruk modelleri ve benzetim |
| `analysis/kod/python/extra_tests.py` | Ki-kare testi ve 30 × 100 denemesi |

Hesapları kendin çalıştırmak için Python 3 yeterli:

```bash
cd analysis/kod/python && python3 queue_project.py && python3 extra_tests.py
```

# Ekip

Doğukan Ercan, Haniye Housseini, Mahmut Furkan Çiçek
