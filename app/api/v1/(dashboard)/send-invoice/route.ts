

import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      invoiceData, 
      invoiceId, 
      customerEmail,
      pdfBuffer 
    } = body;

    if (!customerEmail) {
      return NextResponse.json(
        { error: 'Customer email is required' },
        { status: 400 }
      );
    }


    const transporter = nodemailer.createTransport({
      service: 'gmail', 
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

  
    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@electro.com',
      to: customerEmail,
      subject: `Invoice ${invoiceId} from Electro Store`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
            .invoice-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .total { font-size: 18px; font-weight: bold; color: #2563eb; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            th { background: #2563eb; color: white; padding: 10px; text-align: left; }
            td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
            .button { display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px; margin-top: 15px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>ELECTRO Store</h1>
              <p>Your Invoice is Ready</p>
            </div>
            
            <div class="content">
              <p>Dear ${invoiceData.customerDetails.name},</p>
              <p>Thank you for your purchase! Here's your invoice details:</p>
              
              <div class="invoice-details">
                <h3>Invoice #${invoiceId}</h3>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
                <p><strong>Payment Method:</strong> ${invoiceData.paymentDetails.paymentMethod}</p>
                <p><strong>Staff:</strong> ${invoiceData.paymentDetails.staff}</p>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${invoiceData.products.map((product: any) => `
                    <tr>
                      <td>${product.name}</td>
                      <td>${product.qty}</td>
                      <td>₹${product.price.toFixed(2)}</td>
                      <td>₹${product.total.toFixed(2)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <div style="text-align: right; margin-top: 20px;">
                <p><strong>Subtotal:</strong> ₹${invoiceData.subtotal.toFixed(2)}</p>
                <p><strong>GST:</strong> ₹${invoiceData.totalGST.toFixed(2)}</p>
                ${invoiceData.paymentDetails.discount > 0 ? 
                  `<p><strong>Discount:</strong> -₹${invoiceData.paymentDetails.discount.toFixed(2)}</p>` 
                  : ''}
                <p class="total">Total: ₹${invoiceData.finalAmount.toFixed(2)}</p>
              </div>

              <p>If you have any questions about this invoice, please contact our support team.</p>
            </div>

            <div class="footer">
              <p>ELECTRO Store | Phone: +91 1234567890 | Email: support@electro.com</p>
              <p>This is an automated email. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
        </html>
      `,
   
      ...(pdfBuffer && {
        attachments: [
          {
            filename: `invoice-${invoiceId}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      }),
    };

  
    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { message: 'Invoice sent successfully', success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Failed to send invoice email' },
      { status: 500 }
    );
  }
}