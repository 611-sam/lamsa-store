const STORE = "لمسة · Lamsa"
const ACCENT = "#a3123f"

const isCode = (value) => !Number.isNaN(Number(value)) && String(value).trim() !== ""

const row = (inner, extra = "") =>
  `<tr><td style="padding:0 0 14px 0;${extra}">${inner}</td></tr>`

const paragraph = (html, attrs = 'style="font-size:15px;line-height:1.75;color:#3a2a30;margin:0"') =>
  `<p ${attrs}>${html}</p>`

const codeBlock = (code) =>
  `<div style="background:#fdf5f6;border:1px solid #f0d9df;border-radius:10px;padding:20px;text-align:center">
     <div style="font-family:Helvetica,Arial,sans-serif;font-size:30px;letter-spacing:10px;font-weight:bold;color:${ACCENT};direction:ltr">${code}</div>
   </div>`

const button = (href, label) =>
  `<a href="${href}" style="display:inline-block;background:${ACCENT};color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;padding:13px 26px;border-radius:8px">${label}</a>`

/**
 * One bilingual message: Arabic first, then English, both with the same code or
 * link. Kept deliberately plain so it renders the same in every mail client.
 */
const template = (code, name, subject) => {
  const withCode = isCode(code)
  const safeName = String(name || "").trim() || "there"

  return `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background:#f7f3f4;font-family:Helvetica,Arial,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f3f4;padding:24px 12px">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #eadfe2;border-radius:14px;overflow:hidden">
            <tr>
              <td style="padding:22px 26px;border-bottom:1px solid #f0e6e8">
                <div style="font-size:20px;font-weight:bold;color:${ACCENT}">لمسة</div>
                <div style="font-size:11px;letter-spacing:4px;color:#8a6d76;margin-top:4px">L A M S A</div>
              </td>
            </tr>
            <tr>
              <td style="padding:26px" dir="rtl">
                <h1 style="font-size:19px;color:#2b1119;margin:0 0 14px 0">${withCode ? "رمز تأكيد حسابك" : "إعادة تعيين كلمة السر"}</h1>
                ${paragraph(`أهلاً ${safeName}،`)}
                ${paragraph(withCode
                  ? "استخدمي الرمز التالي لتأكيد بريدك وتشغيل حسابك في لمسة. الرمز صالح لمدة عشر دقائق."
                  : "اضغطي على الزر التالي لاختيار كلمة سر جديدة. الرابط صالح لمدة عشر دقائق.")}
                <div style="height:16px"></div>
                ${withCode ? codeBlock(code) : `<div style="text-align:center">${button(code, "اختيار كلمة سر جديدة")}</div>`}
                <div style="height:16px"></div>
                ${paragraph(withCode
                  ? "اكتبي الرمز في شاشة التأكيد على الموقع. إذا لم تصلي إليه، اطلبي رمزاً جديداً من نفس الشاشة."
                  : "إذا لم تطلبي إعادة التعيين، تجاهلي هذه الرسالة وكلمة سرك تبقى كما هي.")}
              </td>
            </tr>
            <tr>
              <td style="padding:0 26px 26px 26px" dir="ltr">
                <hr style="border:0;border-top:1px solid #f0e6e8;margin:0 0 20px 0">
                <h2 style="font-size:17px;color:#2b1119;margin:0 0 12px 0">${withCode ? "Your confirmation code" : "Reset your password"}</h2>
                ${paragraph(`Hello ${safeName},`)}
                ${paragraph(withCode
                  ? "Use this code to confirm your email and switch your Lamsa account on. The code works for ten minutes."
                  : "Use the button above to choose a new password. The link works for ten minutes.")}
                <div style="height:14px"></div>
                ${withCode ? codeBlock(code) : ""}
                <div style="height:14px"></div>
                ${paragraph(withCode
                  ? "Type the code on the confirmation screen on the site. If it never arrived, ask for a new one on that same screen."
                  : "If you did not ask for this, ignore the message and your password stays as it is.")}
                ${paragraph('لمسة · Lamsa — clothing, makeup and skincare, delivered across Egypt.', 'style="font-size:12px;color:#8a6d76;margin:18px 0 0 0"')}
              </td>
            </tr>
          </table>
          <div style="max-width:560px;font-size:11px;color:#a08b93;padding:14px 4px 0 4px;text-align:center">
            © ${new Date().getFullYear()} لمسة · Lamsa
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

module.exports = template
module.exports.STORE = STORE
