const express = require("express");
const router = express.Router();
const db = require("../db");
const auth = require("../middleware/authMiddleware");

router.get("/:userId", auth, (req, res) => {
    const sql = "SELECT * FROM transactions WHERE user_id=? ORDER BY date DESC";

    db.query(sql, [req.params.userId], (err, result) => {
        if (err) return res.json([]);
        res.json(result);
    });
});

router.post("/add", auth, (req, res) => {
    const { user_id, type, amount, category, description, payment_method, date } = req.body;

    const sql = `
    INSERT INTO transactions
    (user_id,type,amount,category,description,payment_method,date)
    VALUES(?,?,?,?,?,?,?)
    `;

    db.query(
        sql,
        [user_id, type, amount, category, description, payment_method, date],
        (err) => {
            if (err) return res.json({ message: "Failed" });

            res.json({ message: "Transaction Added" });
        }
    );
});

router.put("/update/:id", auth, (req, res) => {
    const { amount, category, description } = req.body;

    const sql =
        "UPDATE transactions SET amount=?, category=?, description=? WHERE id=?";

    db.query(sql, [amount, category, description, req.params.id], (err) => {
        if (err) return res.json({ message: "Update Failed" });

        res.json({ message: "Updated Successfully" });
    });
});

router.delete("/delete/:id", auth, (req, res) => {
    const sql = "DELETE FROM transactions WHERE id=?";

    db.query(sql, [req.params.id], (err) => {
        if (err) return res.json({ message: "Delete Failed" });

        res.json({ message: "Deleted Successfully" });
    });
});

module.exports = router;