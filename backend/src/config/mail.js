import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendVerificationEmail(email, otp) {
  const mailOptions = {
    from: `"ToyShop PB" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Mã xác minh đăng ký tài khoản - ToyShop PB",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #e8192c; margin: 0;">ToyShop PB</h1>
          <p style="color: #666; margin: 5px 0;">Cửa hàng đồ chơi uy tín</p>
        </div>

        <div style="background: #f9f9f9; padding: 25px; border-radius: 8px;">
          <h2 style="color: #333; margin-top: 0;">Mã xác minh của bạn</h2>
          <p style="color: #555; line-height: 1.6;">
            Cảm ơn bạn đã đăng ký tài khoản tại <strong>ToyShop PB</strong>.
          </p>
          <p style="color: #555; line-height: 1.6;">
            Vui lòng nhập mã xác minh bên dưới để hoàn tất quá trình đăng ký:
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <div style="background: #fff; border: 2px dashed #e8192c; color: #e8192c; padding: 15px 30px; font-size: 32px; font-weight: bold; letter-spacing: 10px; display: inline-block; border-radius: 8px;">
              ${otp}
            </div>
          </div>

          <p style="color: #999; font-size: 13px; text-align: center;">
            Mã này sẽ hết hạn sau <strong>10 phút</strong>.
          </p>

          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 25px 0;">

          <p style="color: #999; font-size: 12px;">
            Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.
          </p>
        </div>

        <div style="text-align: center; margin-top: 25px; color: #999; font-size: 12px;">
          <p style="margin: 5px 0;">© 2026 ToyShop PB. Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    `,
  };

  return await transporter.sendMail(mailOptions);
}

export async function sendResetPasswordEmail(email, otp) {
  const mailOptions = {
    from: `"ToyShop PB" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Mã khôi phục mật khẩu - ToyShop PB",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #e8192c; margin: 0;">ToyShop PB</h1>
          <p style="color: #666; margin: 5px 0;">Cửa hàng đồ chơi uy tín</p>
        </div>

        <div style="background: #f9f9f9; padding: 25px; border-radius: 8px;">
          <h2 style="color: #333; margin-top: 0;">Khôi phục mật khẩu</h2>
          <p style="color: #555; line-height: 1.6;">
            Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản tại <strong>ToyShop PB</strong>.
          </p>
          <p style="color: #555; line-height: 1.6;">
            Vui lòng sử dụng mã OTP bên dưới để đặt lại mật khẩu của bạn:
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <div style="background: #fff; border: 2px dashed #e8192c; color: #e8192c; padding: 15px 30px; font-size: 32px; font-weight: bold; letter-spacing: 10px; display: inline-block; border-radius: 8px;">
              ${otp}
            </div>
          </div>

          <p style="color: #999; font-size: 13px; text-align: center;">
            Mã này sẽ hết hạn sau <strong>10 phút</strong>.
          </p>

          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 25px 0;">

          <p style="color: #999; font-size: 12px;">
            Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này và đảm bảo tài khoản của bạn vẫn an toàn.
          </p>
        </div>

        <div style="text-align: center; margin-top: 25px; color: #999; font-size: 12px;">
          <p style="margin: 5px 0;">© 2026 ToyShop PB. Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    `,
  };

  return await transporter.sendMail(mailOptions);
}

export default transporter;
