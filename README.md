# Nefes

Silüetten bir dünya, tek bir düğme: nefesini tut. Tutunca dün gelir, bırakınca bugün.

**[▶ Tarayıcıda oyna](https://numanak.com/nefs/)** · [Tanıtım videosu](https://numanak.com/nefs/tanitim.mp4) · [English](https://numanak.com/nefs/en/)

[![Nefes: kandilli bir odada, sofranın yanında duran küçük kız](icons/og.jpg)](https://numanak.com/nefs/)

> A silhouette world and a single button: hold your breath. Yesterday returns while you hold it. A puzzle platformer about a girl searching for the owner of the house she woke up in. Turkish voice, Turkish and English subtitles.

Bir evden çıkan küçük bir kızın, o evin sahibini arayışı. On bölüm, 61 oda. Limbo'dan ilham alan, bulmacalı bir platform oyunu. Adı *nefes* ve *nefs* sözcüklerinin ikisini de taşır; adres bu yüzden `/nefs/`.

![Nefes: yıkık bir kentte duran kızın arkasından ona uzanan gölgesi](tanitim.jpg)

- Bilgisayar, telefon ve tablet. Ana ekrana eklenince çevrimdışı da çalışır.
- Türkçe ses, Türkçe ve İngilizce altyazı.
- Sıfır bağımlılık: saf JavaScript, Canvas ve WebGL. Derleme adımı yok.
- Hayvanlar her karede heykel gibi ışıklandırılır (`js/hacim.js`), nefis kızın kendi gölgesinden doğrulur (`js/golge.js`), vesveseler topraktan uzanan kollardır (`js/siluet.js`, `js/vesvese.js`).

## Çalıştırma

Klasörü herhangi bir statik sunucuyla aç: `python3 -m http.server`, sonra `http://localhost:8000`.

## Kaynaklar

Sesler ve müzik ElevenLabs ile, doğa sesleri Kenney ve OpenGameArt gönüllüleri. Ayrıntı: [`snd/KAYNAK.txt`](snd/KAYNAK.txt)

## Yazar

**Numan AK** · [numanak.com](https://numanak.com) · [GitHub](https://github.com/numan-ak) · [LinkedIn](https://www.linkedin.com/in/numan-ak) · [hello@numanak.com](mailto:hello@numanak.com)

## Lisans

Kod [MIT](LICENSE). `snd/` klasöründeki ses kayıtları MIT lisansına dâhil değildir; her birinin kaynağı ve lisansı `snd/KAYNAK.txt` dosyasında.
