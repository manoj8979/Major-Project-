const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "231117000346",
    database: "expense_tracker_pro"
});

db.connect((err) => {
    if (err) {
        console.log("Database Error:", err);
    } else {
        console.log("✅ MySQL Connected Successfully");
    }
});

module.exports = db;