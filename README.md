# ForexScope

**Mehmet Mutlu · Aktüerya Bilimleri**

Bir göstergenin yönü sık sık doğru tahmin etmesi, işlem maliyetlerinden sonra kazanç sağlamaya yeter mi? ForexScope, 2021–2025 döneminde sekiz döviz çifti ve dört emtiadaki 43 teknik kuralı bu soruyla inceliyor.

[Web uygulamasını aç](https://forexscope-mehmet.linenokapi256.chatgpt.site) · [Sunumu aç](ForexScope_Sunum.pdf) · [Raporu oku](ForexScope_Rapor.pdf) · [Python defterini incele](ForexScope.ipynb) · [Karşılaştırmaları indir](sonuclar.csv)

## Uygulamayı çalıştırma

Depoyu **Code → Download ZIP** ile indirip ayıklayın. Aynı dizindeki `index.html` dosyasını tarayıcıda açın. `data.js` ve `app.js` dosyaları yanında kalmalı. Uygulama arşivdeki sonuçları gösterir ve internet olmadan da çalışır.

1. USD/TRY, H1, CCI −100 üstüne, 2024–2025 seçimini inceleyin. 343 sinyalden 245’i isabetlidir.
2. Altın, H4 ve Ters çanak seçin. Beş sinyalin yalnızca biri isabetlidir.
3. Portföy bölümünde 0 ile 5 baz puanı karşılaştırın. 2024–2025’te 100.000 TL başlangıç bakiyesi sırasıyla 103.959,51 TL ve 99.596,87 TL olur.

## Yöntem ve sonuçlar

Dukascopy BID verisindeki 362.661 saatlik mumdan H4 ve D1 serileri üretildi. Her sinyal, on mum sonraki kapanışa göre değerlendirildi. 3.096 karşılaştırma bağımsız gözlemler değildir. Doji yön testlerine girmedi. 1.112 yaklaşık testte Newey–West standart hataları ve 3.024 yönlü adayı kapsayan Holm düzeltmesi kullanıldı.

Her iki dönemde incelenebilen 522 eşleşmeden 144’ü iki kez referansı aştı. İki dönemde de düzeltme sonrası pozitif ve anlamlı olan tek eşleşme USD/TRY saatlik CCI kuralıydı. Random Forest doğruluğu %52,31, sabit tahmin doğruluğu %50,99 oldu.

## Analizi yeniden çalıştırma

Google Colab'da **Dosya → Not defteri yükle** ile `ForexScope.ipynb` dosyasını açın. İlk hücrede `ForexScope_03_Veri.zip` arşivini seçip hücreleri sırayla çalıştırın. GitHub paketine tam veri arşivi dahil edilmedi. Uygulama önceden hesaplanmış özetleri ve örnek fiyat pencerelerini içerir.

Veri arşiviniz yoksa Python 3.12, Node.js 22 ve npm kurulu bir ortamda aşağıdaki komutları çalıştırabilirsiniz. Betik [dukascopy-node](https://www.dukascopy-node.app/instruments) 1.52.0 ile UTC saatlik BID kayıtlarını indirir. Ağ erişimi gerektirir. Kaynak zamanla güncellenebilir. CSV biçimi ve arşiv bilgileri de değişebileceğinden yeni ZIP birebir aynı olmayabilir.

```sh
python -m pip install -r requirements.txt
python veri_hazirla.py
```

Özgün girdi arşivinin SHA-256 değeri `adcf97ed58add8085ff31bf92baa061fcebc8530d34c9ca4a21a8866b81030ca`.

## Yorum sınırları

2024–2025 dönemi proje geliştirilirken incelendi. Sonuçlar keşif amaçlıdır. Simülasyon girişte varsayımsal toplam maliyet uygular. Gerçek ASK, değişken makas, taşıma maliyeti ve vergi dahil değildir. Uygulama canlı fiyat veya yatırım tavsiyesi sunmaz.
