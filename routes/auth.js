var express = require("express");
var router = express.Router();
let userController = require('../controllers/users')
let authController = require('../controllers/auth')
let { RegisterValidator, ChangePasswordValidator, validatedResult } = require('../utils/validator')
let {CheckLogin} = require('../utils/authHandler')
//login
router.post('/login', authController.login)
router.post('/register', RegisterValidator, validatedResult, async function (req, res, next) {
    let { username, password, email } = req.body;
    let newUser = await userController.CreateAnUser(
        username, password, email, '69b6231b3de61addb401ea26'
    )
    res.send(newUser)
})
router.get('/me',CheckLogin,function(req,res,next){
    res.send(req.user)
})
router.put('/change-password', CheckLogin, ChangePasswordValidator, validatedResult, authController.changePassword)

//register
//changepassword
//me
//forgotpassword
//permission
module.exports = router;