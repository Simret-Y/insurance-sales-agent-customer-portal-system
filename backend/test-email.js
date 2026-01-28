import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
});

const testEmail = async (recipient) => {
    const target = recipient || process.env.EMAIL_USER;
    console.log("Testing email with user:", process.env.EMAIL_USER);
    console.log("Target recipient:", target);
    console.log("Password exists:", !!process.env.EMAIL_PASSWORD);

    try {
        console.log("Verifying transporter...");
        await transporter.verify();
        console.log("✅ Transporter is ready to take our messages");

        const info = await transporter.sendMail({
            from: `"Tsehay Test" <${process.env.EMAIL_USER}>`,
            to: target,
            subject: "Test Email - External",
            text: `This is a test email sent to ${target} from the Tsehay Insurance test script at ${new Date().toISOString()}.`,
        });
        console.log("✅ Email sent successfully:", info.messageId);
        console.log("Envelope:", info.envelope);
        console.log("Response:", info.response);
    } catch (error) {
        console.error("❌ Failed to send test email:", error);
    }
};

const recipient = process.argv[2];
testEmail(recipient);
