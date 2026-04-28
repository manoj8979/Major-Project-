const API = "https://major-project-7qez.onrender.com/api";

let isLogin = true;
let currentUser = null;
let transactions = [];

let categories = [
"Food",
"Salary",
"Travel",
"Shopping",
"Bills",
"Rent",
"Gym"
];

let pieChart = null;
let lineChart = null;

/* PAGE LOAD */
window.addEventListener("load", () => {

setTimeout(() => {
document
.getElementById("splash-screen")
.classList.add("hide-splash");
}, 2200);

autoLogin();
loadCategories();

});

/* THEME */
function toggleTheme(){
document.body.classList.toggle("light");
}

/* MODAL */
function showLogin(){

isLogin = true;

authModal.classList.remove("hidden");

modalTitle.innerText = "Login";
submitBtn.innerText = "Login";

fullName.classList.add("hidden");
otp.classList.add("hidden");
otpBtn.classList.add("hidden");

switchText.innerHTML =
`Don't have account?
<span onclick="showRegister()">Register</span>`;
}

function showRegister(){

isLogin = false;

authModal.classList.remove("hidden");

modalTitle.innerText = "Create Account";
submitBtn.innerText = "Register";

fullName.classList.remove("hidden");
otp.classList.remove("hidden");
otpBtn.classList.remove("hidden");

switchText.innerHTML =
`Already have account?
<span onclick="showLogin()">Login</span>`;
}

function closeModal(){
authModal.classList.add("hidden");
}

/* SEND OTP */
async function sendOTP(){

const emailVal = email.value.trim();

if(!emailVal){
alert("Enter email first");
return;
}

try{

const res =
await fetch(API + "/auth/send-otp",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
email:emailVal
})
});

const data = await res.json();

alert(data.message);

}catch(err){
alert("OTP failed");
}

}

/* AUTH */
async function submitAuth(){

const emailVal = email.value.trim();
const passVal = password.value.trim();

if(!emailVal || !passVal){
alert("Fill required fields");
return;
}

/* LOGIN */
if(isLogin){

try{

const res =
await fetch(API + "/auth/login",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
email:emailVal,
password:passVal
})
});

const data = await res.json();

if(data.success){

localStorage.setItem(
"token",
data.token
);

localStorage.setItem(
"user",
JSON.stringify(data.user)
);

currentUser = data.user;

loginSuccess();

}else{
alert(data.message);
}

}catch(err){
alert("Login failed");
}

}

/* REGISTER */
else{

const nameVal = fullName.value.trim();
const otpVal = otp.value.trim();

if(!nameVal || !otpVal){
alert("Fill all fields");
return;
}

try{

const res =
await fetch(API + "/auth/register",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
full_name:nameVal,
email:emailVal,
password:passVal,
otp:otpVal
})
});

const data = await res.json();

alert(data.message);

if(data.success){
showLogin();
}

}catch(err){
alert("Registration failed");
}

}

}

/* LOGIN SUCCESS */
function loginSuccess(){

loginBtn.classList.add("hidden");
logoutBtn.classList.remove("hidden");

navMenu.classList.remove("hidden");
userWelcome.classList.remove("hidden");

userWelcome.innerText =
"Hi " + currentUser.name;

guestSection.classList.add("hidden");
dashboardSection.classList.remove("hidden");

closeModal();

loadTransactions();
}

/* AUTO LOGIN */
function autoLogin(){

const token =
localStorage.getItem("token");

const user =
localStorage.getItem("user");

if(token && user){

currentUser =
JSON.parse(user);

loginSuccess();

}

}

/* LOAD TRANSACTIONS */
async function loadTransactions(){

const token =
localStorage.getItem("token");

try{

const res =
await fetch(
API + "/transactions/" + currentUser.id,
{
headers:{
Authorization:
"Bearer " + token
}
});

transactions =
await res.json();

renderTransactions();
updateStats();
makeInsight();
drawCharts();

}catch(err){
console.log(err);
}

}

/* ADD TRANSACTION */
async function addTransaction(){

if(
!amount.value ||
!category.value ||
!date.value
){
alert("Fill fields");
return;
}

const token =
localStorage.getItem("token");

const payload = {
user_id:currentUser.id,
type:type.value,
amount:amount.value,
category:category.value,
description:description.value,
payment_method:"cash",
date:date.value
};

const res =
await fetch(
API + "/transactions/add",
{
method:"POST",
headers:{
"Content-Type":"application/json",
Authorization:
"Bearer " + token
},
body:JSON.stringify(payload)
});

const data =
await res.json();

alert(data.message);

amount.value = "";
description.value = "";

loadTransactions();

}

