exports.dashboard = async (req,res) => {

  res.status(200).json({
    success: true,
    message: 'Admin Access Granted',
    admin: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    }
  });
};