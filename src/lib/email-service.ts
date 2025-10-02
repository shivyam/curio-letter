import nodemailer from 'nodemailer';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { SubscriberService } from './subscriber-service';

const subscriberService = new SubscriberService();
interface Subscriber {
  email: string;
  firstName: string;
  lastName: string;
  interests: string[];
}

export class EmailService {
  private transporter: nodemailer.Transporter;
  private fromEmail: string;

  constructor() {
    this.fromEmail = process.env.GMAIL_USER || '';
    this.transporter = this.createTransporter();
  }

  private createTransporter(): nodemailer.Transporter {
    if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD,
        },
      });
    }

    // Fallback to Ethereal - emails won't be delivered
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: 'maddison53@ethereal.email',
        pass: 'jn7jnAPss4f63QBp6D',
      },
    });
  }

  /**
   * Send welcome email to new subscriber
   */
  async sendWelcomeEmail(subscriber: Subscriber): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"CurioLetter" <${this.fromEmail}>`,
        to: subscriber.email,
        subject: 'Welcome to CurioLetter! 🎉',
        html: this.generateWelcomeEmailHTML(subscriber),
      };

      console.log(
        `Sending welcome email from ${this.fromEmail} to ${subscriber.email}`
      );
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Welcome email sent successfully:', info.messageId);

      // Log preview URL for testing services like Ethereal
      if (nodemailer.getTestMessageUrl(info)) {
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
      }

      return true;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return false;
    }
  }

  /**
   * Send daily newsletter with interesting facts
   */
  async sendDailyNewsletter(email: string): Promise<boolean> {
    try {
      const subscriber = await subscriberService.getSubscriberByEmail(email);

      if (!subscriber) {
        throw new Error(`Subscriber with email ${email} not found`);
      }

      const mailOptions = {
        from: `"CurioLetter" <${this.fromEmail}>`,
        to: email,
        subject: `Your Daily CurioLetter - ${new Date().toLocaleDateString()}`,
        html: await this.generateNewsletterHTML(subscriber),
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Newsletter sent:', info.messageId);

      // Log preview URL for testing services like Ethereal
      if (nodemailer.getTestMessageUrl(info)) {
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
      }

      return true;
    } catch (error) {
      console.error('Error sending newsletter:', error);
      return false;
    }
  }

  /**
   * Send unsubscribe confirmation email
   */
  async sendUnsubscribeConfirmation(email: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"CurioLetter" <${this.fromEmail}>`,
        to: email,
        subject: 'Unsubscribed from CurioLetter',
        html: this.generateUnsubscribeHTML(),
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Unsubscribe confirmation sent:', info.messageId);

      // Log preview URL for testing services like Ethereal
      if (nodemailer.getTestMessageUrl(info)) {
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
      }

      return true;
    } catch (error) {
      console.error('Error sending unsubscribe confirmation:', error);
      return false;
    }
  }

  /**
   * Generate HTML for welcome email
   */
  private generateWelcomeEmailHTML(subscriber: Subscriber): string {
    const interestLabels: Record<string, string> = {
      science: 'Science & Technology 🔬',
      history: 'History & Culture 📚',
      space: 'Space & Exploration 🚀',
      world: 'World Knowledge 🌍',
      innovation: 'Innovation & Ideas 💡',
      education: 'Learning & Education 🎓',
      arts: 'Arts & Creativity 🎨',
      nature: 'Nature & Environment 🌱',
    };

    const selectedInterests = subscriber.interests
      .map((interest) => interestLabels[interest] || interest)
      .join(', ');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Welcome to CurioLetter</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 28px;">Welcome to CurioLetter! 🎉</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your daily dose of fascinating knowledge</p>
          </div>
          
          <div style="padding: 0 20px;">
            <h2 style="color: #667eea;">Hello ${subscriber.firstName}!</h2>
            
            <p>Thank you for joining CurioLetter! We're excited to share fascinating facts and knowledge with you every day.</p>
            
            <h3 style="color: #667eea;">Your Selected Interests:</h3>
            <p style="background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #667eea;">
              ${selectedInterests}
            </p>
            
            <h3 style="color: #667eea;">What to Expect:</h3>
            <ul style="list-style-type: none; padding: 0;">
              <li style="margin: 10px 0; padding: 10px; background: #f8f9fa; border-radius: 5px;">
                📧 <strong>Daily newsletters</strong> delivered to your inbox
              </li>
              <li style="margin: 10px 0; padding: 10px; background: #f8f9fa; border-radius: 5px;">
                🎯 <strong>Personalized content</strong> based on your interests
              </li>
              <li style="margin: 10px 0; padding: 10px; background: #f8f9fa; border-radius: 5px;">
                🧠 <strong>Fascinating facts</strong> to expand your knowledge
              </li>
              <li style="margin: 10px 0; padding: 10px; background: #f8f9fa; border-radius: 5px;">
                ⏱️ <strong>Quick reads</strong> that fit into your busy schedule
              </li>
            </ul>
            
            <p>Your first newsletter will arrive soon with content tailored to your interests. Get ready to discover something amazing!</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <p style="color: #666; font-size: 14px;">
                Questions? Simply reply to this email – we'd love to hear from you!
              </p>
            </div>
          </div>
          
          <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px; text-align: center; color: #666; font-size: 12px;">
            <p>© 2025 CurioLetter. All rights reserved.</p>
            <p>
              <a href="https://curio-letter.vercel.app/dashboard" style="color: #667eea; text-decoration: none;">Unsubscribe</a> | 
              <a href="https://curio-letter.vercel.app/dashboard" style="color: #667eea; text-decoration: none;">Update Preferences</a>
            </p>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Generate newsletter facts using Gemini API based on user's interests
   */
  async generateNewsletterFacts(subscriber: Subscriber): Promise<string[]> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('Gemini API key not set, using fallback facts');
      return this.getFallbackFacts(subscriber?.interests ?? []);
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
      });

      console.log('Subscriber interests:', subscriber?.interests);
      const interests = subscriber?.interests.join(', ') ?? '';

      const prompt = `Generate 6 fascinating, concise facts (2-3 sentences each) about these topics: ${interests}. Return the facts as a string array. Don't include any numbering, bullet points.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      console.log('Gemini API response:', text);

      // Split facts from numbered list
      const facts = text
        .split(/\n\d+\.\s+/)
        .map((f) => f.trim())
        .filter((f) => f.length > 0 && !f.match(/^\d+\./));

      return facts.length > 0
        ? facts
        : this.getFallbackFacts(subscriber?.interests ?? []);
    } catch (error) {
      console.error('Error generating facts with Gemini:', error);
      return this.getFallbackFacts(subscriber?.interests ?? []);
    }
  }

  private getFallbackFacts(interests: string[]): string[] {
    const fallbackFacts: Record<string, string[]> = {
      science: [
        'The human brain contains approximately 86 billion neurons, each connected to thousands of others.',
        'Light takes about 8 minutes and 20 seconds to travel from the Sun to Earth.',
        'A single cloud can weigh more than a million pounds due to the water droplets it contains.',
      ],
      history: [
        "The Great Wall of China isn't visible from space with the naked eye, contrary to popular belief.",
        'Cleopatra lived closer in time to the Moon landing than to the construction of the Great Pyramid.',
        'The shortest war in history lasted only 38-45 minutes between Britain and Zanzibar in 1896.',
      ],
      space: [
        'One day on Venus is longer than one year on Venus due to its slow rotation.',
        'Jupiter has at least 79 known moons, with four large ones discovered by Galileo in 1610.',
        'If you could drive a car to the Moon at highway speeds, it would take about 6 months.',
      ],
    };

    const selectedFacts: string[] = [];
    interests.forEach((interest) => {
      if (fallbackFacts[interest]) {
        selectedFacts.push(...fallbackFacts[interest]);
      }
    });

    return selectedFacts.length > 0
      ? selectedFacts.slice(0, 3)
      : fallbackFacts.science;
  }

  private async generateNewsletterHTML(
    subscriber: Subscriber
  ): Promise<string> {
    const factsHTML = (await this.generateNewsletterFacts(subscriber))
      .map(
        (fact, index) => `
      <div style="margin: 20px 0; padding: 20px; background: #f8f9fa; border-radius: 10px; border-left: 4px solid #667eea;">
        <h3 style="margin: 0 0 10px 0; color: #667eea;">Fact #${index + 1}</h3>
        <p style="margin: 0; line-height: 1.6;">${fact}</p>
      </div>
    `
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Your Daily CurioLetter</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 24px;">Your Daily CurioLetter</h1>
            <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">${new Date().toLocaleDateString()}</p>
          </div>
          
          <div style="padding: 0 20px;">
            <p>Hello ${subscriber.firstName}! 👋</p>
            <p>Here are today's fascinating facts selected just for you:</p>
            
            ${factsHTML}
            
            <div style="text-align: center; margin: 30px 0; padding: 20px; background: #e3f2fd; border-radius: 10px;">
              <p style="margin: 0; font-weight: bold; color: #1976d2;">💡 Did you enjoy today's facts?</p>
              <p style="margin: 10px 0 0 0; font-size: 14px; color: #666;">
                We'd love to hear your feedback! Simply reply to this email.
              </p>
            </div>
          </div>
          
          <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px; text-align: center; color: #666; font-size: 12px;">
            <p>© 2025 CurioLetter. All rights reserved.</p>
            <p>
              <a href="#" style="color: #667eea; text-decoration: none;">Unsubscribe</a> | 
              <a href="#" style="color: #667eea; text-decoration: none;">Update Preferences</a>
            </p>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Generate HTML for unsubscribe confirmation
   */
  private generateUnsubscribeHTML(): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Unsubscribed from CurioLetter</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; padding: 40px 20px;">
            <h1 style="color: #667eea; margin-bottom: 20px;">You've been unsubscribed</h1>
            <p style="font-size: 16px; margin-bottom: 30px;">
              We're sorry to see you go! You have been successfully unsubscribed from CurioLetter.
            </p>
            <p style="color: #666; margin-bottom: 20px;">
              You will no longer receive our daily newsletters.
            </p>
            <p style="color: #666;">
              If you change your mind, you can always subscribe again at our website.
            </p>
          </div>
          
          <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px; text-align: center; color: #666; font-size: 12px;">
            <p>© 2025 CurioLetter. All rights reserved.</p>
          </div>
        </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();
