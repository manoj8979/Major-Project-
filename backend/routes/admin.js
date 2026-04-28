const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/stats", (req, res) => {
    const data = {};

    db.query("SELECT COUNT(*) totalUsers FROM users", (err, users) => {
        data.users = users[0].totalUsers;

        db.query(
            "SELECT COUNT(*) totalTransactions FROM transactions",
            (err2, trans) => {
                data.transactions = trans[0].totalTransactions;

                res.json(data);
            }
        );
    });
});

module.exports = router;