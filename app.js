
const express = require("express");
const path = require("path");
const engine = require("ejs-mate");

const app = express();

// EJS Layout Engine
app.engine("ejs", engine);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static Files
app.use(express.static(path.join(__dirname, "public")));

// Current Page
app.use((req, res, next) => {
    res.locals.currentPage = req.path === "/" ? "home" : req.path.slice(1);
    next();
});

// HOME PAGE
app.get("/", (req, res) => {
    res.render("lists/index.ejs");
});

// WORKS PAGE
app.get("/works", (req, res) => {
    res.render("lists/works.ejs");
});

// ABOUT PAGE
app.get("/about", (req, res) => {
    res.render("lists/about.ejs");
});

// CONTACT PAGE
app.get("/contact", (req, res) => {
    res.render("lists/contact.ejs");
});





// 404 PAGE
app.use((req, res) => {
    res.status(404).send("404 — Page Not Found");
});

// SERVER
const PORT = 8080;

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
