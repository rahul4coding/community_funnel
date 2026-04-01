const User = require("../models/User");

const EXPERIENCE_OPTIONS = new Set([
  "",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Full-time Trader",
]);

const sanitizeText = (value) =>
  String(value || "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const normalizePhone = (value) => String(value || "").replace(/\D/g, "");

const normalizeEmail = (value) => sanitizeText(value).toLowerCase();

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const buildWhatsAppLink = (name) => {
  if (process.env.WHATSAPP_GROUP_LINK) {
    return process.env.WHATSAPP_GROUP_LINK;
  }

  const message =
    process.env.WHATSAPP_DEFAULT_TEXT ||
    "Hi Rahul, I just joined your trading community.";
  const personalizedMessage = name ? `${message} My name is ${name}.` : message;

  return `https://wa.me/${process.env.WHATSAPP_NUMBER}?text=${encodeURIComponent(personalizedMessage)}`;
};

exports.submitUser = async (req, res) => {
  try {
    const name = sanitizeText(req.body.name);
    const phone = normalizePhone(req.body.phone);
    const email = normalizeEmail(req.body.email);
    const experience = sanitizeText(req.body.experience);

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone is required.",
      });
    }

    if (!/^\d{10,15}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone must be a numeric value between 10 and 15 digits.",
      });
    }

    if (email && !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!EXPERIENCE_OPTIONS.has(experience)) {
      return res.status(400).json({
        success: false,
        message: "Invalid experience level selected.",
      });
    }

    const existingUser = await User.findOne({ phone }).lean();
    if (existingUser) {
      return res.status(200).json({
        success: true,
        message: "You are already registered. Redirecting you to WhatsApp.",
        whatsappRedirect: buildWhatsAppLink(name || existingUser.name),
      });
    }

    await User.create({
      name,
      phone,
      email,
      experience,
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      whatsappRedirect: buildWhatsAppLink(name),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: "You are already registered. Redirecting you to WhatsApp.",
        whatsappRedirect: buildWhatsAppLink(sanitizeText(req.body.name)),
      });
    }

    console.error("Submit user error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now.",
    });
  }
};