/* DELETE */
async function deleteRow(id){

const token =
localStorage.getItem("token");

await fetch(
API + "/transactions/delete/" + id,
{
method:"DELETE",
headers:{
Authorization:
"Bearer " + token
}
});

loadTransactions();

}

/* RENDER TABLE */
function renderTransactions(){

const q =
search.value.toLowerCase();

tableBody.innerHTML = "";

transactions
.filter(t =>
t.category
.toLowerCase()
.includes(q)
)
.forEach(t => {

tableBody.innerHTML += `
<tr>
<td>${t.date.substring(0,10)}</td>
<td>${t.type}</td>
<td>${t.category}</td>
<td>₹${t.amount}</td>
<td>
<button onclick="deleteRow(${t.id})">
Delete
</button>
</td>
</tr>
`;

});

}

/* STATS */
function updateStats(){

let incomeTotal = 0;
let expenseTotal = 0;

transactions.forEach(t => {

if(t.type === "income"){
incomeTotal += Number(t.amount);
}else{
expenseTotal += Number(t.amount);
}

});

income.innerText =
"₹" + incomeTotal.toFixed(2);

expense.innerText =
"₹" + expenseTotal.toFixed(2);

balance.innerText =
"₹" +
(incomeTotal-expenseTotal)
.toFixed(2);

count.innerText =
transactions.length;

}

/* PDF REPORT */
async function downloadPDF(){

const { jsPDF } = window.jspdf;

const doc = new jsPDF();

doc.setFontSize(20);
doc.text(
"Expense Tracker Report",
20,
20
);

doc.setFontSize(12);

doc.text(
"User: " + currentUser.name,
20,
32
);

doc.text(
"Date: " +
new Date()
.toLocaleDateString(),
20,
40
);

let y = 55;

transactions.forEach((t,i)=>{

doc.text(
`${i+1}. ${t.date.substring(0,10)} | ${t.type} | ${t.category} | Rs ${t.amount}`,
20,
y
);

y += 10;

if(y > 270){
doc.addPage();
y = 20;
}

});

doc.save("Expense_Report.pdf");

}

/* CATEGORIES */
function loadCategories(){

category.innerHTML =
`<option value="">Select Category</option>`;

categories.forEach(cat => {

category.innerHTML += `
<option value="${cat}">
${cat}
</option>
`;

});

renderCategoryList();

}

function addCategory(){

const val =
newCategory.value.trim();

if(!val){
alert("Enter category");
return;
}

if(categories.includes(val)){
alert("Already exists");
return;
}

categories.push(val);

newCategory.value = "";

loadCategories();

}

function deleteCategory(name){

categories =
categories.filter(
c => c !== name
);

loadCategories();

}

function renderCategoryList(){

categoryList.innerHTML = "";

categories.forEach(cat => {

categoryList.innerHTML += `
<div class="category-row">

<span>${cat}</span>

<button
onclick="deleteCategory('${cat}')">
Delete
</button>

</div>
`;

});

}

/* AI INSIGHT */
function makeInsight(){

let exp = 0;

transactions.forEach(t => {
if(t.type === "expense"){
exp += Number(t.amount);
}
});

if(exp > 10000){

insightBox.innerHTML =
"⚠ Expenses are high this month. Reduce optional spending.";

}else if(exp > 5000){

insightBox.innerHTML =
"📊 Moderate spending detected. Keep monitoring.";

}else{

insightBox.innerHTML =
"✅ Excellent spending control this month.";

}

}

/* CHARTS */
function drawCharts(){

const expenseMap = {};
const monthMap = {};

transactions.forEach(t => {

if(t.type === "expense"){

expenseMap[t.category] =
(expenseMap[t.category] || 0)
+ Number(t.amount);

}

const month =
t.date.substring(0,7);

monthMap[month] =
(monthMap[month] || 0)
+ Number(t.amount);

});

if(pieChart) pieChart.destroy();
if(lineChart) lineChart.destroy();

pieChart =
new Chart(
document
.getElementById("pieChart"),
{
type:"doughnut",
data:{
labels:Object.keys(expenseMap),
datasets:[{
data:Object.values(expenseMap)
}]
}
}
);

lineChart =
new Chart(
document
.getElementById("lineChart"),
{
type:"line",
data:{
labels:Object.keys(monthMap),
datasets:[{
label:"Monthly Trend",
data:Object.values(monthMap),
fill:false,
tension:.3
}]
}
}
);

}

/* MENU */
function showSection(name){

if(name === "reports"){
downloadPDF();
}

if(name === "categories"){
newCategory.focus();
}

window.scrollTo({
top:250,
behavior:"smooth"
});

}

/* LOGOUT */
function logout(){

localStorage.removeItem("token");
localStorage.removeItem("user");

location.reload();

}
