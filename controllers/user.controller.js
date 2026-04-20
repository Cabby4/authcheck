const userModel = require ("../model/user.model");
const joi = require ("joi");
const jwt = require ("jsonwebtoken");
const bcrypt = require ("bcrypt");


// REGISTRATION/SIGNUP SESSION

const registerUser = async (req, res, next ) => {

    const registerSchema = joi.object({

        name: joi.string().min(2).required(),
        email: joi.string().email().required(),
        password: joi.string().required()
    });

    const {error} = registerSchema.validate(req.body)

    if(error){
        res.status(400).json ({message: error.details[0].message})
    }

    try {
        const {email, password, name} = req.body

    const Salt = await bcrypt.genSalt(12);
    const hashed = await bcrypt.hash (password, Salt);


    // For New User Registration

    const User = new userModel ({
        email: email,
        password: hashed,
        name : name 
    })

    await User.save();

    return res.status (200).json ({
        message : "User Registered Successfully"
    })

    // Check User already Exist 

    const existingUser = await userModel.findOne({email: email})

    if (existingUser){
        return res.status(400).json({message: "User already exists"});
    }

    } catch (error) {
        next(error)
    }

}

// LOGIN SESSION

const loginUser = async (req, res, next) => {
  const loginSchema = joi.object({
    email: joi.string().email().required(),
    password: joi.string().required(),
  });

  const { error } = loginSchema.validate(req.body);

  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }

    // check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // generate token
    const token = jwt.sign(
      { userId: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Successfully Logged In",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token,
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {loginUser, registerUser};