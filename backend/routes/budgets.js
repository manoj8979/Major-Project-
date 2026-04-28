const express = require("express");
const router = express.Router();
const db = require("../db");
const auth = require("../middleware/authMiddleware");

router.post("/add", auth, (req, res) => {
    const { user_id, category, monthly_limit } = req.body;

    const sql =
        "INSERT INTO budgets(user_id,category,monthly_limit) VALUES(?,?,?)";

    db.query(sql, [user_id, category, monthly_limit], (err) => {
        if (err) return res.json({ message: "Budget failed" });

        res.json({ message: "Budget Added" });
    });
});

router.get("/:userId", auth, (req, res) => {
    const sql = "SELECT * FROM budgets WHERE user_id=?";

    db.query(sql, [req.params.userId], (err, result) => {
        if (err) return res.json([]);
        res.json(result);
    });
});

module.exports = router;