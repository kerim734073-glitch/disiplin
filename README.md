# Disiplin

Kerim'in 84 günlük disiplin takip uygulaması. 24 Aralık 2026 – 17 Mart 2027.

**Uygulama:** [https://kerim734073-glitch.github.io/disiplin/](https://kerim734073-glitch.github.io/disiplin/)

Bu uygulama tamamen senin telefonunda çalışır. Hesap yok, sunucu yok, ücretli servis yok. Kayıtların yalnızca bu cihazda saklanır.

## Ana ekrana ekleme (Android, Chrome)

1. Chrome'da [uygulama linkini](https://kerim734073-glitch.github.io/disiplin/) aç.
2. Sağ üstteki üç noktaya dokun.
3. **Ana ekrana ekle** veya **Uygulamayı yükle** seçeneğine dokun.
4. Onayla. Disiplin simgesi ana ekranda görünür.
5. Bundan sonra internet olmasa da ana ekrandaki simgeden açabilirsin. İlk açılışı bir kez internet varken yapman yeterli; sonra çevrimdışı çalışır.

## Yedek alma ve geri yükleme

Kayıtlar telefonun tarayıcı deposunda durur. Chrome verisini silersen veya telefonu değiştirirsen yedek gerekir.

1. Uygulamada **Ayarlar**'a gir.
2. **Yedeği indir** ile bir JSON dosyası kaydet. İstersen **Yedeği panoya kopyala** da kullanabilirsin.
3. Geri yüklemek için **Yedek dosyası seç**.
   - **Birleştir:** telefondaki günler kalır, yedekteki yeni kayıtlar eklenir.
   - **Değiştir:** telefondaki kayıtlar yedektekiyle değişir.

Panel, son yedekten 7 gün geçtiyse nazikçe hatırlatır.

Tema da Ayarlar'dan seçilir ve bu telefonda saklanır.

## Veriler nerede?

Tüm işaretler, puanlar, pazar ölçümleri ve gün sonu notların yalnızca senin telefonunda kalır. Hiçbir yere gönderilmez.

## Geliştirme

```bash
npm install
npm test
npm run build
npm run preview
```

`main` dalına gelen her güncelleme GitHub Pages'e otomatik yayınlanır. Yeni sürüm gelince uygulama **Yeni sürüm var — yenile** der; kayıtların silinmez.
