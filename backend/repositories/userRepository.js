const createUserRepository = (pool) => ({
  async findByPhone(phone) {
    const rows = await pool.query(
      "SELECT id, name, phone, email, experience, created_at AS createdAt FROM users WHERE phone = ? LIMIT 1",
      [phone]
    );

    return rows[0] || null;
  },

  async create({ name, phone, email, experience }) {
    const result = await pool.query(
      "INSERT INTO users (name, phone, email, experience) VALUES (?, ?, ?, ?)",
      [name, phone, email, experience]
    );

    return {
      id: Number(result.insertId),
      name,
      phone,
      email,
      experience,
    };
  },
});

module.exports = createUserRepository;
