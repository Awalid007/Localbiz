import nodemailer from 'nodemailer';

const getTransporter = () => {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  const isAppPassword = /^[a-z]{4}\s[a-z]{4}\s[a-z]{4}\s[a-z]{4}$/.test(host) || /^[a-z]{16}$/.test(host);

  if (host === 'Ahmad' || !host.includes('.') || host.includes('@') || isAppPassword) {
    console.error(`❌ INVALID SMTP_HOST: "${host}".`);
    if (isAppPassword) {
      console.error('👉 FIX: You put your PASSWORD in the HOST field. Change SMTP_HOST to "smtp.gmail.com" and put that code in SMTP_PASS instead.');
    } else {
      console.error('👉 FIX: This should be a mail server address like "smtp.gmail.com", not an email address or a name.');
    }
  }

  const isGmail = host.toLowerCase().includes('gmail.com');

  if (isGmail) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: {
      user,
      pass,
    },
  });
};

export async function sendAccessRequestNotification(request: {
  name: string;
  email: string;
  businessName: string;
  message: string;
}) {
  const adminEmail = 'walizadam301@gmail.com';
  const transporter = getTransporter();

  const mailOptions = {
    from: `"LocalBiz System" <${process.env.SMTP_USER || 'no-reply@localbiz.com'}>`,
    to: adminEmail,
    subject: `New Access Request: ${request.businessName}`,
    text: `
      New Access Request Received:
      
      Name: ${request.name}
      Email: ${request.email}
      Business: ${request.businessName}
      Message: ${request.message}
      
      View in Admin Dashboard: ${process.env.APP_URL || 'http://localhost:3000'}/admin
    `,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #4f46e5;">New Access Request Received</h2>
        <p>A new potential client has requested access to LocalBiz Prospector.</p>
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Name:</strong> ${request.name}</p>
          <p><strong>Email:</strong> ${request.email}</p>
          <p><strong>Business:</strong> ${request.businessName}</p>
          <p><strong>Message:</strong> ${request.message}</p>
        </div>
        <a href="${process.env.APP_URL || 'http://localhost:3000'}/admin" 
           style="background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; display: inline-block;">
           View in Admin Dashboard
        </a>
      </div>
    `,
  };

  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('SMTP credentials not configured. Email notification skipped.');
      console.log('Notification would have been sent to:', adminEmail);
      return;
    }
    await transporter.sendMail(mailOptions);
    console.log('✅ Notification email successfully sent to:', adminEmail);
  } catch (error: any) {
    if (error.code === 'EAI_AGAIN' || error.code === 'ENOTFOUND') {
      console.error(`❌ DNS Lookup Failed for "${process.env.SMTP_HOST}". Please check your SMTP_HOST environment variable.`);
    } else if (error.message && error.message.includes('535-5.7.8')) {
      console.error('❌ GMAIL AUTHENTICATION FAILED: Your username or password was rejected.');
      console.error('👉 FIX: You MUST use a 16-character "App Password" from Google, not your regular password.');
      console.error('👉 GUIDE: https://support.google.com/accounts/answer/185833');
    } else {
      console.error('❌ Error sending notification email:', error);
    }
  }
}

export async function sendInvitationEmail(email: string, token: string) {
  const appUrl = process.env.APP_URL || 'http://localhost:3000';
  const registrationUrl = `${appUrl}/register?token=${token}`;
  const transporter = getTransporter();

  const mailOptions = {
    from: `"LocalBiz System" <${process.env.SMTP_USER || 'no-reply@localbiz.com'}>`,
    to: email,
    subject: 'Your Invitation to LocalBiz Prospector',
    text: `
      Welcome to LocalBiz Prospector!
      
      You have been invited to join our private beta. 
      Click the link below to create your account and get started:
      
      ${registrationUrl}
      
      Your Invitation Token: ${token}
      
      If you have any questions, feel free to reply to this email.
    `,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #4f46e5;">Welcome to LocalBiz Prospector!</h2>
        <p>You have been invited to join our private beta platform for elite web agencies.</p>
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb;">
          <p style="margin-bottom: 20px;">Click the button below to create your account and start scaling your agency with AI precision.</p>
          <a href="${registrationUrl}" 
             style="background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
             Create Your Account
          </a>
        </div>
        <p style="font-size: 14px; color: #666;">
          <strong>Invitation Token:</strong> <code style="background: #eee; padding: 2px 5px; border-radius: 4px;">${token}</code>
        </p>
        <p style="font-size: 12px; color: #999; margin-top: 40px;">
          If the button above doesn't work, copy and paste this link into your browser:<br>
          ${registrationUrl}
        </p>
      </div>
    `,
  };

  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('⚠️ SMTP credentials not configured. Invitation email skipped.');
      console.log('Invitation would have been sent to:', email, 'with token:', token);
      return;
    }
    await transporter.sendMail(mailOptions);
    console.log('✅ Invitation email successfully sent to:', email);
  } catch (error: any) {
    if (error.code === 'EAI_AGAIN' || error.code === 'ENOTFOUND') {
      console.error(`❌ DNS Lookup Failed for "${process.env.SMTP_HOST}". Please check your SMTP_HOST environment variable.`);
    } else if (error.message && error.message.includes('535-5.7.8')) {
      console.error('❌ GMAIL AUTHENTICATION FAILED: Your username or password was rejected.');
      console.error('👉 FIX: You MUST use a 16-character "App Password" from Google, not your regular password.');
      console.error('👉 GUIDE: https://support.google.com/accounts/answer/185833');
    } else {
      console.error('❌ Error sending invitation email:', error);
    }
  }
}
