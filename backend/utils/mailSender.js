const https = require("https");

const mailSender = async (email, title, body) => {
  const payload = JSON.stringify({
    sender: {
      name: "QuickBite",
      email: process.env.MAIL_USER,
    },
    to: [
      {
        email: email,
      },
    ],
    subject: title,
    htmlContent: body,
  });

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: "api.brevo.com",
        path: "/v3/smtp/email",
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": (process.env.BREVO_API_KEY || "").replace(/[^a-zA-Z0-9-]/g, ""),
          "content-type": "application/json",
          "content-length": Buffer.byteLength(payload),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(JSON.parse(data));
          } else {
            console.log(data);
            reject(new Error(data || "Failed to send email"));
          }
        });
      }
    );

    req.on("error", (error) => {
      console.log(error.message);
      reject(error);
    });

    req.write(payload);
    req.end();
  });
};

module.exports = mailSender;
