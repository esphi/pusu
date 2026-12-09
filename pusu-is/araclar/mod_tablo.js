/* PUSU — Eğlence modları tablosu (2026-12-09). mod_yama.py bunu hem oyun.js'in hem isci.js'in başına koyar.
   Alanlar oyunun kendi mod tablosuyla aynı (ad, ac, hedef, raund, alis, raundlu); lesYok: leş skor vermez (puan modla gelir). */
var PUSU_MODLAR = {
  kumar: { ad: "Kumarhane", ac: "Her raund herkese rastgele silah, rastgele skin ve rastgele karakter. Para yok, alışveriş yok. İlk 7 raund.", hedef: 7, raund: 80, alis: 4, raundlu: 1 },
  cark: { ad: "Çark", ac: "Her raund çark döner ve raundun kuralını seçer: sadece kafa, herkes AWP, ay yerçekimi, sınırsız mermi... İlk 7 raund.", hedef: 7, raund: 85, alis: 10, raundlu: 1 },
  degis: { ad: "Kurban Değişimi", ac: "Ölen hemen doğar. Her 25 saniyede herkesin silahı rastgele değişir. İlk 40 leş.", hedef: 40, raund: 600, alis: 0 },
  tekmermi: { ad: "Tek Mermi", ac: "Desert Eagle, tek mermi, tek atar. Leş alan mermi kazanır, ıskalayan bıçakla kalır. İlk 25 leş.", hedef: 25, raund: 600, alis: 0 },
  avci: { ad: "Avcı", ac: "Her raund biri Avcı olur: 300 can, zırh, hız, AK-47. Geri kalan herkes tabancayla ona karşı (1v3, 1v5). İlk 5 raund.", hedef: 5, raund: 75, alis: 3, raundlu: 1 },
  vip: { ad: "Başkan", ac: "Saldıranlar tabancalı Başkan'ı yeşil çıkış noktasına götürür, savunanlar onu indirir. İlk 7 raund.", hedef: 7, raund: 90, alis: 10, raundlu: 1 },
  zombi: { ad: "Zombi", ac: "Zombinin bıçakladığı zombi olur, zombiler tekrar doğar. Süre bitene kadar yaşayan insanlar kazanır. İlk 5 raund.", hedef: 5, raund: 100, alis: 3, raundlu: 1 },
  kral: { ad: "Kral Öldü", ac: "Her takımın bir kralı var: 200 can, haritada herkese işaretli. Kralı düşen takım raundu kaybeder. İlk 7 raund.", hedef: 7, raund: 90, alis: 10, raundlu: 1 },
  esya: { ad: "Eşya Avı", ac: "Saklananlar varil, sandık, saksıya dönüşür; avcılar 15 sn kör bekler, sonra arar. Her atış avcıya can yedirir. İlk 5 raund.", hedef: 5, raund: 120, alis: 3, raundlu: 1 },
  hain: { ad: "Hain Var", ac: "Herkes aynı takımda görünür ama aranızda hain var. Hainler gizlice herkesi indirir, masumlar hainleri bulur. İlk 5 raund.", hedef: 5, raund: 150, alis: 3, raundlu: 1 },
  kedi: { ad: "Kedi-Fare", ac: "Işıklar kapalı. Kedilerin feneri ve pompalısı var, fareler karanlıkta bıçakla saklanır. İlk 5 raund.", hedef: 5, raund: 100, alis: 3, raundlu: 1 },
  tepe: { ad: "Tepenin Hâkimi", ac: "Bölgeyi tek başına tutan takım saniyede 1 puan alır. Bölge 45 sn'de bir yer değiştirir. İlk 100 puan.", hedef: 100, raund: 600, alis: 0, lesYok: 1 },
  bayrak: { ad: "Bayrak Kap", ac: "Rakibin bayrağını kap, kendi üssüne getir. Kendi bayrağın yerindeyken sayılır. İlk 3 bayrak.", hedef: 3, raund: 600, alis: 0, lesYok: 1 },
  son: { ad: "Son Kalan", ac: "Takım yok, herkes tek. Daralan çember, yerden silah topla, ayakta kalan raundu alır. İlk 3 galibiyet.", hedef: 99, raund: 120, alis: 3, raundlu: 1 },
  ay: { ad: "Ay Arenası", ac: "Ay yerçekimi, herkese AWP. Havada keskin nişan, bhop serbest. İlk 30 leş.", hedef: 30, raund: 600, alis: 0 },
  patates: { ad: "Sıcak Patates", ac: "Paket birine yapışır ve 15 sn'de patlar. Bıçakla rakibe geçir, kurtul. Ayakta kalan takım raundu alır. İlk 7 raund.", hedef: 7, raund: 120, alis: 3, raundlu: 1 },
};
/* Lobi kartı: [kapak haritası, kısa açıklama, alt satır] — yalnız oyun.js kullanır */
var PUSU_ZK = {
  kumar: ["kahvalti", "Rastgele silah, rastgele skin, rastgele karakter.", "Raundlu"],
  cark: ["aktuel", "Her raund çark döner, kural değişir.", "Raundlu"],
  degis: ["depo", "Her 25 saniyede herkesin silahı değişir.", "En çok 10 dk"],
  tekmermi: ["teras", "Tek mermili Desert Eagle, tek atar.", "En çok 10 dk"],
  avci: ["harran", "Bir Avcı'ya karşı herkes: 1v3, 1v5.", "Raundlu, avcı döner"],
  vip: ["istasyon", "Başkan'ı çıkışa götür ya da indir.", "Raundlu, taraf değişir"],
  zombi: ["gobek", "Bıçaklanan zombi olur, hayatta kal.", "Raundlu"],
  kral: ["carsi", "Kral düşen takım kaybeder.", "Raundlu"],
  esya: ["kasaba", "Varile, sandığa dönüş, saklan.", "Raundlu"],
  hain: ["han", "Aranızda hain var, kimseye güvenme.", "Raundlu, dost ateşi açık"],
  kedi: ["taki", "Karanlıkta fenerli kediler, bıçaklı fareler.", "Raundlu"],
  tepe: ["masaustu", "Bölgeyi tut, puan topla.", "En çok 10 dk"],
  bayrak: ["istasyon", "Rakip bayrağı kap, üssüne getir.", "En çok 10 dk"],
  son: ["harran", "Herkes tek, çember daralır.", "Raundlu, takım yok"],
  ay: ["teras", "Ay yerçekimi, herkese AWP.", "En çok 10 dk"],
  patates: ["aktuel", "Patlayan paketi bıçakla rakibe geçir.", "Raundlu"],
};
