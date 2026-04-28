const express = require("express");
const router = express.Router();

const db = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

/* TEMP OTP STORAGE */
let otpStore = {};

/* MAILER */
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "singh89790@gmail.com",
        pass: "hpjm xjhg obyo vkak"
    }
});

/* SEND OTP */
router.post("/send-otp", async (req,res)=>{

    const { email } = req.body;

    const otp =
    Math.floor(
        100000 + Math.random()*900000
    ).toString();

    otpStore[email] = otp;

    await transporter.sendMail({
        from:"Expense Tracker",
        to:email,
        subject:"Your OTP Code",
        text:`Your OTP is ${otp}`
    });

    res.json({
        success:true,
        message:"OTP sent to email"
    });

});

/* VERIFY + REGISTER */
router.post("/register", async (req,res)=>{

    const {
        full_name,
        email,
        password,
        otp
    } = req.body;

    if(otpStore[email] !== otp){
        return res.json({
            success:false,
            message:"Wrong OTP"
        });
    }

    const hash =
    await bcrypt.hash(password,10);

    const sql =
    "INSERT INTO users(full_name,email,password) VALUES(?,?,?)";

    db.query(sql,
    [full_name,email,hash],
    (err)=>{

        if(err){
            return res.json({
                success:false,
                message:"Email exists"
            });
        }

        delete otpStore[email];

        res.json({
            success:true,
            message:"Registration successful"
        });

    });

});

/* LOGIN */
router.post("/login",(req,res)=>{

const { email,password } = req.body;

db.query(
"SELECT * FROM users WHERE email=?",
[email],
async(err,result)=>{

if(err || result.length===0){
return res.json({
success:false,
message:"User not found"
});
}

const user = result[0];

const match =
await bcrypt.compare(password,user.password);

if(!match){
return res.json({
success:false,
message:"Wrong password"
});
}

const token = jwt.sign(
{
id:user.id,
email:user.email
},
"secretkey123",
{
expiresIn:"7d"
});

res.json({
success:true,
token,
user:{
id:user.id,
name:user.full_name,
email:user.email
}
});

});

});

module.exports = router;