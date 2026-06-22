# Firebase Auth Email Templates

This document contains the actual email templates used by Firebase Authentication for FXJuna.

---

## 1. Email Verification Template

### Template Details
- **Template Name**: Email verification
- **Purpose**: Verify user's email address after signup
- **Trigger**: Automatic on signup (if enabled) or manual via `sendEmailVerification()`

### Email Content

**Subject:**
```
Verify your email for FXJuna
```

**Sender:**
```
From: FXJuna <noreply@your-project.firebaseapp.com>
Reply-To: noreply@your-project.firebaseapp.com
```

**Body (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify your email</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .container { background: #f9f9f9; padding: 30px; border-radius: 10px; }
    .header { text-align: center; color: #22c55e; }
    .button { display: inline-block; padding: 12px 30px; background: #22c55e; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to FXJuna</h1>
    </div>
    <p>Hi there,</p>
    <p>Thanks for signing up! Please verify your email address by clicking the button below:</p>
    
    <div style="text-align: center;">
      <a href="{{ verificationLink }}" class="button">Verify Email Address</a>
    </div>
    
    <p>Or copy and paste this link into your browser:</p>
    <p style="word-break: break-all; color: #22c55e;">{{ verificationLink }}</p>
    
    <p>This link will expire in 24 hours for security reasons.</p>
    
    <p>If you didn't create an account with FXJuna, you can safely ignore this email.</p>
    
    <div class="footer">
      <p>© 2024 FXJuna - Smart Binary Options Trading Journal</p>
      <p>Developed by Blinkzdl FX</p>
    </div>
  </div>
</body>
</html>
```

**Body (Plain Text):**
```
Welcome to FXJuna!

Hi there,

Thanks for signing up! Please verify your email address by clicking the link below:

{{ verificationLink }}

This link will expire in 24 hours for security reasons.

If you didn't create an account with FXJuna, you can safely ignore this email.

---
© 2024 FXJuna - Smart Binary Options Trading Journal
Developed by Blinkzdl FX
```

### Firebase Console Configuration
- **Location**: Firebase Console → Authentication → Templates → Email verification
- **Customize**: Yes - you can edit subject, body, and sender
- **Variables Available**: `{{ verificationLink }}`, `{{ userName }}`, `{{ email }}`

---

## 2. Password Reset Template

### Template Details
- **Template Name**: Password reset
- **Purpose**: Allow users to reset their forgotten password
- **Trigger**: User requests reset via `forgot-password.html`

### Email Content

**Subject:**
```
Reset your FXJuna password
```

**Sender:**
```
From: FXJuna <noreply@your-project.firebaseapp.com>
Reply-To: noreply@your-project.firebaseapp.com
```

**Body (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset your password</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .container { background: #f9f9f9; padding: 30px; border-radius: 10px; }
    .header { text-align: center; color: #ef4444; }
    .button { display: inline-block; padding: 12px 30px; background: #ef4444; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    .warning { background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Password Reset Request</h1>
    </div>
    <p>Hi,</p>
    <p>We received a request to reset your password for your FXJuna account. Click the button below to create a new password:</p>
    
    <div style="text-align: center;">
      <a href="{{ resetPasswordLink }}" class="button">Reset Password</a>
    </div>
    
    <p>Or copy and paste this link into your browser:</p>
    <p style="word-break: break-all; color: #ef4444;">{{ resetPasswordLink }}</p>
    
    <div class="warning">
      <strong>Security Note:</strong> This link will expire in 1 hour. If you didn't request a password reset, please ignore this email or contact support if you have concerns.
    </div>
    
    <p>For security reasons, this link can only be used once.</p>
    
    <div class="footer">
      <p>© 2024 FXJuna - Smart Binary Options Trading Journal</p>
      <p>Developed by Blinkzdl FX</p>
    </div>
  </div>
</body>
</html>
```

**Body (Plain Text):**
```
Password Reset Request

Hi,

We received a request to reset your password for your FXJuna account. Click the link below to create a new password:

{{ resetPasswordLink }}

SECURITY NOTE: This link will expire in 1 hour. If you didn't request a password reset, please ignore this email.

For security reasons, this link can only be used once.

---
© 2024 FXJuna - Smart Binary Options Trading Journal
Developed by Blinkzdl FX
```

### Firebase Console Configuration
- **Location**: Firebase Console → Authentication → Templates → Password reset
- **Customize**: Yes
- **Variables Available**: `{{ resetPasswordLink }}`, `{{ userName }}`, `{{ email }}`
- **Expiration**: 1 hour (default, configurable)

---

## 3. Email Change Template

### Template Details
- **Template Name**: Email change verification
- **Purpose**: Verify new email address when user changes email
- **Trigger**: Automatic when user updates email via `change-email.html`

### Email Content

**Subject:**
```
Verify your new email address for FXJuna
```

**Sender:**
```
From: FXJuna <noreply@your-project.firebaseapp.com>
Reply-To: noreply@your-project.firebaseapp.com
```

**Body (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify your new email</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .container { background: #f9f9f9; padding: 30px; border-radius: 10px; }
    .header { text-align: center; color: #3b82f6; }
    .button { display: inline-block; padding: 12px 30px; background: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    .info { background: #dbeafe; padding: 15px; border-left: 4px solid #3b82f6; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Email Change Request</h1>
    </div>
    <p>Hi,</p>
    <p>You recently requested to change your email address for your FXJuna account. Please verify your new email address by clicking the button below:</p>
    
    <div style="text-align: center;">
      <a href="{{ verifyEmailLink }}" class="button">Verify New Email</a>
    </div>
    
    <p>Or copy and paste this link into your browser:</p>
    <p style="word-break: break-all; color: #3b82f6;">{{ verifyEmailLink }}</p>
    
    <div class="info">
      <strong>Important:</strong> Your email will be updated to this new address once verified. Until then, your old email will remain active.
    </div>
    
    <p>This link will expire in 24 hours for security reasons.</p>
    
    <p>If you didn't request this email change, please contact our support team immediately.</p>
    
    <div class="footer">
      <p>© 2024 FXJuna - Smart Binary Options Trading Journal</p>
      <p>Developed by Blinkzdl FX</p>
    </div>
  </div>
</body>
</html>
```

**Body (Plain Text):**
```
Email Change Request

Hi,

You recently requested to change your email address for your FXJuna account. Please verify your new email address by clicking the link below:

{{ verifyEmailLink }}

IMPORTANT: Your email will be updated to this new address once verified. Until then, your old email will remain active.

This link will expire in 24 hours for security reasons.

If you didn't request this email change, please contact our support team immediately.

---
© 2024 FXJuna - Smart Binary Options Trading Journal
Developed by Blinkzdl FX
```

### Firebase Console Configuration
- **Location**: Firebase Console → Authentication → Templates → Email change verification
- **Customize**: Yes
- **Variables Available**: `{{ verifyEmailLink }}`, `{{ userName }}`, `{{ email }}`, `{{ newEmail }}`

---

## Customization Guide

### How to Customize Templates in Firebase Console

1. **Go to Firebase Console**: https://console.firebase.google.com
2. **Select your project**
3. **Navigate to**: Authentication → Templates
4. **Choose template**: Email verification / Password reset / Email change
5. **Click "Edit" button**
6. **Customize**:
   - Subject line
   - Sender name and email
   - HTML body
   - Plain text body
7. **Click "Save"**

### Available Variables

Firebase provides these variables for all email templates:

| Variable | Description | Example |
|----------|-------------|---------|
| `{{ verificationLink }}` | Email verification link | `https://...` |
| `{{ resetPasswordLink }}` | Password reset link | `https://...` |
| `{{ verifyEmailLink }}` | Email change verification link | `https://...` |
| `{{ userName }}` | User's display name | `John Doe` |
| `{{ email }}` | User's email address | `john@example.com` |
| `{{ newEmail }}` | New email address (for email change) | `new@example.com` |

### Branding Guidelines

**Colors:**
- Primary Green: `#22c55e` (verification, success)
- Primary Red: `#ef4444` (password reset, warnings)
- Primary Blue: `#3b82f6` (email change, info)

**Fonts:**
- Primary: Arial, sans-serif
- Fallback: System fonts

**Logo:**
- Use FXJuna icon: `icons/icon-192.png`
- Size: 192x192px recommended

**Footer:**
- Copyright: `© 2024 FXJuna - Smart Binary Options Trading Journal`
- Developer: `Developed by Blinkzdl FX`

---

## Testing Email Templates

### Local Testing
1. Use Firebase Emulator Suite for local testing
2. Or use test email addresses (e.g., `test@example.com`)
3. Check Firebase Console → Authentication → Users to see email status

### Production Testing
1. Deploy app to staging environment
2. Test all three flows:
   - Sign up → Check verification email
   - Request password reset → Check reset email
   - Change email → Check verification email
3. Verify links work and redirect correctly

### Email Delivery
- Firebase uses SendGrid for email delivery
- Check spam folder if emails not received
- For production, consider custom email domain in Firebase Console

---

## Troubleshooting

### Emails Not Sending
- Check Firebase Console → Authentication → Templates
- Ensure template is enabled
- Verify sender email is configured
- Check Firebase quota limits

### Links Not Working
- Verify redirect URLs are whitelisted in Firebase Console
- Check URL configuration in template settings
- Ensure app is deployed and accessible

### Styling Issues
- Some email clients strip CSS - use inline styles for critical elements
- Test in multiple email clients (Gmail, Outlook, etc.)
- Use table-based layouts for better compatibility if needed

---

## Notes

- Firebase handles all email sending - no backend required
- Email templates are stored in Firebase, not in the app code
- You can customize templates per Firebase project
- All links include security tokens that expire
- Firebase tracks email delivery and opens (in Console)