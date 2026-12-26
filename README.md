# كادر — مولّد بوستات الراب

أداة ويب بتاخد صورة الفنان + النص، و تطلع بوست جاهز بمقاس ١٠٨٠.

- ١٢ قالب هادي: غلاف، نص، صورة و نص، شريط، ملصق، أسود، كارت، عمودين، شريط سفلي، مجلة، صورة تحت، طولي.
- وضعين للنص: **كوت** (كلام قصير) و **خبر** (عنوان خبر + تفاصيل قصيرة). الخبر بيتظبط لوحده: العنوان و التفاصيل بيقربوا و يبعدوا في الحجم لحد ما يدخلوا المساحة، و مفيش نص بيخرج برة الإطار.
- ١٠ قوالب ليها تصميم في كانفا، و على كل واحد زرار «كانفا» بيفتح التصميم للتعديل، و زرار «عدّل في كانفا» تحت المعاينة.
- مقاسين: ١٠٨٠×١٠٨٠ و ١٠٨٠×١٣٥٠، تحميل PNG بضغطة. قالب «طولي» بيفتح على ٤:٥ لوحده، و باقي القوالب على ١:١.
- كل المعالجة في المتصفح — الصور مش بتطلع من جهاز المستخدم.
- خطوط عربية من Google Fonts (Alexandria, IBM Plex Sans Arabic).

## قوالب كانفا

| القالب | التصميم |
| --- | --- |
| غلاف | https://www.canva.com/design/DAHe19fe2-Y/_0u1QPJr9yCecmMUI2SOVg/edit |
| صورة و نص | https://www.canva.com/design/DAHe12cZV4g/-FTZwGxcH9EargUgD5TECA/edit |
| شريط | https://www.canva.com/design/DAHe17wBtxY/ACWafET7XPAQJ6jdDdxLww/edit |
| ملصق | https://www.canva.com/design/DAHe11tqUNQ/47hdVZOzQ1A0zSwiAqWktA/edit |
| كارت | https://www.canva.com/design/DAHe2B3nr4o/_-8rbA-scd0bGNBUACuG9Q/edit |
| عمودين | https://www.canva.com/design/DAHe2FgT8f0/B2aFlbd7xg0Mg9vplpzN9A/edit |
| شريط سفلي | https://www.canva.com/design/DAHe2PbGwOI/y-nlXJMp8YcPwxbY0IHvig/edit |
| مجلة | https://www.canva.com/design/DAHe2NpIs4A/EXJuozjUpmCs1jfPiOr2pw/edit |
| صورة تحت | https://www.canva.com/design/DAHe2SxTdnw/pWIZLWyaNbVLqsY4lWdhjg/edit |
| طولي (١٠٨٠×١٣٥٠) | https://www.canva.com/design/DAHe2evOAv8/Z1wNizmUEv4eaV0Qah4LFg/edit |

اللينكات محفوظة في `js/templates.js` في خاصية `canva` لكل قالب — أي قالب من غير `canva` مش بيظهر له زرار.

## الملفات

- `index.html` — المحرر
- `style.css` — واجهة المحرر
- `js/core.js` — الخطوط، الباليتات، قص الصور، تنسيق و لف النص العربي
- `js/templates.js` — القوالب الاثناشر، و فيهم حساب بلوك الخبر (عنوان + تفاصيل)
- `js/app.js` — الحالة، الواجهة، التحميل
- `names.html` — الأسماء و اللوجو المقترحة

## تشغيل محلي

```
python3 -m http.server 8000
```

## فحص التخطيط

`test/layout-check.js` (مش متتبع في git) بيفتح الصفحة في كروم و يقيس كل بلوك نص في القوالب الستة في الوضعين و المقاسين، و بيطلع أي نص خارج الإطار أو أي تداخل، و بيحفظ صور للمراجعة في `test/out/`.

```
npm i
node test/layout-check.js
```
