import { Injectable } from '@nestjs/common';
import * as SibApiV3Sdk from 'sib-api-v3-sdk';

@Injectable()
export class MailService {
     private client: SibApiV3Sdk.TransactionalEmailsApi;
  constructor() {
     if (!process.env.BREVO_API_KEY) {
      throw new Error('BREVO_API_KEY not set!');
    }

    const client = SibApiV3Sdk.ApiClient.instance;
client.authentications['api-key'].apiKey = process.env.BREVO_API_KEY;

 this.client = new SibApiV3Sdk.TransactionalEmailsApi();
  }
  // ## Sending Welcome Email to user
  async sendWelcomeEmail(to: string, name: string) {
    try {
    const result = await this.client.sendTransacEmail({
        sender: {   name: "All Works E-Commerce", email: process.env.BREVO_SENDER! },
      to:[{ email: to }],
      subject: 'Welcome to All Works E-Commerce - Start Shopping Today! 🛍️',
      htmlContent: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Amazon+Ember:wght@300;400;500;600;700&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Amazon Ember', Arial, sans-serif;
            background: linear-gradient(135deg, #fafafa 0%, #e6e6e6 100%);
            margin: 0;
        }
        
        .email-container {
            max-width: full;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 4px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            border: 1px solid #ddd;
        }
        
        .amazon-header {
            background: #232f3e;
            padding: 20px;
            text-align: center;
            border-bottom: 2px solid #ff9900;
        }
        
        .amazon-logo {
            color: #ffffff;
            font-size: 2em;
            font-weight: bold;
            margin-bottom: 5px;
        }
        
        .amazon-logo span {
            color: #ff9900;
        }
        
        .tagline {
            color: #cccccc;
            font-size: 1em;
            font-weight: 300;
        }
        
        .content {
            padding: 20px 20px;
            color: #333;
            background: linear-gradient(135deg, #232f3e 0%, #37475A 100%);
        }
        
        .greeting {
            font-size: 1.8em;
            color: #fcbe3a;
            margin-bottom: 20px;
            font-weight: 600;
        }
        
        .welcome-message {
            line-height: 1.6;
            margin-bottom: 25px;
            color: #fff4f4;
            font-size: 1.05em;
        }
        
        .benefits-section {
            background: #eee6e6;
            border: 1px solid #e6e6e6;
            border-radius: 4px;
            padding: 20px;
            margin: 30px 0;
        }
        
        .benefits-title {
            color: #232f3e;
            font-size: 1.3em;
            margin-bottom: 20px;
            font-weight: 600;
        }
        
        .benefit-item {
            display: flex;
            align-items: flex-start;
            margin-bottom: 20px;
            padding: 15px;
            background: rgb(255, 255, 255);
            border-radius: 4px;
            border-left: 4px solid #ff9900;
        }
        
        .benefit-icon {
            width: 40px;
            height: 40px;
            background: #232f3e;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 15px;
            color: white;
            font-weight: bold;
            flex-shrink: 0;
        }
        
        .benefit-content h3 {
            color: #8aa148;
            margin-bottom: 5px;
            font-size: 1.1em;
        }
        
        .benefit-content p {
            color: #666;
            line-height: 1.5;
        }
        
        .cta-section {
            text-align: center;
            padding: 30px 0;
            background: linear-gradient(135deg, #232f3e 0%, #37475A 100%);
            margin: 0 -30px;
            padding-left: 30px;
            padding-right: 30px;
        }
        
        .cta-title {
            color: white;
            font-size: 1.5em;
            margin-bottom: 20px;
            font-weight: 600;
        }
        
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #ff9900 0%, #ffac31 100%);
            color: #232f3e;
            padding: 15px 40px;
            text-decoration: none;
            border-radius: 4px;
            font-weight: 600;
            font-size: 1.1em;
            margin: 10px 0;
            text-align: center;
            transition: all 0.3s ease;
            border: none;
            cursor: pointer;
        }
        
        .cta-button:hover {
            background: linear-gradient(135deg, #e68900 0%, #ffa31a 100%);
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(255, 153, 0, 0.3);
        }
    
        
        
        @media (max-width: 600px) {
            .email-container {
                border-radius: 0;
            }
            
            .content {
                padding: 30px 20px;
            }
            
            .quick-links {
                grid-template-columns: 1fr;
            }
            
            .cta-section {
                margin: 0 -20px;
                padding-left: 20px;
                padding-right: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="amazon-header">
            <div class="amazon-logo">Amazon</div>
            <p class="tagline">Everything you love about shopping, reimagined</p>
        </div>
        
        <div class="content">
            <h1 class="greeting">Hello, ${name}!</h1>
            
            <p class="welcome-message">
                Welcome to Amazon! We're excited to have you as our newest member. 
                Get ready to discover millions of products with fast delivery, great prices, 
                and an exceptional shopping experience.
            </p>

            <div class="cta-section">
            <h2 class="cta-title">Ready to Start Shopping?</h2>
            <a href="#" class="cta-button">Explore Products Now</a>
            <p style="color: #cccccc; margin-top: 15px;">Browse millions of products across various categories</p>
        </div>
            
            <div class="benefits-section">
                <h2 class="benefits-title">Your Amazon Benefits</h2>
                
                <div class="benefit-item">
                    <div class="benefit-icon">🚚</div>
                    <div class="benefit-content">
                        <h3>Fast & Free Delivery</h3>
                        <p>Enjoy quick shipping on millions of items with Prime-like delivery options</p>
                    </div>
                </div>
                
                <div class="benefit-item">
                    <div class="benefit-icon">💰</div>
                    <div class="benefit-content">
                        <h3>Best Prices Guaranteed</h3>
                        <p>Find great deals and competitive prices on all your favorite products</p>
                    </div>
                </div>
                
                <div class="benefit-item">
                    <div class="benefit-icon">🔒</div>
                    <div class="benefit-content">
                        <h3>Secure Shopping</h3>
                        <p>Shop with confidence with our secure payment system and buyer protection</p>
                    </div>
                </div>
            </div>
        </div>
        
        
    </div>
</body>
</html>

    `,
    });
    } catch (error) {
        console.error('Error sending email:', error);
    }
  }

  // ## Sending Forgot link to User
  async sendForgotPasswordEmail(to: string, resetPasswordUrl: string) {
    await this.client.sendTransacEmail({
        sender: {   name: "All Works E-Commerce", email: process.env.BREVO_SENDER! },
      to,
      subject: 'All Works E-Commerce - Password Recovery Assistance',
      htmlContent: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Amazon+Ember:wght@300;400;500;600;700&display=swap');

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Amazon Ember', Arial, sans-serif;
            background: linear-gradient(135deg, #fafafa 0%, #e6e6e6 100%);
            margin: 0;
        }

        .email-container {
            max-width: full;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 4px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            border: 1px solid #ddd;
        }

        .amazon-header {
            background: #232f3e;
            padding: 20px;
            text-align: center;
            border-bottom: 2px solid #ff9900;
        }

        .amazon-logo {
            color: #ffffff;
            font-size: 2em;
            font-weight: bold;
            margin-bottom: 5px;
        }

        .tagline {
            color: #cccccc;
            font-size: 1em;
            font-weight: 300;
        }
        .subheading {
            color: #666;
            font-size: 1.1em;
            margin-bottom: 30px;
            font-weight: 400;
        }

        .reset-section {
            background: #f8f9fa;
            border: 1px solid #e6e6e6;
            border-radius: 4px;
            padding: 20px 30px;
            margin: 30px 0;
            text-align: center;
        }

        .reset-title {
            color: #232f3e;
            font-size: 1.3em;
            margin-bottom: 20px;
            font-weight: 600;
        }

        .reset-button {
            display: inline-block;
            background: linear-gradient(135deg, #ff9900 0%, #ffac31 100%);
            color: #232f3e;
            padding: 15px 40px;
            text-decoration: none;
            border-radius: 4px;
            font-weight: 600;
            font-size: 1.1em;
            margin: 20px 0;
            text-align: center;
            transition: all 0.3s ease;
            border: none;
            cursor: pointer;
        }

        .reset-button:hover {
            background: linear-gradient(135deg, #e68900 0%, #ffa31a 100%);
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(255, 153, 0, 0.3);
        }

        .reset-link {
            word-break: break-all;
            background: #f1f1f1;
            padding: 15px;
            border-radius: 4px;
            margin: 20px 0;
            font-family: monospace;
            font-size: 0.9em;
            color: #333;
        }
        .warning-note {
            background: #ffebee;
            border-left: 4px solid #ff5252;
            padding: 20px;
            margin: 20px 0;
            font-size: 0.9em;
            color: #c62828;
        }

        @media (max-width: 600px) {
            .email-container {
                border-radius: 0;
            }

            .content {
                padding: 30px 20px;
            }

            .reset-section {
                padding: 20px;
            }
        }
    </style>
</head>

<body>
    <div class="email-container">
        <div class="amazon-header">
            <div class="amazon-logo">amazon</div>
            <p class="tagline">Password Recovery Assistance</p>
        </div>

        <div class="content">

            <div class="reset-section">
                <h2 class="reset-title">Reset Your Password</h2>
                <p style="color: #666; margin-bottom: 20px; line-height: 1.5;">
                    Click the button below to create a new password for your account.
                    This link will expire in 15 minutes for security reasons.
                </p>

                <a href="${resetPasswordUrl}" class="reset-button">Reset Your Password</a>

                <p style="color: #999; font-size: 0.9em; margin: 15px 0;">
                    Or copy and paste this link in your browser:
                </p>
                <div class="reset-link">${resetPasswordUrl}</div>
            </div>
            <div class="warning-note">
                <strong>Important:</strong> Amazon will never ask for your password,
                OTP, or banking details via email or phone. Beware of phishing attempts.
            </div>
        </div>
    </div>
</body>

</html>
    `,
    });
  }

  // ## Sending Registration OTP for User
  async sendOTPEmail(to: string, name: string, otp: string) {
   try {
    const result = await this.client.sendTransacEmail({
    sender: {   name: "All Works E-Commerce", email: process.env.BREVO_SENDER! },
      to:[{ email: to }],
      subject: 'All Works E- Commerce - Your One-Time Password (OTP)',
       htmlContent: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Amazon+Ember:wght@300;400;500;600;700&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Amazon Ember', Arial, sans-serif;
            background: linear-gradient(135deg, #fafafa 0%, #e6e6e6 100%);
            margin: 0;
        }
        
        .email-container {
            max-width: 650px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            border: 1px solid #ddd;
        }
        
        .amazon-header {
            background: #232f3e;
            padding: 25px 20px;
            text-align: center;
            border-bottom: 3px solid #ff9900;
        }
        
        .amazon-logo {
            color: #ffffff;
            font-size: 2.2em;
            font-weight: bold;
            margin-bottom: 8px;
        }
        .tagline {
            color: #cccccc;
            font-size: 1em;
            font-weight: 300;
        }
        
        .content {
            padding: 40px 35px;
            color: #333;
        }
        
        .greeting {
            font-size: 1.6em;
            color: #232f3e;
            margin-bottom: 15px;
            font-weight: 600;
            text-align: center;
        }
        
        .subheading {
            color: #666;
            font-size: 1.1em;
            margin-bottom: 35px;
            text-align: center;
            line-height: 1.5;
        }
        
        .otp-container {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            border: 2px dashed #ff9900;
            border-radius: 12px;
            padding: 30px;
            margin: 30px 0;
            text-align: center;
        }
        
        .otp-label {
            color: #666;
            font-size: 1em;
            margin-bottom: 15px;
            font-weight: 500;
        }
        
        .otp-code {
            font-size: 3.5em;
            font-weight: bold;
            color: #404109;
            letter-spacing: 8px;
            margin: 15px 0;
            font-family: 'Courier New', monospace;
            background: white;
            padding: 15px;
            border-radius: 8px;
            border: 2px solid #e6e6e6;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
        }
        
        .otp-timer {
            color: #ff9900;
            font-size: 1.1em;
            font-weight: 600;
            margin: 15px 0;
        }
        .action-required {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
            text-align: center;
        }
        
        .action-title {
            color: #856404;
            font-size: 1.1em;
            margin-bottom: 10px;
            font-weight: 600;
        }
        
        @media (max-width: 600px) {
            .email-container {
                border-radius: 0;
            }
            
            .content {
                padding: 30px 20px;
            }
            
            .otp-code {
                font-size: 2.8em;
                letter-spacing: 6px;
                padding: 12px;
            }
            
        }
        
        .highlight {
            color: #ff9900;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="amazon-header">
            <div class="amazon-logo">amazon</div>
            <p class="tagline">Secure Account Verification</p>
        </div>
        
        <div class="content">
            <h1 class="greeting">Hello, ${name}!</h1>
            <p class="subheading">
                To complete your registration, please use the following One-Time Password (OTP) 
                to verify your identity.
            </p>
            
            <div class="otp-container">
                <div class="otp-label">Your verification code is:</div>
                <div class="otp-code">${otp}</div>
                <div class="otp-timer">⏰ Expires in 10 minutes</div>
                <div style="color: #666; font-size: 0.9em; margin-top: 10px;">
                    Enter this code on the verification page to proceed
                </div>
            </div>
            
            <div class="action-required">
                <div class="action-title">🛡️ Action Required</div>
                <p style="color: #856404; margin: 0;">
                    Enter this OTP on the verification page to complete your request securely.
                </p>
            </div>

    </div>
</body>
</html>
    `,
    });
   } catch (error) {
      console.error('Error sending OTP email:', error);
   }
  }

  // ## Sending Invoice
  async sendInvoice(to: string, name: string, invoiceUrl: string) {
    await this.client.sendTransacEmail({
        sender: {   name: "All Works E-Commerce", email: process.env.BREVO_SENDER! },
      to:[{ email: to }],
      subject: 'All Works E-Commerce - Invoice Download For Your Order',
      htmlContent:`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
  body { margin:0; padding:0; background:#eef1f6; font-family:'Segoe UI', Helvetica, Arial, sans-serif; }

  .wrapper {
      max-width:680px;
      margin:auto;
      background:#ffffff;
      border-radius:18px;
      overflow:hidden;
      box-shadow:0 12px 38px rgba(0,0,0,0.08);
  }

  /* Premium gradient header */
  .header {
      padding:34px;
      background:linear-gradient(135deg, #111827, #1f2937, #374151);
      color:#ffffff;
  }

  .brand {
      font-size:28px;
      font-weight:700;
      letter-spacing:0.5px;
  }

  .subtitle {
      font-size:14px;
      color:#d1d5db;
      margin-top:6px;
  }

  /* Body */
  .container {
      padding:32px;
      color:#374151;
      font-size:15px;
      line-height:1.7;
  }

  h2 {
      margin:0;
      font-size:22px;
      color:#111827;
      font-weight:700;
  }

  /* Premium button */
  .btn {
      display:inline-block;
      background:linear-gradient(135deg, #2563eb, #1d4ed8, #1e40af);
      color:#fff !important;
      padding:15px 26px;
      text-decoration:none;
      border-radius:10px;
      font-size:16px;
      font-weight:600;
      box-shadow:0 6px 20px rgba(29,78,216,0.35);
      margin-top:24px;
  }

  .btn:hover { opacity:0.90; }
  .btn:active { transform: translateY(2px); }

</style>
</head>

<body>
  <div style="padding:30px 12px;">
    <div class="wrapper">

      <!-- Header -->
      <div class="header">
        <div class="brand">amazon</div>
        <div class="subtitle">Stay with us and Live Comfort Life</div>
      </div>

   
      <div class="container">
        <h2>Hello ${name}</h2>
        <p>
Thank you for choosing us. Your premium invoice is ready.  
          You can directly download it using the button below.
        </p>

        <!-- Download Button -->
        <a href="${invoiceUrl}" target="_blank" class="btn">
          Download Invoice
        </a>
    </div>
  </div>
</body>
</html> `

    });
  }
}
