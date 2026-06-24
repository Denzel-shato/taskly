import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email, fullName, token } = await req.json();

    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/verify?token=${token}`;

    const { error } = await resend.emails.send({
      from: "Taskly <onboarding@resend.dev>",
      to: email,
      subject: "Verify your email address",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:40px;">
          <h1>Welcome to Taskly 👋</h1>

          <p>Hi ${fullName},</p>

          <p>
            Thanks for creating your account.
            Please verify your email address to continue.
          </p>

          <div style="margin:32px 0;">
            <a
              href="${verifyUrl}"
              style="
                background:#0891b2;
                color:white;
                text-decoration:none;
                padding:14px 24px;
                border-radius:8px;
                display:inline-block;
                font-weight:bold;
              "
            >
              Verify Email
            </a>
          </div>

          <p>
            Or copy and paste this link into your browser:
          </p>

          <p>
            ${verifyUrl}
          </p>

          <hr style="margin:32px 0;" />

          <small style="color:#666;">
            If you didn't create this account, you can safely ignore this email.
          </small>
        </div>
      `,
    });

    if (error) {
      return NextResponse.json(
        { error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to send email",
      },
      {
        status: 500,
      }
    );
  }
}