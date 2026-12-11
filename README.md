تكتبينه في **ملف `app.js**` داخل مصفوفة `DEFAULT_CLASSES` بالضبط كما كتبتِه (أو في **ملف `gallery-data.json**` مع وضع علامتي تنصيص حول أسماء المفاتيح مثل `"id": "class-1"`).

### 1. أين تكتبينه في `app.js`؟

في بداية ملف `app.js` داخل `DEFAULT_CLASSES`، يستبدل السطر الأول للفصل الأول بهذا السطر:

```javascript
const DEFAULT_CLASSES = [
  { id: "class-1", dayLabel: "اليوم الأول", name: "الفصل الأول (1/1)", focus: "تصميم الويب والواجهات", coverImage: "./images/01_html_web_design.png" },
  { id: "class-2", dayLabel: "اليوم الثاني", name: "الفصل الثاني (1/2)", focus: "البرمجة والتطبيقات التفاعلية", coverImage: "./images/class-2.png" },

```

### 2. إذا كنتِ تكتبينه في ملف `gallery-data.json`

في ملف `gallery-data.json` يجب أن تكون أسماء الحقول داخل علامتي تنصيص مزدوجة `"..."` هكذا:

```json
{
  "id": "class-1",
  "dayLabel": "اليوم الأول",
  "name": "الفصل الأول (1/1)",
  "focus": "تصميم الويب والواجهات",
  "coverImage": "./images/01_html_web_design.png"
}

```

### تنبيهان سريعان لتجنب أي خطأ:

* **الفاصلة في النهاية:** أبقِ الفاصلة `,` في آخر السطر ما دام هناك فصل بعده (`class-2`).
* **تطابق اسم الصورة:** تأكدي أن الصورة في مجلد `images` اسمها بالضبط `01_html_web_design.png`.
