const cookieOptions = {
  httpOnly: true,
  secure: false, //process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 15 * 60 * 1000 // 15 mins
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: false, //process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

module.exports = {cookieOptions,refreshCookieOptions};