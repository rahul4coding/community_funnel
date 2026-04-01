const express = require("express");
const createSubmitUser = require("../controllers/userController");

const createUserRoutes = (dependencies) => {
  const router = express.Router();

  router.post("/submit", createSubmitUser(dependencies));

  return router;
};

module.exports = createUserRoutes;
