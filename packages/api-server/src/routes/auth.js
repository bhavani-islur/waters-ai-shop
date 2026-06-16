const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/database"); 

const router = express.Router();


// Register
// Register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // ✅ Step 1: Validate password strength
    const passwordValidation = validatePassword(password);
    if (passwordValidation) {
      return res.status(400).json({ error: passwordValidation });
    }

    // ✅ Step 2: Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Step 3: Store user in DB
    const result = await pool.query(
      "INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role",
      [username, email, hashedPassword, role || "user"]
    );

    const user = result.rows[0];

    // ✅ Step 4: Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    req.session.userId = user.id;
    req.session.role = user.role;

    res.json({ success: true, user, token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ✅ Password validation function
function validatePassword(password) {
   password = (password || "").trim();
  const minLength = /.{8,}/;
  const upperCase = /[A-Z]/;
  const lowerCase = /[a-z]/;
  const number = /[0-9]/;
  const specialChar = /[!@#$%^&*]/;

  if (!minLength.test(password))
    return "Password must be at least 8 characters long.";
  if (!upperCase.test(password))
    return "Password must include at least one uppercase letter.";
  if (!lowerCase.test(password))
    return "Password must include at least one lowercase letter.";
  if (!number.test(password))
    return "Password must include at least one number.";
  if (!specialChar.test(password))
    return "Password must include at least one special character (!@#$%^&*).";

  return ""; // ✅ valid password
}

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    const user = result.rows[0];

    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid email or password" });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
      
    req.session.userId = user.id;
    req.session.role = user.role;

    res.json({ success: true, user: { id: user.id, username: user.username, email: user.email, role: user.role }, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/logout",(req,res) =>{
  req.session.destroy(err =>{
    if(err)
    {
       return res.status(500).json({error:"failed "});
    }
    else{
      res.clearCookie("sid");
      res.json({message:"Logout successful"});
    }
  })
})

router.get("/verify",async(req,res) =>{

  try{if(!req.session?.userId){
    return res.status(401).json({message:"Not authenticated"});

  }
  const result=await pool.query("SELECT id,username,email,role FROM users WHERE id=$1",[req.session.userId]); 
  const user=result.rows[0];
  if(!user){
    return res.status(401).json({message:"Not authenticated"});
  }
  res.json({user:{id:user.id,username:user.username,email:user.email,role:user.role}}); }catch(err){
  res.status(500).json({message:"Internal server error"});
}
})

module.exports = router;
