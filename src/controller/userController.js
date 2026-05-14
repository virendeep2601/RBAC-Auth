exports.profile = async (req,res) => {

  res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      twoFactorEnabled:
        req.user.twoFactorEnabled
    }
  });
};