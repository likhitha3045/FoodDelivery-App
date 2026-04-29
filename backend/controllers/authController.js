const store = require("../data/store");
const { createToken } = require("../utils/auth");

exports.demoLogin = (req, res) => {
  const name = req.body.name?.trim() || "Aarav";
  const user = {
    id: `USR-${name.toLowerCase().replace(/[^a-z0-9]/g, "") || "guest"}`,
    name,
    phone: req.body.phone || "+91 98765 43210",
    address: req.body.address || "221B Maple Residency, Shanghai Road",
  };

  const existingIndex = store.users.findIndex((entry) => entry.id === user.id);

  if (existingIndex >= 0) {
    store.users[existingIndex] = user;
  } else {
    store.users.push(user);
  }

  res.json({ user, token: createToken(user) });
};
