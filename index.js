const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("./model/user.model");
const app = express();

mongoose
  .connect("mongodb://127.0.0.1/user-details")
  .then(() => console.log("Connected!"));

app.use(express.json());
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false }));

const checkloggedIn = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    res.redirect("/login");
  }
};

app.use(
  session({
    secret: "secret123",
    resave: false,
    saveUninitialized: false,
  }),
);

app.listen(3002, () => {
  console.log("Connected with Server!");
});

app.get("/", checkloggedIn, (req, res) => {
  res.send(`<h1>Home Page</h1> <br> <h2>Hello,${req.session.user}</h2>`);
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({ email, password: hashedPassword });
  res.redirect("/login");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.render("login", { error: "User Not Found!" });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.render("login", { error: "Invalid Password!" });
  }
  req.session.user = email;
  res.redirect("/");
});

app.get("/login", (req, res) => {
  if (req.session.user) {
    res.redirect("/");
  } else {
    res.render("login", { error: null });
  }
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});
