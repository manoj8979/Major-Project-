const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/transactions", require("./routes/transactions"));

app.get("/", (req,res)=>{
res.send("Expense Tracker API Running");
});

app.listen(5001, ()=>{
console.log("✅ Server Running on Port 5001");
});