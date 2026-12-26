/**
 * Fills an empty database with an admin account, a demo coupon and a few
 * products so the store has something to show. Safe to run more than once:
 * everything is matched by name/code before it is created.
 *
 *   npm run seed
 */
require("dotenv").config()
const mongoose = require("mongoose")
const connectDB = require("../config/connectDB")
const User = require("../features/users/users.model")
const Product = require("../features/products/products.model")
const Coupon = require("../features/coupons/coupons.model")

const ADMIN = {
  name: "Lamsa Admin",
  email: process.env.SEED_ADMIN_EMAIL || "admin@lamsa.store",
  password: process.env.SEED_ADMIN_PASSWORD || "Lamsa@2026"
}

const image = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`

const PRODUCTS = [
  {
    name: "Linen Midi Dress",
    price: 1450,
    compareAtPrice: 1800,
    stock: 14,
    category: "clothing",
    description:
      "فستان ميدي من الكتان بلون طبيعي، بقصة واسعة وأكمام قصيرة. خفيف على الجسم ومناسب للصيف، ويتحمل الغسيل المتكرر.",
    tags: ["dress", "linen", "summer"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1747396206869-75ea57b325ce")
  },
  {
    name: "Tiered Summer Dress",
    price: 1290,
    stock: 18,
    category: "clothing",
    description:
      "فستان صيفي بطبقات ناعمة يتحرك مع الخطوة، بخصر مرتفع وأزرار أمامية. قطعة واحدة تكفي لإطلالة كاملة.",
    tags: ["dress", "summer"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1625158244856-e5e20f733c1f")
  },
  {
    name: "Satin Evening Dress",
    price: 2450,
    compareAtPrice: 2900,
    stock: 9,
    category: "clothing",
    description:
      "فستان ساتان بحمالات رفيعة وقصة انسيابية، لامع بدرجة هادئة تناسب المناسبات المسائية.",
    tags: ["dress", "evening", "satin"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1597196526281-fe4861daa915")
  },
  {
    name: "Silk Touch Blouse",
    price: 980,
    stock: 22,
    category: "clothing",
    description:
      "بلوزة بملمس الحرير وقصة كلاسيكية، تنسدل على الجسم دون أن تلتصق. تناسب العمل والخروج المسائي.",
    tags: ["blouse", "silk"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1611235116156-0cbda6649efb")
  },
  {
    name: "Floral Print Blouse",
    price: 760,
    stock: 26,
    category: "clothing",
    description:
      "بلوزة بطبعة زهور دافئة وقماش خفيف، أكمامها طويلة وتنسدل براحة مع الجينز والجيبات.",
    tags: ["blouse", "floral"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1777888784831-dd86430cef58")
  },
  {
    name: "Oversized Linen Shirt",
    price: 890,
    stock: 20,
    category: "clothing",
    description:
      "قميص كتان واسع يمكن ارتداؤه مفتوحًا أو مغلقًا، بجيوب أمامية وقصة مريحة طول اليوم.",
    tags: ["shirt", "linen"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1665065952009-a5dc00f423d4")
  },
  {
    name: "Linen Top",
    price: 690,
    stock: 25,
    category: "clothing",
    description:
      "توب كتان بسيط بقصة مستقيمة وأكمام قصيرة، أساس صيفي يُنسق مع الجيبات والبناطيل.",
    tags: ["top", "linen"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1603252109303-2751441dd157")
  },
  {
    name: "Cream Linen Dress",
    price: 1150,
    stock: 15,
    category: "clothing",
    description:
      "فستان كتان بلون كريمي بقصة واسعة وجيوب جانبية، خفيف ويناسب النهار والمناسبات الصغيرة.",
    tags: ["dress", "linen"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1764298493197-a1c1cce57800")
  },
  {
    name: "Sage Linen Dress",
    price: 2190,
    compareAtPrice: 2500,
    stock: 10,
    category: "clothing",
    description:
      "فستان كتان بلون السيدج بقصة واسعة وحزام رفيع عند الوسط، خفيف على الجسم وصالح لكل اليوم.",
    tags: ["dress", "linen"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1789110519607-6176d668fb72")
  },
  {
    name: "Embroidered Maxi Dress",
    price: 2350,
    stock: 11,
    category: "clothing",
    description:
      "فستان ماكسي بطيات ناعمة وقماش ينسدل حتى الكاحل، مناسب للمناسبات والصور.",
    tags: ["dress", "maxi"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1659297949927-06fa02629af0")
  },
  {
    name: "Knit Cardigan",
    price: 1350,
    compareAtPrice: 1650,
    stock: 16,
    category: "clothing",
    description:
      "كارديجان تريكو ناعم بأزرار أمامية، دافئ بلا ثقل ويناسب الطبقات في الجو المتغير.",
    tags: ["cardigan", "knit"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1574201635302-388dd92a4c3f")
  },
  {
    name: "Soft Wool Sweater",
    price: 1420,
    stock: 13,
    category: "clothing",
    description:
      "بلوفر صوف ناعم بياقة دائرية وقصة واسعة قليلًا، لا يسبب حكة ويمكن غسله يدويًا.",
    tags: ["sweater", "wool"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1485230977869-27a4eaf8c0e2")
  },
  {
    name: "Chunky Knit Jumper",
    price: 1290,
    stock: 14,
    category: "clothing",
    description:
      "جمبر تريكو سميك بحياكة بارزة، دافئ جدًا للشتاء وواسع بما يكفي للطبقات تحته.",
    tags: ["jumper", "knit"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1634499913011-86108564b787")
  },
  {
    name: "Merino Wool Sweater",
    price: 1590,
    compareAtPrice: 1890,
    stock: 12,
    category: "clothing",
    description:
      "بلوفر ميرينو فاخر بلمسة ناعمة جدًا، يحفظ الحرارة ولا يحتاج غسيلًا متكررًا.",
    tags: ["sweater", "merino"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1601379327928-bedfaf9da2d0")
  },
  {
    name: "Ribbed Knit Top",
    price: 720,
    stock: 23,
    category: "clothing",
    description:
      "توب تريكو مضلع يلتصق بالجسم بشكل أنيق، يُرتدى وحده أو تحت جاكيت.",
    tags: ["top", "knit"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1542648870-438579cbd0ba")
  },
  {
    name: "Chunky Knit Scarf",
    price: 540,
    stock: 30,
    category: "clothing",
    description:
      "شال تريكو سميك بحياكة دافئة، طويل بما يكفي للف حول الرقبة مرتين.",
    tags: ["scarf", "knit"],
    options: [{"label": "المقاس", "values": ["XS", "S", "M", "L", "XL"]}],
    image: image("1643015862949-5c8d15a4242e")
  },
  {
    name: "Velvet Matte Lipstick",
    price: 320,
    stock: 40,
    category: "makeup",
    description:
      "أحمر شفاه بلمسة مطفية تدوم ساعات، تركيبة مرطبة لا تجفف الشفاه وثبات بلا تكتل.",
    tags: ["lipstick", "matte"],
    options: [{"label": "الدرجة", "values": ["Nude Rose", "Berry", "Brick", "Mauve", "Classic Red"]}],
    image: image("1709477542157-9c9249ca2cb6")
  },
  {
    name: "Glossy Lip Tint",
    price: 290,
    stock: 38,
    category: "makeup",
    description:
      "تنت شفاه لامع بلون خفيف يترك إحساسًا مرطبًا، يُبنى بالطبقات حسب كثافة اللون المطلوبة.",
    tags: ["lip", "tint"],
    options: [{"label": "الدرجة", "values": ["Peach", "Rose", "Plum"]}],
    image: image("1631214499500-2e34edcaccfe")
  },
  {
    name: "Lip Gloss",
    price: 240,
    stock: 45,
    category: "makeup",
    description:
      "ملمع شفاه لامع غير لزج بفرشاة مريحة، يمنح لمعة زجاجية فوق أي لون.",
    tags: ["gloss"],
    options: [{"label": "الدرجة", "values": ["Clear", "Pink Shimmer"]}],
    image: image("1597462449349-a07f21b34ddd")
  },
  {
    name: "Soft Matte Foundation",
    price: 640,
    stock: 30,
    category: "makeup",
    description:
      "كريم أساس مفي بغطاء متوسط قابل للبناء، يوحّد لون البشرة ويبقى مفيًا لساعات.",
    tags: ["foundation", "matte"],
    options: [{"label": "الدرجة", "values": ["110 Ivory", "220 Sand", "310 Beige", "420 Honey", "530 Caramel"]}],
    image: image("1693960794377-b388be4227c2")
  },
  {
    name: "Luminous Liquid Foundation",
    price: 590,
    stock: 28,
    category: "makeup",
    description:
      "كريم أساس سائل بلمسة مشرقة خفيفة، يناسب البشرة الجافة ويمنح مظهرًا صحيًا.",
    tags: ["foundation", "glow"],
    options: [{"label": "الدرجة", "values": ["Fair", "Light", "Medium", "Tan"]}],
    image: image("1633171036157-78d53387fdc0")
  },
  {
    name: "Loose Setting Powder",
    price: 380,
    stock: 34,
    category: "makeup",
    description:
      "بودرة حرة ناعمة تثبت الأساس وتقلل اللمعان، بتركيبة شفافة لا تغيّر لون البشرة.",
    tags: ["powder", "setting"],
    options: [{"label": "الدرجة", "values": ["Light", "Medium", "Deep"]}],
    image: image("1737014892220-4123c7e020a1")
  },
  {
    name: "Lengthening Mascara",
    price: 280,
    stock: 50,
    category: "makeup",
    description:
      "مسكارا تطيل الرموش وتفصلها بلا تكتل، بفرشاة رفيعة تصل لأصغر الرموش.",
    tags: ["mascara", "length"],
    options: [{"label": "الدرجة", "values": ["Black", "Brown"]}],
    image: image("1631237535233-af19ef69f54d")
  },
  {
    name: "Volume Mascara",
    price: 310,
    stock: 47,
    category: "makeup",
    description:
      "مسكارا تمنح كثافة واضحة من الطبقة الأولى، مقاومة للتلطخ خلال اليوم.",
    tags: ["mascara", "volume"],
    options: [{"label": "الدرجة", "values": ["Black"]}],
    image: image("1758738880203-8968fb4eda82")
  },
  {
    name: "Powder Blush",
    price: 350,
    stock: 36,
    category: "makeup",
    description:
      "بلاشر بودرة ناعم بلمسة مطفية، سهل التوزيع ويترك لونًا طبيعيًا على الخدين.",
    tags: ["blush", "powder"],
    options: [{"label": "الدرجة", "values": ["Soft Pink", "Peach", "Terracotta"]}],
    image: image("1757990939518-61d786ea1684")
  },
  {
    name: "Cream Blush",
    price: 330,
    stock: 32,
    category: "makeup",
    description:
      "بلاشر كريمي يندمج بأطراف الأصابع ويترك لمسة نضارة، مناسب للبشرة الجافة.",
    tags: ["blush", "cream"],
    options: [{"label": "الدرجة", "values": ["Rose", "Coral"]}],
    image: image("1503236823255-94609f598e71")
  },
  {
    name: "Eyeshadow Palette",
    price: 520,
    stock: 25,
    category: "makeup",
    description:
      "باليت ظلال عيون من عدة ألوان بين المطفي واللامع، درجات محايدة تكفي لإطلالة نهارية ومسائية.",
    tags: ["eyeshadow", "palette"],
    options: [{"label": "الدرجة", "values": ["Neutral", "Warm"]}],
    image: image("1533562389935-457b1ae48a39")
  },
  {
    name: "Matte Eyeshadow",
    price: 470,
    stock: 27,
    category: "makeup",
    description:
      "ظلال عيون مطفية عالية التصبغ، تتوزع بسهولة وتبقى ثابتة بدون تراكم في ثنية العين.",
    tags: ["eyeshadow", "matte"],
    options: [{"label": "الدرجة", "values": ["Taupe", "Brown", "Plum"]}],
    image: image("1560130055-e3306e04884b")
  },
  {
    name: "Liquid Eyeliner",
    price: 260,
    stock: 44,
    category: "makeup",
    description:
      "آيلاينر سائل برأس رفيع لرسم خط دقيق أو جناح، سريع الجفاف ولا يسيل.",
    tags: ["eyeliner"],
    options: [{"label": "الدرجة", "values": ["Black", "Brown"]}],
    image: image("1631214540553-ff044a3ff1d4")
  },
  {
    name: "Powder Brush",
    price: 420,
    stock: 29,
    category: "makeup",
    description:
      "فرشاة بودرة كبيرة بشعيرات ناعمة توزع البودرة بالتساوي وتمنح لمسة نهائية مطفية.",
    tags: ["brushes", "tools"],
    options: [{"label": "الحجم", "values": ["Regular", "Large"]}],
    image: image("1620804464794-d0410e95fbe5")
  },
  {
    name: "Vitamin C Serum",
    price: 720,
    stock: 22,
    category: "skincare",
    description:
      "سيروم فيتامين سي يفتّح آثار الحبوب ويمنح البشرة إشراقة طبيعية. يُستخدم صباحًا قبل واقي الشمس.",
    tags: ["serum", "vitamin c"],
    options: [{"label": "الحجم", "values": ["30 ml", "50 ml"]}],
    image: image("1707539160277-e39464517645")
  },
  {
    name: "Hyaluronic Serum",
    price: 690,
    stock: 24,
    category: "skincare",
    description:
      "سيروم هيالورونيك يجذب الماء إلى البشرة ويملأ الجفاف، مناسب لكل أنواع البشرة.",
    tags: ["serum", "hydration"],
    options: [{"label": "الحجم", "values": ["30 ml"]}],
    image: image("1671493235081-5842463637cd")
  },
  {
    name: "Niacinamide Serum",
    price: 650,
    stock: 26,
    category: "skincare",
    description:
      "سيروم نياسيناميد ينظّم إفراز الزيوت ويقلل اتساع المسام مع الاستخدام المنتظم.",
    tags: ["serum", "niacinamide"],
    options: [{"label": "الحجم", "values": ["30 ml"]}],
    image: image("1676809180101-1f215d615829")
  },
  {
    name: "Night Repair Cream",
    price: 850,
    compareAtPrice: 990,
    stock: 20,
    category: "skincare",
    description:
      "كريم ليلي غني يغذي البشرة ويرطبها بعمق أثناء النوم، ويتركها ناعمة في الصباح.",
    tags: ["cream", "night"],
    options: [{"label": "الحجم", "values": ["50 ml"]}],
    image: image("1763503834047-ac85c4105c0b")
  },
  {
    name: "Daily Moisturizer",
    price: 540,
    stock: 30,
    category: "skincare",
    description:
      "كريم نهاري خفيف بامتصاص سريع، يرطب بما يكفي لوضع المكياج فوقه دون تكتل.",
    tags: ["cream", "daily"],
    options: [{"label": "الحجم", "values": ["50 ml"]}],
    image: image("1763503839418-2b45c3d7a3c3")
  },
  {
    name: "Eye Cream",
    price: 480,
    stock: 23,
    category: "skincare",
    description:
      "كريم لمنطقة العين يقلل مظهر الهالات والانتفاخ، بقوام لطيف لا يسبب حبوبًا.",
    tags: ["eye cream"],
    options: [{"label": "الحجم", "values": ["15 ml"]}],
    image: image("1609097164502-59a1f0f9a66f")
  },
  {
    name: "Rose Water Toner",
    price: 390,
    stock: 35,
    category: "skincare",
    description:
      "تونر ماء الورد يهدئ البشرة بعد الغسول ويوازن حموضتها، برائحة خفيفة ومنعشة.",
    tags: ["toner", "rose"],
    options: [{"label": "الحجم", "values": ["200 ml"]}],
    image: image("1682251008222-412b140cbf4f")
  },
  {
    name: "Exfoliating Toner",
    price: 430,
    stock: 28,
    category: "skincare",
    description:
      "تونر مقشر لطيف بأحماض الفواكه يزيل الخلايا الميتة تدريجيًا ويترك البشرة أنعم.",
    tags: ["toner", "exfoliating"],
    options: [{"label": "الحجم", "values": ["150 ml"]}],
    image: image("1697309006580-cda397ee09c2")
  },
  {
    name: "Foam Cleanser",
    price: 340,
    stock: 40,
    category: "skincare",
    description:
      "غسول رغوي ينظف بعمق دون أن يترك إحساس الشد، مناسب للبشرة الدهنية والمختلطة.",
    tags: ["cleanser", "foam"],
    options: [{"label": "الحجم", "values": ["150 ml"]}],
    image: image("1597931752949-98c74b5b159f")
  },
  {
    name: "Gel Cleanser",
    price: 320,
    stock: 42,
    category: "skincare",
    description:
      "غسول جل لطيف للاستخدام اليومي، يزيل المكياج الخفيف والزيوت ويحافظ على رطوبة البشرة.",
    tags: ["cleanser", "gel"],
    options: [{"label": "الحجم", "values": ["200 ml"]}],
    image: image("1623143445418-40c192fa3d11")
  },
  {
    name: "Clay Mask",
    price: 450,
    stock: 25,
    category: "skincare",
    description:
      "ماسك طيني يشد المسام ويسحب الزيوت الزائدة، يُستخدم مرة أسبوعيًا لمدة عشر دقائق.",
    tags: ["mask", "clay"],
    options: [{"label": "الحجم", "values": ["100 ml"]}],
    image: image("1765964492963-b0aa8c172431")
  },
  {
    name: "Sheet Mask Set",
    price: 120,
    stock: 60,
    category: "skincare",
    description:
      "ماسك ورقي مرطب للاستخدام مرة واحدة، مناسب للسفر ولحظات الترطيب السريع.",
    tags: ["mask", "sheet"],
    options: [{"label": "الحجم", "values": ["1 piece"]}],
    image: image("1670201203270-7bc9b329d2eb")
  },
  {
    name: "SPF 50 Sunscreen",
    price: 560,
    stock: 32,
    category: "skincare",
    description:
      "واقي شمس بعامل ٥٠ بملمس خفيف لا يترك أثرًا أبيض، يُعاد وضعه كل ساعتين في الشمس.",
    tags: ["sunscreen", "spf"],
    options: [{"label": "الحجم", "values": ["50 ml"]}],
    image: image("1737007516314-27508948ab4e")
  },
  {
    name: "Face Oil",
    price: 610,
    stock: 21,
    category: "skincare",
    description:
      "زيت للوجه بخلاصة طبيعية يغذي البشرة الجافة ويستخدم بضع قطرات في الليل.",
    tags: ["oil", "nourishing"],
    options: [{"label": "الحجم", "values": ["30 ml"]}],
    image: image("1718210719980-1f159546aeb2")
  },
  {
    name: "Gentle Scrub",
    price: 380,
    stock: 33,
    category: "skincare",
    description:
      "مقشر لطيف بحبيبات دقيقة يزيل الجلد الميت ويمنح البشرة ملمسًا ناعمًا بدون خدش.",
    tags: ["scrub", "exfoliate"],
    options: [{"label": "الحجم", "values": ["100 ml"]}],
    image: image("1632127579802-ff69469091a4")
  }
]

const run = async () => {
  await connectDB()

  let admin = await User.findOne({ email: ADMIN.email }).select("+password")
  if (!admin) {
    admin = await User.create({ ...ADMIN, role: "admin", isConfirmed: true })
    console.log(`admin created: ${ADMIN.email} / ${ADMIN.password}`)
  } else {
    admin.name = ADMIN.name
    admin.role = "admin"
    admin.isConfirmed = true
    await admin.save()
    console.log(`admin already existed: ${ADMIN.email}`)
  }

  // Upsert by name so an edited demo product is corrected in place, then drop any
  // seed row that is no longer in the list (renamed products, old catalogue).
  let created = 0
  let updated = 0
  const keep = []
  for (const item of PRODUCTS) {
    const image = { url: item.image, public_id: `seed/${item.name.toLowerCase().replace(/\s+/g, "-")}` }
    const exists = await Product.findOne({ name: item.name })
    if (exists) {
      await Product.updateOne({ _id: exists._id }, { $set: { ...item, image } }, { runValidators: true })
      keep.push(exists._id)
      updated += 1
      continue
    }
    const doc = await Product.create({ ...item, image })
    keep.push(doc._id)
    created += 1
  }

  const removed = await Product.deleteMany({
    _id: { $nin: keep },
    "image.public_id": { $regex: /^seed\// }
  })
  console.log(`products: ${created} added, ${updated} updated, ${removed.deletedCount || 0} removed (${PRODUCTS.length} in the demo set)`)

  const coupon = await Coupon.findOne({ code: "WELCOME10" })
  if (!coupon) {
    await Coupon.create({
      code: "WELCOME10",
      description: "خصم ١٠٪ على أول طلب",
      type: "percent",
      value: 10,
      minSubtotal: 500,
      maxUses: 100
    })
    console.log("coupon created: WELCOME10 (10% off from 500)")
  }

  console.log("seed finished")
  await mongoose.disconnect()
}

run().catch(async (error) => {
  console.error("seed failed:", error.message)
  await mongoose.disconnect().catch(() => {})
  process.exit(1)
})
