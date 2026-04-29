const crypto = require("crypto");

const secret = process.env.AUTH_SECRET || "dev-demo-secret";

function encode(input) {
  return Buffer.from(JSON.stringify(input)).toString("base64url");
}

function sign(data) {
  return crypto.createHmac("sha256", secret).update(data).digest("base64url");
}

exports.createToken = (user) => {
  const payload = encode({
    id: user.id,
    name: user.name,
    exp: Date.now() + 1000 * 60 * 60 * 24,
  });
  return `${payload}.${sign(payload)}`;
};

exports.verifyToken = (token) => {
  if (!token || !token.includes(".")) {
    return null;
  }

  const [payload, signature] = token.split(".");

  if (sign(payload) !== signature) {
    return null;
  }

  const user = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  return user.exp > Date.now() ? user : null;
};

exports.authMiddleware = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  req.user = exports.verifyToken(token);
  next();
};
