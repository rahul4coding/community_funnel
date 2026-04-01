const assert = require("node:assert/strict");

const createApp = require("../app");

const createFakeUserRepository = () => {
  const usersByPhone = new Map();

  return {
    async findByPhone(phone) {
      return usersByPhone.get(phone) || null;
    },
    async create(user) {
      const savedUser = {
        id: usersByPhone.size + 1,
        ...user,
      };

      usersByPhone.set(user.phone, savedUser);
      return savedUser;
    },
  };
};

const startTestServer = () => {
  const app = createApp({
    userRepository: createFakeUserRepository(),
    frontendOrigin: "*",
    whatsappGroupLink: "https://chat.whatsapp.com/test-community-link",
    whatsappNumber: "919907762732",
    whatsappDefaultText: "Hi Rahul, I joined.",
  });

  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
      });
    });
  });
};

const runTest = async (name, callback) => {
  try {
    await callback();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error);
    process.exitCode = 1;
  }
};

const run = async () => {
  await runTest("GET /api/health returns healthy response", async () => {
    const { server, baseUrl } = await startTestServer();

    try {
      const response = await fetch(`${baseUrl}/api/health`);
      const body = await response.json();

      assert.equal(response.status, 200);
      assert.deepEqual(body, {
        success: true,
        message: "API is healthy",
      });
    } finally {
      server.close();
    }
  });

  await runTest("POST /api/submit stores a valid lead", async () => {
    const { server, baseUrl } = await startTestServer();

    try {
      const response = await fetch(`${baseUrl}/api/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Rahul Test",
          phone: "9876543210",
          email: "rahul@example.com",
          experience: "Intermediate",
        }),
      });
      const body = await response.json();

      assert.equal(response.status, 201);
      assert.equal(body.success, true);
      assert.equal(body.message, "User registered successfully");
      assert.equal(
        body.whatsappRedirect,
        "https://chat.whatsapp.com/test-community-link"
      );
    } finally {
      server.close();
    }
  });

  await runTest("POST /api/submit handles duplicate phone", async () => {
    const { server, baseUrl } = await startTestServer();

    try {
      await fetch(`${baseUrl}/api/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Original User",
          phone: "9998887776",
          email: "original@example.com",
          experience: "Beginner",
        }),
      });

      const response = await fetch(`${baseUrl}/api/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Duplicate User",
          phone: "9998887776",
          email: "duplicate@example.com",
          experience: "Advanced",
        }),
      });
      const body = await response.json();

      assert.equal(response.status, 200);
      assert.equal(body.success, true);
      assert.match(body.message, /already registered/i);
    } finally {
      server.close();
    }
  });

  await runTest("POST /api/submit validates numeric phone", async () => {
    const { server, baseUrl } = await startTestServer();

    try {
      const response = await fetch(`${baseUrl}/api/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Bad Phone",
          phone: "abc",
          email: "bad@example.com",
          experience: "Beginner",
        }),
      });
      const body = await response.json();

      assert.equal(response.status, 400);
      assert.equal(
        body.message,
        "Phone must be a numeric value between 10 and 15 digits."
      );
    } finally {
      server.close();
    }
  });

  await runTest("POST /api/submit rejects malformed JSON", async () => {
    const { server, baseUrl } = await startTestServer();

    try {
      const response = await fetch(`${baseUrl}/api/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: "{",
      });
      const body = await response.json();

      assert.equal(response.status, 400);
      assert.equal(body.message, "Invalid JSON payload.");
    } finally {
      server.close();
    }
  });

  if (process.exitCode) {
    process.exit(process.exitCode);
  }
};

run();
