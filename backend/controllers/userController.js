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

const buildWhatsAppLink = ({
  name,
  whatsappGroupLink,
  whatsappNumber,
  whatsappDefaultText,
}) => {
  if (whatsappGroupLink) {
    return whatsappGroupLink;
  }

  const personalizedMessage = name
    ? `${whatsappDefaultText} My name is ${name}.`
    : whatsappDefaultText;

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(personalizedMessage)}`;
};

const createSubmitUser = ({
  userRepository,
  whatsappGroupLink = "",
  whatsappNumber = "",
  whatsappDefaultText = "Hi Rahul, I just joined your trading community.",
}) => {
  if (!userRepository) {
    throw new Error("userRepository is required.");
  }

  return async (req, res) => {
    try {
      const name = sanitizeText(req.body.name);
      const rawPhone = sanitizeText(req.body.phone);
      const phone = normalizePhone(req.body.phone);
      const email = normalizeEmail(req.body.email);
      const experience = sanitizeText(req.body.experience);

      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Name is required.",
        });
      }

      if (!rawPhone) {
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

      const existingUser = await userRepository.findByPhone(phone);

      if (existingUser) {
        return res.status(200).json({
          success: true,
          message: "You are already registered. Redirecting you to WhatsApp.",
          whatsappRedirect: buildWhatsAppLink({
            name: name || existingUser.name,
            whatsappGroupLink,
            whatsappNumber,
            whatsappDefaultText,
          }),
        });
      }

      await userRepository.create({
        name,
        phone,
        email,
        experience,
      });

      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        whatsappRedirect: buildWhatsAppLink({
          name,
          whatsappGroupLink,
          whatsappNumber,
          whatsappDefaultText,
        }),
      });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(200).json({
          success: true,
          message: "You are already registered. Redirecting you to WhatsApp.",
          whatsappRedirect: buildWhatsAppLink({
            name: sanitizeText(req.body.name),
            whatsappGroupLink,
            whatsappNumber,
            whatsappDefaultText,
          }),
        });
      }

      console.error("Submit user error:", error);
      return res.status(500).json({
        success: false,
        message: "Unable to process your request right now.",
      });
    }
  };
};

module.exports = createSubmitUser;
