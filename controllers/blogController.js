//connect with DB

const slugify = require("slugify");
const Blogs = require("../models/blog");
const { v4: uuidv4 } = require("uuid");

exports.create = (req, res) => {
  const { title, content, author } = req.body;
  let slug = slugify(title);

  //validate
  if (!slug) slug = uuidv4();
  switch (true) {
    case !title && !content:
      return res
        .status(400)
        .json({ error: "กรุณาป้อนชื่อบทความ และ เนื้อหาบทความ" });
      break;
    case !title:
      return res.status(400).json({ error: "กรุณาป้อนชื่อบทความ" });
      break;
    case !content:
      return res.status(400).json({ error: "กรุณาป้อนเนื้อหาบทความ" });
      break;
  }
  //save data
  Blogs.create({ title, content, author, slug }, (err, blog) => {
    if (err) {
      console.error("Error creating blog:", err);
      res
        .status(400)
        .json({ error: "ไม่สามารถสร้างบทความได้ อาจมีชื่อซ้ำกัน" });
    }
    res.json(blog);
  });
};

exports.getAllblogs = (req, res) => {
  const { sort, lang, search } = req.query;
  let sortOption = {};

  switch (sort) {
    case "date_asc":
      sortOption = { createdAt: 1 };
      break;
    case "date_desc":
      sortOption = { createdAt: -1 };
      break;
    case "title_asc":
      sortOption = { title: 1 };
      break;
    case "title_desc":
      sortOption = { title: -1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  let collationOption =
    lang === "th"
      ? { locale: "th", strength: 2 }
      : { locale: "en", strength: 2 };

  let conditions = {};
  if (search) {
    conditions = {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ],
    };
  }

  Blogs.find(conditions)
    .collation(collationOption)
    .sort(sortOption)
    .exec((err, blogs) => {
      if (err) {
        return res.status(500).json({ error: "เกิดข้อผิดพลาด" });
      }

      res.json(blogs);
    });
};

exports.singleBlog = (req, res) => {
  const { slug } = req.params;
  Blogs.findOne({ slug }).exec((err, blog) => {
    res.json(blog);
  });
};

exports.remove = (req, res) => {
  const { slug } = req.params;
  Blogs.findOneAndRemove({ slug }).exec((err, blog) => {
    if (err) return res.status(500).json({ error: "ไม่สามารถลบบทความได้" });
    if (!blog) return res.status(404).json({ error: "ไม่พบบทความ" });
    res.json({
      message: "ลบบทความเรียบร้อย",
    });
  });
};

exports.update = (req, res) => {
  const { slug } = req.params;
  const { title, content, author } = req.body;
  Blogs.findOneAndUpdate(
    { slug },
    { title, content, author },
    { new: true }
  ).exec((err, blog) => {
    if (err) return res.status(500).json({ error: "ไม่สามารถอัปเดตบทความได้" });
    if (!blog) return res.status(404).json({ error: "ไม่พบบทความ" });
    res.json(blog);
  });
};
