import { logger } from "../utils/logger.js";
import { transporter } from "../utils/nodemailer.js";

export const sendMail = async ({ from, to, subject, text }: { from: string; to: string; subject: string; text: string }) => {
  await transporter
    .verify()
    .then(() => {
      logger.info("SMTP Server is ready to take our messages");
    })
    .catch((err) => {
      logger.error("Error with SMTP Server:", err);
    });
  const info = await transporter.sendMail({
    from: from,
    to: to,
    subject: subject,
    text: text
  });

  console.log("Message sent:", info.messageId);
};
